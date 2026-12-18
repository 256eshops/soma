-- Apply after guided-v4 and persistent sessions. No public table/API grants.
-- Store only the curriculum reference, never an answer string, password or URL.
alter table soma.attempts add column question_id text;
update soma.attempts a set question_id=b.items->a.slot->>'sourceId'
 from soma.book_practice b where a.topic=b.topic and a.series=b.series and a.series>=30;

create table soma.navigation_events (
 person text not null references soma.accounts(login) on delete cascade,
 event_id uuid not null,
 happened timestamptz not null default clock_timestamp(),
 kind text not null check(kind in ('page','question','solution')),
 page text not null, topic text, series integer, slot integer, question_id text,
 primary key(person,event_id)
);
alter table soma.navigation_events enable row level security;
revoke all on soma.navigation_events from public,anon,authenticated;
create index navigation_person_time on soma.navigation_events(person,happened desc);
create index navigation_time on soma.navigation_events(happened);
create index if not exists login_history on soma.log(actor,at_time desc) where action in ('login','logout');

create function soma.record_navigation(u soma.accounts, payload jsonb)
returns jsonb language plpgsql set search_path='' as $$
declare
 e text:=payload->>'event'; page_name text:=payload->>'page'; code text:=payload->>'topic';
 n int; pos int; qid text;
begin
 if e='page' then
  if page_name is null or page_name not in ('Topics','Topic menu','Practice','Practice pass','Maths school','Mark My Work','Scenario course','My work','Overview','Account','Enrolments','People','Roles','Analytics','Assignments','Learners','Enquiries','Finance','Activity','Offers','Clinics','Content','Lesson library','Marking') then
   raise exception 'Unknown page';
  end if;
  if code is not null and not exists(select 1 from soma.content where id=code and live and id like 'T%') then raise exception 'Unknown topic';end if;
 elsif e in ('question','solution') and u.kind='student' then
  n:=(payload->>'series')::int; pos:=(payload->>'slot')::int; page_name:='Practice';
  if n<>30 and not coalesce(greatest(u.member,u.practice_until)>now(),false) then raise exception 'Check your practice access';end if;
  select b.items->pos->>'sourceId' into qid from soma.book_practice b join soma.content c on c.id=b.topic
   where b.topic=code and c.live and b.series=n and n>=30 and pos>=0;
  if qid is null then raise exception 'Unknown question';end if;
 else raise exception 'Unknown activity';end if;
 if (select count(*) from soma.navigation_events where person=u.login and happened>now()-interval '1 minute')>=120 then raise exception 'Too much activity';end if;
 insert into soma.navigation_events(person,event_id,kind,page,topic,series,slot,question_id)
 values(u.login,(payload->>'event_id')::uuid,e,page_name,code,n,pos,qid) on conflict do nothing;
 if u.last_seen is null or u.last_seen<now()-interval '5 minutes' then
  update soma.accounts set last_seen=now() where login=u.login;
 end if;
 -- Bounded rolling cleanup, including retired users, without a cron dependency.
 delete from soma.navigation_events where ctid in
  (select ctid from soma.navigation_events where happened<now()-interval '90 days' order by happened limit 100);
 return '{"saved":true}'::jsonb;
end $$;

