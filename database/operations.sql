-- Apply after written access and the retired offer migrations. No account credentials here.
create table soma.roles(
 code text primary key check(code ~ '^[a-z][a-z0-9_]{1,30}$'),
 label text not null check(length(trim(label)) between 2 and 48),
 perms text[] not null default '{}', builtin boolean not null default false
);
create unique index role_names on soma.roles(lower(label));
insert into soma.roles values
 ('admin','Owner','{users,roles,roster,study,report,enrol,finance,offers,edit,publish,schedule,audit}',true),
 ('student','Student','{}',true),('parent','Guardian','{}',true),('school','School lead','{}',true),('teacher','Teacher','{}',true),
 ('manager','Operations manager','{roster,study,report,enrol,finance,offers,edit,publish,schedule,audit}',true),
 ('registrar','Registrar','{roster,enrol}',true),
 ('finance','Finance officer','{finance}',true),
 ('editor','Content editor','{edit}',true),
 ('academic','Academic lead','{study,report,edit,publish,schedule}',true),
 ('analyst','Analyst','{report}',true);
alter table soma.accounts drop constraint accounts_kind_check,
 add constraint accounts_role foreign key(kind) references soma.roles(code),
 add column rotate boolean not null default false,
 add column last_seen timestamptz,
 add column weekly_goal smallint not null default 20 check(weekly_goal between 1 and 700),
 add column cohort text check(length(cohort)<=48);
alter table soma.orders add column until_at timestamptz;
create table soma.receipts(
 id uuid primary key default gen_random_uuid(), order_id uuid not null references soma.orders, receipt text not null check(length(receipt) between 3 and 64),
 channel text not null check(channel in ('Mobile money','Cash','Bank','Other')),
 amount integer not null check(amount>0), recorder text not null references soma.accounts,
 recorded timestamptz not null default clock_timestamp(), reversed timestamptz, reason text, reversed_by text references soma.accounts
);
create unique index active_receipt on soma.receipts(order_id) where reversed is null;
create unique index unique_receipt on soma.receipts(lower(receipt));
create table soma.costs(id uuid primary key default gen_random_uuid(),category text not null,
 amount int not null check(amount between 1 and 1000000000),note text not null check(length(note) between 3 and 150),
 recorder text not null references soma.accounts,recorded timestamptz not null default clock_timestamp(),voided timestamptz,reason text);
create table soma.keys(topic text references soma.content, slot int check(slot between 0 and 4), answer text not null, primary key(topic,slot));
create table soma.attempts(
 person text references soma.accounts, run uuid not null, topic text not null references soma.content,
 series int not null check(series between 0 and 21),slot int not null check(slot between 0 and 4),
 correct boolean not null, taken timestamptz not null default clock_timestamp(),
 primary key(person,run,slot)
);
create index attempt_student_time on soma.attempts(person,taken desc);
create index attempt_date on soma.attempts(taken);
create index attempt_topic on soma.attempts(topic);
create index order_person on soma.orders(person,created desc);
create index accounts_role on soma.accounts(kind);
create index sessions_person on soma.sessions(person);
create index logs_by_date on soma.log(at_time desc);
create table soma.tasks(
 id uuid primary key default gen_random_uuid(),person text not null references soma.accounts,
 issuer text not null references soma.accounts,topic text references soma.content not null,
 note text not null check(length(note) between 3 and 300),due date not null,created timestamptz default clock_timestamp(),
 completed timestamptz,withdrawn timestamptz);
create index tasks_person on soma.tasks(person,created desc);
create index tasks_issuer on soma.tasks(issuer);
create index tasks_topic on soma.tasks(topic);
create table soma.enquiries(
 id uuid primary key default gen_random_uuid(),name text not null check(length(name) between 1 and 60),
 plan text not null references soma.prices,stage text not null check(stage in ('New','Contacted','Interested','Enrolled','Closed')),
 follow_up date,note text check(length(note)<=240),person text references soma.accounts,
 created timestamptz not null default clock_timestamp(),updated timestamptz not null default clock_timestamp());
create index enquiry_person on soma.enquiries(person);
create index enquiry_plan on soma.enquiries(plan);
alter table soma.log add column details jsonb;
alter table soma.log add column event_id bigint generated always as identity;
create unique index event_number on soma.log(event_id);
revoke all on all tables in schema soma from public,anon,authenticated;
do $private$
declare tab text;
begin
 foreach tab in array array['roles','keys','attempts','tasks','receipts','costs','enquiries'] loop
  execute format('alter table soma.%I enable row level security',tab);
 end loop;
end $private$;

-- Generate free answer keys with node scripts/keys.mjs for a fresh installation.
create or replace function soma.check_answer(expected text, entered text, prompt text) returns boolean
language plpgsql immutable set search_path='' as $$
declare n numeric;d numeric; places int;
begin
 entered:=replace(trim(entered),'−','-');
 if entered is null or length(entered)>64 or entered !~ '^[+-]?(([0-9]{1,3}(,[0-9]{3})+|[0-9]+)(\.[0-9]*)?|\.[0-9]+)(\s*/\s*[0-9]+)?$' then raise exception 'Enter a number or fraction';end if;
 n:=replace(split_part(entered,'/',1),',','')::numeric;
 d:=coalesce(nullif(split_part(entered,'/',2),''),'1')::numeric;
 if d<=0 then raise exception 'Check the denominator';end if;
 places:=case substring(prompt from '(one|two|three|four|five) decimal') when 'one' then 1 when 'two' then 2 when 'three' then 3 when 'four' then 4 when 'five' then 5 end;
 if places is null then return n=expected::numeric*d;end if;
 return sign(n)*div(2*abs(n)*power(10::numeric,places)+d,2*d)=expected::numeric*power(10::numeric,places);
end$$;
revoke all on function soma.check_answer(text,text,text) from public,anon,authenticated;

create or replace function public.soma(action text, args jsonb default '{}', ticket text default '') returns jsonb
language plpgsql security definer set search_path='' as $function$
declare
 issuing boolean:=coalesce(args->>'student_code'='true',false);
 sub soma.work; u soma.accounts; a soma.accounts; o soma.orders; l soma.content; r soma.roles;
 who text:=lower(trim(args->>'login')); pw text:=args->>'password'; role_name text:=args->>'kind'; token text;
 target text:=args->>'person'; k text:=args->>'id'; plan_id text:=args->>'plan'; amount_due int; result jsonb; vis text[]; is_admin boolean; has_course boolean; has_member boolean;
 nm text:=nullif(trim(args->>'label'),''); perms text[]; mine boolean; roster boolean; study boolean; enrol boolean; finance boolean; reports boolean;
 notes text:=nullif(trim(args->>'note'),''); audit jsonb:='{}'; affected int;
 series_no int; slot_no int; run_id uuid; raw jsonb; answer text; good boolean; until_date timestamptz;
 range_days integer; first_day date; today date:=(now() at time zone 'Africa/Kampala')::date;
 viewing text; stamp timestamptz; is_linked boolean; sec text:=encode(extensions.digest(ticket,'sha256'),'hex');