create function soma.navigation_report(since_at timestamptz, filter_topic text)
returns jsonb language sql stable set search_path='' as $$
 with events as (
  select e.*,a.kind='student' student from soma.navigation_events e join soma.accounts a on a.login=e.person
  where e.happened>=since_at
 ), views as (
  select *,lag(page) over w previous,lag(happened) over w previous_time
  from events where kind='page' window w as (partition by person order by happened,event_id)
 ), pages as (
  select page,student,count(*) visits,count(distinct person) users from views group by 1,2
 ), paths as (
  select previous,page,count(*) moves from views where student and previous is not null
   and previous<>page and happened-previous_time<interval '30 minutes' group by 1,2 order by moves desc limit 15
 ), sequence as (
  select topic,series,slot,question_id,happened,
   lead(happened) over w next_time,lead(topic) over w next_topic,
   lead(series) over w next_series,lead(slot) over w next_slot,lead(question_id) over w next_id
  from events where kind='question' and student
  window w as (partition by person order by happened,event_id)
 ), movements as (
  select series,slot,question_id,next_topic,next_series,next_slot,next_id,count(*) moves
  from sequence where topic=filter_topic and next_time-happened<interval '30 minutes'
   and (topic,series,slot)<>(next_topic,next_series,next_slot)
  group by 1,2,3,4,5,6,7 order by moves desc,series,slot,next_topic,next_series,next_slot limit 15
 ), questions as (
  select topic,series,slot,question_id,count(*) filter(where kind='question') views,
   count(distinct person) filter(where kind='question') viewers,count(*) filter(where kind='solution') solutions
   from events where question_id is not null and topic=filter_topic group by 1,2,3,4
 ), answers as (
  select topic,series,slot,question_id,count(*) attempts,count(distinct person) learners,count(*) filter(where correct) hits
  from soma.attempts where taken>=since_at and topic=filter_topic and series>=30 group by 1,2,3,4
 ), breakdown as (
  select topic,series,slot,question_id,coalesce(views,0) views,coalesce(viewers,0) viewers,coalesce(solutions,0) solutions,
    coalesce(attempts,0) attempts,coalesce(learners,0) learners,coalesce(hits,0) hits
   from questions full join answers using(topic,series,slot,question_id)
 ), cohort as (
  select login,last_seen from soma.accounts where kind='student' and created>=since_at
 )
 select jsonb_build_object(
  'accounts',(select count(*) from cohort),
  'signed_in',(select count(*) from cohort where last_seen is not null),
  'started',(select count(*) from cohort where exists(select 1 from soma.attempts where person=login)),
  'visitors',(select count(distinct person) from events where student),
  'questions',(select count(*) from events where kind='question'),
  'solutions',(select count(*) from events where kind='solution'),
  'pages',coalesce((select jsonb_agg(p order by student desc,visits desc,page) from pages p),'[]'),
  'paths',coalesce((select jsonb_agg(p order by moves desc) from paths p),'[]'),
  'movements',coalesce((select jsonb_agg(m order by moves desc,series,slot) from movements m),'[]'),
  'breakdown',coalesce((select jsonb_agg(b order by series,slot) from breakdown b),'[]')
 )
$$;

create function soma.navigation_history(who text) returns jsonb language sql stable set search_path='' as $$
 with events as (
  (select happened,kind,page,topic,series,slot,question_id,null::boolean correct from soma.navigation_events
    where person=who and happened>=now()-interval '90 days' order by happened desc limit 100)
  union all
  (select taken,'answer','Practice',topic,series,slot,question_id,correct from soma.attempts
    where person=who and taken>=now()-interval '90 days' order by taken desc limit 100)
  union all
  (select at_time,action,null,null,null,null,null,null from soma.log
    where actor=who and action in ('login','logout') and at_time>=now()-interval '90 days' order by at_time desc limit 100)
 )
 select jsonb_build_object('rows',coalesce(jsonb_agg(e order by happened desc),'[]'))
 from (select * from events order by happened desc limit 100) e
$$;
revoke all on function soma.record_navigation(soma.accounts,jsonb),soma.navigation_report(timestamptz,text),soma.navigation_history(text) from public,anon,authenticated;

-- Extend the current RPC after session, forced rotation and permission checks.
-- Check anchors to prevent silently overwriting a different backend revision.
do $change$
declare
 src text:=pg_get_functiondef('public.soma(text,jsonb,text)'::regprocedure);
 old_sql text;
begin
 old_sql:=' if issuing and action in (''create'',''reset'') then';
 if strpos(src,old_sql)=0 then raise exception 'Unrecognised session guard';end if;
 src:=replace(src,old_sql,$actions$
 if action='navigation' then
  return soma.record_navigation(u,args);
 elsif action='usage_report' and reports then
  range_days:=coalesce((args->>'days')::int,30);
  if range_days not in (7,30,90,365) then raise exception 'Choose a reporting period';end if;
  return soma.navigation_report((today-least(90,range_days)+1)::timestamp at time zone 'Africa/Kampala',k);
 elsif action='history' then
  if not exists(select 1 from soma.accounts where login=target and (is_admin or (study and kind='student'))) then
   raise exception 'Account unavailable';
  end if;
  return soma.navigation_history(target);
 end if;
$actions$||old_sql);
 old_sql:='insert into soma.attempts(person,run,topic,series,slot,correct) values(u.login,run_id,k,series_no,slot_no,good)';
 if strpos(src,old_sql)=0 then raise exception 'Unrecognised attempt insert';end if;
 src:=replace(src,old_sql,$insert$insert into soma.attempts(person,run,topic,series,slot,correct,question_id)
 values(u.login,run_id,k,series_no,slot_no,good,case when series_no>=30 then raw->>'sourceId' end)$insert$);
 src:=replace(src,'count(distinct (b.series,b.slot))',$task$count(distinct coalesce(b.question_id,b.series::text||':'||b.slot))$task$);
 src:=replace(src,'count(distinct (series,slot)) unique_count',$unique$count(distinct coalesce(question_id,series::text||':'||slot)) unique_count$unique$);
 if strpos(src,'count(distinct coalesce(b.question_id')=0 or strpos(src,'count(distinct coalesce(question_id')=0 then raise exception 'Unrecognised progress query';end if;
 execute src;
end $change$;