begin
 if action is null or args is null or jsonb_typeof(args)<>'object' or length(args::text)>24000 then raise exception 'Invalid request';end if;
 if action='catalog' then return jsonb_build_object('prices',(select jsonb_agg(p) from soma.prices p where plan in ('practice','course','essential')));end if;
 if action='login' then
  select * into a from soma.accounts where login=who and enabled for update;
  if not found or a.locked>now() then return jsonb_build_object('error','Check your credentials or try again later.');end if;
  if a.kind='student' and length(trim(pw))=8 then pw:=lower(trim(pw));end if;
  if pw is null or octet_length(pw)>70 or extensions.crypt(pw,a.pass) is distinct from a.pass then
   update soma.accounts set failed=case when failed>=5 then 0 else failed+1 end,locked=case when failed>=5 then now()+interval '10 minutes' end where login=who;
   if a.failed>=5 then insert into soma.log(actor,action,subject) values('system','login lock',who);end if;
   return jsonb_build_object('error','Check your credentials or try again later.');
  end if;
  update soma.accounts set failed=0,locked=null,last_seen=now() where login=who;
  delete from soma.sessions where expires<now() or (person=who and a.rotate);
  token:=encode(extensions.gen_random_bytes(32),'hex');
  insert into soma.sessions values(encode(extensions.digest(token,'sha256'),'hex'),who,now()+case when a.rotate then interval '15 minutes' else interval '10 hours' end);
  insert into soma.log(actor,action,subject) values(who,'login',who);
  return jsonb_build_object('ticket',token);
 end if;
 select z.* into u from soma.accounts z join soma.sessions s on z.login=s.person where s.digest=sec and z.enabled and s.expires>now() for update of z;
 if not found then raise exception 'Sign in again';end if;
 if action='logout' then
  delete from soma.sessions where digest=sec;
  insert into soma.log(actor,action,subject) values(u.login,action,u.login);
  return '{}'::jsonb;
 end if;
 if action='ping' then return jsonb_build_object('active',true);end if;
 if u.rotate and action='state' then
  return jsonb_build_object('me',jsonb_build_object('login',u.login,'kind',u.kind,'label',u.label,'rotate',true));
 end if;
 if u.rotate and action<>'password' then raise exception 'Change your temporary password first';end if;
 select * into strict r from soma.roles where code=u.kind;
 perms:=r.perms;
 is_admin:=u.kind='admin';roster:='roster'=any(perms);study:='study'=any(perms);
 enrol:='enrol'=any(perms);finance:='finance'=any(perms);reports:='report'=any(perms);
 has_course:=coalesce(u.course>now(),false);has_member:=coalesce(u.member>now(),false);
 if issuing and action in ('create','reset') then
  if action='create' and role_name is distinct from 'student' then raise exception 'Student accounts only';end if;
  if pw is null or pw !~ '^[abcdefghijkmnpqrstuvwxyz23456789]{8}$' then raise exception 'Generate a new eight-character student code';end if;
 elsif action in ('create','reset','password') and (pw is null or length(trim(pw))<15 or octet_length(pw)>70) then raise exception 'Use at least 15 characters and at most 70 bytes';end if;
 if action='password' then
  if args->>'old' is null or extensions.crypt(args->>'old',u.pass) is distinct from u.pass then raise exception 'Incorrect current password';end if;
  if extensions.crypt(pw,u.pass)=u.pass then raise exception 'Choose a different password';end if;
  update soma.accounts set pass=extensions.crypt(pw,extensions.gen_salt('bf',11)),rotate=false where login=u.login;
  delete from soma.sessions where person=u.login and digest<>sec;
  update soma.sessions set expires=now()+interval '10 hours' where digest=sec;
  target:=u.login;
 elsif action='other_sessions' then
  delete from soma.sessions where person=u.login and digest<>sec; target:=u.login;
 elsif action='create' and roster then
  if who is null or who !~ '^[a-z0-9_.-]{3,32}$' or nm is null or length(nm)>48 then raise exception 'Check name and username';end if;
  if not exists(select 1 from soma.roles where code=role_name and code<>'admin' and (is_admin or code='student')) then raise exception 'Choose a permitted role';end if;
  insert into soma.accounts(login,label,kind,pass,rotate,cohort) values(who,nm,role_name,extensions.crypt(pw,extensions.gen_salt('bf',11)),not issuing,case when role_name='student' then nullif(trim(args->>'cohort'),'') end);
  target:=who;audit:=jsonb_build_object('role',role_name);
 elsif action in ('reset','toggle','profile','signout','change_role','link','unlock') and roster then
  select * into a from soma.accounts where login=target and login<>u.login and kind<>'admin' and (is_admin or kind='student') for update;
  if not found then raise exception 'Account unavailable';end if;
  if action='reset' and is_admin then
   if issuing and a.kind<>'student' then raise exception 'Student accounts only';end if;
   if issuing and extensions.crypt(pw,a.pass)=a.pass then raise exception 'Generate a different code';end if;
   update soma.accounts set pass=extensions.crypt(pw,extensions.gen_salt('bf',11)),rotate=not issuing,failed=0,locked=null where login=target;
  elsif action='toggle' and is_admin then
   update soma.accounts set enabled=not enabled where login=target and enabled=(args->>'current')::boolean;
   if not found then raise exception 'Account has changed. Refresh first';end if;
   audit:=jsonb_build_object('enabled',not a.enabled);
  elsif action='unlock' and is_admin then
   update soma.accounts set locked=null,failed=0 where login=target;
  elsif action='profile' then
   if nm is null or length(nm)>48 then raise exception 'Check display name';end if;
   update soma.accounts set label=nm,cohort=case when kind='student' then nullif(trim(args->>'cohort'),'') end where login=target;
  elsif action='link' and is_admin and a.kind='student' then
   if exists(select 1 from (values('teacher',args->>'teacher'),('school',args->>'campus'),('parent',args->>'guardian')) v(needed,chosen)
     where nullif(chosen,'') is not null and not exists(select 1 from soma.accounts where login=chosen and kind=needed and enabled)) then raise exception 'Select active links';end if;
   update soma.accounts set teacher=nullif(args->>'teacher',''),guardian=nullif(args->>'guardian',''),campus=nullif(args->>'campus','') where login=target;
   audit:=jsonb_build_object('teacher',args->>'teacher','school',args->>'campus','guardian',args->>'guardian');
  elsif action='change_role' and is_admin then
   if a.kind='student' or not exists(select 1 from soma.roles where code=role_name and code not in ('admin','student')) then raise exception 'Use a separate account for student work';end if;
   if exists(select 1 from soma.accounts where target in (teacher,campus,guardian)) then raise exception 'Unlink assigned students first';end if;
   update soma.accounts set kind=role_name where login=target;
   audit:=jsonb_build_object('from',a.kind,'to',role_name);
  elsif action<>'signout' or not is_admin then raise exception 'Owner access required';end if;
  if action in ('reset','toggle','signout','change_role') then delete from soma.sessions where person=target;end if;
 elsif action='role_save' and is_admin then
  if nm is null or length(nm)>48 or role_name is null or role_name='guest' or role_name !~ '^[a-z][a-z0-9_]{1,30}$' then raise exception 'Check role name and code';end if;
  select array_agg(distinct v) into r.perms from jsonb_array_elements_text(args->'permissions') as t(v);
  if r.perms is null or array_position(r.perms,null) is not null or not (r.perms <@ array['roster','study','report','enrol','finance','offers','edit','publish','schedule','audit']) then raise exception 'Choose valid permissions';end if;
  if exists(select 1 from soma.roles where code=role_name and builtin) then raise exception 'Built-in roles are protected';end if;
  if args->>'mode'='new' then insert into soma.roles(code,label,perms) values(role_name,nm,r.perms);
  else
   update soma.roles set label=nm,perms=r.perms where code=role_name and not builtin;
   if not found then raise exception 'Unknown role';end if;
   delete from soma.sessions where person in(select login from soma.accounts where kind=role_name);
  end if;
  audit:=jsonb_build_object('grants',r.perms);target:=role_name;
 elsif action='role_delete' and is_admin then
  delete from soma.roles where code=role_name and not builtin and not exists(select 1 from soma.accounts where kind=role_name);
  if not found then raise exception 'Reassign users first or choose a custom role';end if;target:=role_name;

 elsif action='attempt' and u.kind='student' then
  series_no:=(args->>'series')::int;slot_no:=(args->>'slot')::int;run_id:=(args->>'run')::uuid;
  if series_no is null or series_no not between 0 and 21 or slot_no is null or slot_no not between 0 and 4 or run_id is null or not exists(select 1 from soma.content where id=k and live and left(id,1)='T') then raise exception 'Check practice details';end if;
  if series_no=0 then
   select z.answer into answer from soma.keys z where topic=k and slot=slot_no;
  else
   if not (has_member or coalesce(u.practice_until>now(),false)) then raise exception 'Check your practice access';end if;
   select items->slot_no into raw from soma.practice where topic=k and series=series_no;
   answer:=raw->>1;
  end if;
  if answer is null or args->>'value' is null then raise exception 'Question unavailable';end if;
  good:=case when series_no>6 then soma.check_answer(answer,args->>'value',raw->>0) else (args->>'value')=answer end;
  if (select count(*) from soma.attempts where person=u.login and taken>now()-interval '1 hour')>=600 then raise exception 'Hourly answer limit reached';end if;
  insert into soma.attempts(person,run,topic,series,slot,correct) values(u.login,run_id,k,series_no,slot_no,good) on conflict do nothing;
  update soma.accounts set last_seen=now() where login=u.login;
  update soma.tasks t set completed=now() where person=u.login and topic=k and completed is null and withdrawn is null
   and 5<=(select count(distinct (b.series,b.slot)) from soma.attempts b where b.person=u.login and b.topic=k and b.taken>=t.created);
  return jsonb_build_object('saved',true);
 elsif action='goal' and u.kind='student' then
  update soma.accounts set weekly_goal=(args->>'goal')::int where login=u.login;
  target:=u.login;
 elsif action='assign' and (study or u.kind='teacher') then
  if not exists(select 1 from soma.content where id=k and live and left(id,1)='T') or (args->>'due')::date<today then raise exception 'Choose a published topic and a future deadline';end if;
  insert into soma.tasks(person,issuer,topic,note,due)
   select login,u.login,k,notes,(args->>'due')::date from soma.accounts z
   where kind='student' and enabled and (study or teacher=u.login)
    and (login=target or (target is null and cohort=nullif(args->>'cohort','')))
    and not exists(select 1 from soma.tasks t where t.person=z.login and t.topic=k and t.withdrawn is null and t.completed is null);
  get diagnostics affected=row_count;
  if affected=0 then raise exception 'No eligible students or this task is already open';end if;
  audit:=jsonb_build_object('assigned',affected,'topic',k);
 elsif action='withdraw' and (study or u.kind='teacher') then
  update soma.tasks set withdrawn=now() where id=k::uuid and completed is null and withdrawn is null and
   (study or (issuer=u.login and exists(select 1 from soma.accounts where login=person and teacher=u.login)));
  if not found then raise exception 'Assignment no longer open';end if;
 elsif action='progress' then
  viewing:=coalesce(target,u.login);
  select * into a from soma.accounts where login=viewing and kind='student' and (study or login=u.login or (u.kind='teacher' and teacher=u.login) or (u.kind='parent' and guardian=u.login) or (u.kind='school' and campus=u.login));
  if not found then raise exception 'Student unavailable';end if;
  return jsonb_build_object('name',a.label,'goal',a.weekly_goal,'done',a.done,
    'week',(select count(*) from soma.attempts where person=viewing and taken>=date_trunc('week',now() at time zone 'Africa/Kampala') at time zone 'Africa/Kampala'),
    'topics',coalesce((select jsonb_agg(t order by last_at desc) from (select topic,count(*) tried,count(*) filter(where correct) right_count,count(distinct (series,slot)) unique_count,max(taken) last_at from soma.attempts where person=viewing group by topic)t),'[]'),
    'recent',coalesce((select jsonb_agg(t order by taken desc) from (select topic,series,slot,correct,taken from soma.attempts where person=viewing order by taken desc limit 50)t),'[]'),
    'tasks',coalesce((select jsonb_agg(t order by due) from soma.tasks t where person=viewing and withdrawn is null),'[]'));
 elsif action='report' and reports then
  range_days:=coalesce((args->>'days')::int,30);
  if range_days not in (7,30,90,365) then raise exception 'Choose a reporting period';end if;
  first_day:=today-range_days+1;stamp:=first_day::timestamp at time zone 'Africa/Kampala';
  return jsonb_build_object(
   'students',(select count(*) from soma.accounts where kind='student' and enabled),
   'new_students',(select count(*) from soma.accounts where kind='student' and created>=stamp),
   'subscribers',(select count(*) from soma.accounts where kind='student' and enabled and greatest(member,practice_until,course)>now()),
   'expiring',(select count(*) from soma.accounts where kind='student' and enabled and (member between now() and now()+interval '7 days' or practice_until between now() and now()+interval '7 days' or course between now() and now()+interval '7 days')),
   'lesson_count',(select count(*) from soma.content where live),
   'active',(select count(distinct person) from soma.attempts where taken>=stamp),
   'previous',(select count(distinct person) from soma.attempts where taken<stamp and taken>=stamp-range_days*interval '1 day'),
   'daily',coalesce((select jsonb_agg(d order by day) from (select (taken at time zone 'Africa/Kampala')::date as day,count(*) attempts,count(*) filter(where correct) hits,count(distinct person) learners from soma.attempts where taken>=stamp group by 1)d),'[]'),
   'topics',coalesce((select jsonb_agg(t order by attempts desc) from (select topic,count(*) attempts,count(*) filter(where correct) hits,count(distinct person) learners from soma.attempts where taken>=stamp group by 1)t),'[]'),
   'plans',(select jsonb_agg(t) from (select p.plan,count(b.id) requests,count(b.id) filter(where b.until_at is not null) granted,count(b.id) filter(where b.status='requested') pending from soma.prices p left join soma.orders b on b.plan=p.plan and b.created>=stamp where p.plan in ('practice','essential','course') group by 1)t),
   'pending',(select count(*) from soma.orders where status='requested'),
   'open_tasks',(select count(*) from soma.tasks where withdrawn is null and completed is null),
   'overdue',(select count(*) from soma.tasks where withdrawn is null and completed is null and due<today),
   'completed',(select count(*) from soma.tasks where completed>=stamp),
   'cash',case when finance then (select coalesce(sum(amount),0) from soma.receipts where recorded>=stamp and reversed is null) end);
 elsif action='audit_log' and 'audit'=any(perms) then
  return jsonb_build_object('rows',coalesce((select jsonb_agg(t order by event_id desc) from (select * from soma.log z where (args->>'before' is null or event_id<(args->>'before')::bigint) and (coalesce(args->>'search','')='' or position(lower(args->>'search') in lower(concat_ws(' ',z.actor,z.action,z.subject)))>0) order by event_id desc limit 100)t),'[]'));
 elsif action='lead' and enrol then
  if plan_id not in ('practice','essential','course') or (target is not null and not exists(select 1 from soma.accounts where login=target and kind='student')) then raise exception 'Check plan and learner';end if;
  if k is null then
   insert into soma.enquiries(name,plan,stage,follow_up,note,person) values(nm,plan_id,args->>'stage',nullif(args->>'due','')::date,notes,target) returning id::text into k;
  else
   update soma.enquiries set name=nm,plan=plan_id,stage=args->>'stage',follow_up=nullif(args->>'due','')::date,note=notes,person=target,updated=now() where id=k::uuid;
   if not found then raise exception 'Enquiry unavailable';end if;
  end if;
  target:=k;
 elsif action='expense' and finance then
  if coalesce(args->>'category','') not in ('Content','Marketing','Hosting','Support','Other') then raise exception 'Check category';end if;
  insert into soma.costs(category,amount,note,recorder) values(args->>'category',(args->>'amount')::int,notes,u.login) returning id::text into target;
 elsif action in ('reverse','void') and finance then
  if coalesce(length(notes),0) not between 4 and 160 then raise exception 'Enter a reason';end if;
  if action='reverse' then
   update soma.receipts set reversed=clock_timestamp(),reversed_by=u.login,reason=notes where id=k::uuid and reversed is null;
  else update soma.costs set voided=clock_timestamp(),reason=notes where id=k::uuid and voided is null;
  end if;
  if not found then raise exception 'Already reversed or unavailable';end if;
  target:=k;
 elsif action='receipt' and finance then
  select * into o from soma.orders where id=k::uuid and until_at is not null for update;
  if not found or o.amount is distinct from (args->>'amount')::int then raise exception 'Check the activation and amount';end if;
  insert into soma.receipts(order_id,amount,receipt,channel,recorder) values(o.id,o.amount,trim(args->>'receipt'),args->>'channel',u.login);
  target:=k;
 elsif action in ('grant','decline','revoke','direct') and enrol then
  if action='direct' then
   select amount into amount_due from soma.prices where plan=plan_id and enabled and plan in ('practice','essential','course');
   if not found or amount_due is distinct from (args->>'amount')::int then raise exception 'Refresh the offer';end if;
   perform 1 from soma.accounts where login=target and enabled and kind='student' for update;
   if not found then raise exception 'Select an active student';end if;
   if exists(select 1 from soma.orders where person=target and status='requested' and (plan=plan_id or (plan_id<>'course' and plan<>'course'))) then raise exception 'Review the pending request first';end if;
   insert into soma.orders(person,plan,amount) values(target,plan_id,amount_due) returning * into o;
  else
   select * into o from soma.orders where id=k::uuid and plan in ('practice','essential','course') for update;
   if not found or o.status<>(case when action='revoke' then 'complimentary' else 'requested' end) then raise exception 'This request has already been handled';end if;
  end if;
  target:=o.person;
  select * into a from soma.accounts where login=target and kind='student' for update;
  if not found then raise exception 'Student unavailable';end if;
  if action in ('grant','direct') then
   if not a.enabled then raise exception 'Enable this student first';end if;
   if (o.plan='practice' and greatest(a.practice_until,a.member)>now()) or (o.plan='essential' and a.member>now()) or (o.plan='course' and a.course>now()) then raise exception 'This product is already active';end if;
   until_date:=now()+case when o.plan='course' then interval '7 days' else interval '30 days' end;
   update soma.orders set status='expired' where person=target and plan=o.plan and status='complimentary';
   update soma.accounts set practice_until=case when o.plan='practice' then until_date else practice_until end,
    member=case when o.plan='essential' then until_date else member end,tier=case when o.plan='essential' then 'essential' else tier end,
    course=case when o.plan='course' then until_date else course end where login=target;
   update soma.orders set status='complimentary',handled=now(),until_at=until_date where id=o.id;
   update soma.enquiries set stage='Enrolled',updated=now() where person=target and plan=o.plan and stage not in ('Closed','Enrolled');
  elsif action='revoke' then
   if o.until_at is null or o.until_at<=now() then raise exception 'Access has ended';end if;
   update soma.accounts set practice_until=case when o.plan='practice' then null else practice_until end,
    member=case when o.plan='essential' then null else member end,tier=case when o.plan='essential' then null else tier end,
    course=case when o.plan='course' then null else course end where login=target;
   update soma.orders set status='revoked',handled=now() where id=o.id;
  else update soma.orders set status='declined',handled=now() where id=o.id;
  end if;
  audit:=jsonb_build_object('order',o.id,'plan',o.plan);

 elsif action='price' and 'offers'=any(perms) and plan_id in ('practice','course','essential') then
 update soma.prices set amount=(args->>'amount')::int,enabled=(args->>'enabled')::boolean where plan=plan_id;
 elsif action='edit' and 'edit'=any(perms) then
 if coalesce(length(trim(args->>'title')),0)=0 or coalesce(length(trim(args->>'task')),0)=0 or coalesce(length(trim(args->>'sample')),0)=0 or coalesce(length(trim(args->>'lesson')),0)=0 then raise exception 'Complete all lesson fields';end if;
 update soma.content set title=trim(args->>'title'),lesson=trim(args->>'lesson'),task=trim(args->>'task'),sample=trim(args->>'sample'),live=false,rev=rev+1 where id=k and rev=(args->>'rev')::int;
 if not found then raise exception 'Refresh this lesson before editing';end if;
 elsif action='publish' and 'publish'=any(perms) then
 update soma.content set live=not live where id=k and rev=(args->>'rev')::int and least(length(title),length(lesson),length(sample),length(task))>0;
 if not found then raise exception 'Check content or refresh first';end if;
 elsif action='clinic' and 'schedule'=any(perms) then
 if length(trim(args->>'title'))<3 or length(trim(args->>'notes'))<3 or plan_id is distinct from 'course' then raise exception 'Check the clinic details';end if;
 insert into soma.clinics(plan,title,scheduled,notes) values(plan_id,args->>'title',(args->>'scheduled')::timestamptz,args->>'notes');
 elsif action='remove_clinic' and 'schedule'=any(perms) then
 delete from soma.clinics where id=k::uuid;
 elsif action='health' and u.kind='student' then
 if jsonb_typeof(args->'scores') is distinct from 'array' or jsonb_array_length(args->'scores')<>3 then raise exception 'Invalid result';end if;
 if exists(select from jsonb_array_elements(args->'scores') as t(v) where v::text not in ('0','1','2')) then raise exception 'Check scores';end if;
 update soma.accounts set health=jsonb_build_object('scores',args->'scores','date',now()) where login=u.login;
 elsif action='request' and u.kind='student' then
 if plan_id not in ('practice','course','essential') then raise exception 'Use Mark My Work to include your question';end if;
 select amount into amount_due from soma.prices where plan=plan_id and enabled;
 if not found or amount_due is distinct from (args->>'amount')::int then raise exception 'Offer changed. Refresh before requesting.';end if;
 if (plan_id='course' and has_course) or (plan_id='practice' and (has_member or u.practice_until>now())) or (plan_id in ('essential','guided') and has_member) then raise exception 'This access is already active';end if;
 if plan_id in ('practice','essential','guided') and exists(select 1 from soma.orders where person=u.login and plan in ('practice','essential','guided') and plan<>plan_id and status='requested') then raise exception 'You already have a pending monthly request. Cancel it in Enrolments before switching.';end if;
 insert into soma.orders(person,plan,amount) values(u.login,plan_id,amount_due) on conflict do nothing;
 if not found then raise exception 'A request is already pending';end if;
 elsif action='cancel' and u.kind='student' then
 update soma.orders set status='cancelled',handled=now() where id=k::uuid and person=u.login and status='requested' returning * into o;
 if o.plan='mark' then delete from soma.work where request_id=o.id;end if;
 elsif action in ('finish','submit') and u.kind='student' then
 select * into l from soma.content where id=k and live and rev=(args->>'rev')::int;
 if not found or not (case when left(k,1)='D' then has_course else has_member end) then raise exception 'Refresh to check lesson access';end if;
 if action='submit' then
 if u.teacher is null or not exists(select 1 from soma.accounts where login=u.teacher and enabled) then raise exception 'A teacher must be assigned before submission';end if;
 if exists(select 1 from soma.work where person=u.login and lesson=k) then raise exception 'Work already submitted';end if;
 if k not in ('D3','D6') then
 if left(k,1)='D' or u.tier is distinct from 'guided' or u.credits<1 then raise exception 'No review credit for this activity';end if;
 update soma.accounts set credits=credits-1 where login=u.login;end if;
 if coalesce(length(trim(args->>'answer')),0) not between 4 and 6000 then raise exception 'Include working and a conclusion';end if;
 insert into soma.work(person,lesson,title,task,answer) values(u.login,k,l.title,l.task,args->>'answer');
 end if;
 update soma.accounts set done=done||jsonb_build_object(k,now()) where login=u.login;
 elsif action='review' and u.kind='teacher' then
 if coalesce(length(trim(args->>'feedback')),0)<8 then raise exception 'Add a helpful explanation';end if;
 select b.* into o from soma.orders b join soma.work w on w.request_id=b.id where w.id=k::uuid and w.reviewer=u.login for update of b;
 update soma.work set feedback=args->>'feedback',marker=u.login,marked=now() where id=k::uuid and marked is null and clarification is null and
 ((request_id is null and person in(select login from soma.accounts where teacher=u.login)) or (request_id is not null and reviewer=u.login))
 returning * into sub;
 if not found then raise exception 'Already marked or not assigned';end if;
 if sub.request_id is not null then update soma.orders set status='completed',handled=now() where id=sub.request_id;end if;
 elsif action<>'state' then raise exception 'Action unavailable';end if;
 if action<>'state' then
  insert into soma.log(actor,action,subject,details) values(u.login,action,case when action in ('price','request') then plan_id when action in ('finish','review','submit','edit','publish','cancel','remove_clinic','withdraw') then k else coalesce(target,k,u.login) end,audit);
 end if;
 select * into u from soma.accounts where login=u.login;
 select coalesce(array_agg(login),'{}') into vis from soma.accounts where kind='student' and (study or (u.kind='student' and login=u.login) or (u.kind='teacher' and teacher=u.login) or (u.kind='parent' and guardian=u.login) or (u.kind='school' and campus=u.login));
 return jsonb_build_object(
 'me',(to_jsonb(u)-'pass'-'locked'-'failed')||jsonb_build_object('permissions',perms,'role_label',(select label from soma.roles where code=u.kind),'sessions',(select count(*) from soma.sessions where person=u.login and expires>now())),
 'roles',case when is_admin then (select jsonb_agg(d order by label) from soma.roles d) else '[]'::jsonb end,
 'people',coalesce((select jsonb_agg(jsonb_strip_nulls(
   jsonb_build_object('login',z.login,'label',z.label,'kind',z.kind,'enabled',z.enabled)
   ||case when roster or z.login=any(vis) then jsonb_build_object('cohort',z.cohort,'last_seen',z.last_seen,'created',z.created) else '{}'::jsonb end
   ||case when is_admin then jsonb_build_object('teacher',z.teacher,'campus',z.campus,'guardian',z.guardian,'rotate',z.rotate,'locked',z.locked) else '{}'::jsonb end
   ||case when enrol then jsonb_build_object('course',z.course,'member',z.member,'practice_until',z.practice_until) else '{}'::jsonb end
   ||case when z.login=any(vis) then jsonb_build_object('health',z.health,'done',z.done,'goal',z.weekly_goal) else '{}'::jsonb end
 ) order by z.created desc) from soma.accounts z where z.login<>u.login and (is_admin or (z.kind='student' and (z.login=any(vis) or roster or enrol)))),'[]'::jsonb),
 'scores',coalesce((select jsonb_agg(t) from (select person,count(*) tried,count(*) filter(where correct) hits,max(taken) last_at,
  count(*) filter(where taken>=date_trunc('week',now() at time zone 'Africa/Kampala') at time zone 'Africa/Kampala') this_week
  from soma.attempts where person=any(vis) group by person)t),'[]'::jsonb),
 'tasks',coalesce((select jsonb_agg(t order by t.due) from soma.tasks t where person=any(vis) and withdrawn is null and (completed is null or completed>now()-interval '30 days')),'[]'::jsonb),
 'leads',case when enrol then coalesce((select jsonb_agg(b order by b.updated desc) from soma.enquiries b),'[]') else '[]'::jsonb end,
 'orders',coalesce((select jsonb_agg(b order by created desc) from soma.orders b where enrol or finance or person=u.login),'[]'::jsonb),
 'receipts',case when finance then coalesce((select jsonb_agg(b order by b.recorded desc) from soma.receipts b),'[]') else '[]'::jsonb end,
 'costs',case when finance then coalesce((select jsonb_agg(b order by b.recorded desc) from soma.costs b),'[]') else '[]'::jsonb end,
 'work',coalesce((select jsonb_agg(w order by created desc) from soma.work w where person=u.login or (u.kind='teacher' and request_id is null and person=any(vis))),'[]'::jsonb),
 'clinics',coalesce((select jsonb_agg(cc order by scheduled) from soma.clinics cc where 'schedule'=any(perms) or u.kind='teacher' or (plan='course' and has_course)),'[]'::jsonb),
 'prices',(select jsonb_agg(p order by amount) from soma.prices p where plan in ('practice','course','essential')),
 'lessons',(select jsonb_agg(case when 'edit'=any(perms) or 'publish'=any(perms) or u.kind='teacher' or (live and case when left(id,1)='D' then has_course else has_member end) then to_jsonb(c) else jsonb_build_object('id',id,'title',title,'live',live) end order by id) from soma.content c));
end $function$;
revoke all on function public.soma(text,jsonb,text) from public,authenticated;
grant execute on function public.soma(text,jsonb,text) to anon;
CREATE OR REPLACE FUNCTION public.soma_practice(ticket text, topic_id text, set_no integer)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
 select coalesce((
  select p.items from soma.practice p join soma.content c on c.id=p.topic
  where c.live and p.topic=topic_id and p.series=set_no
  and exists (
   select 1 from soma.sessions s join soma.accounts a on a.login=s.person
   where s.digest=encode(extensions.digest(ticket,'sha256'),'hex')
   and s.expires>now() and a.enabled and not a.rotate and a.kind='student' and (a.member>now() or a.practice_until>now())
  )
 ), '[]'::jsonb);
$function$
;
revoke all on function public.soma_practice(text,text,integer) from public,authenticated;
grant execute on function public.soma_practice(text,text,integer) to anon;
