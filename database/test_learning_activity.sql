-- Run as one transaction. No user, login, event, plan or attempt survives.
begin;
do $test$
declare
 suffix text:=substr(md5(gen_random_uuid()::text),1,10);
 student text:='qa_s'||suffix; owner_name text:='qa_o'||suffix; analyst text:='qa_a'||suffix;
 pw text:=gen_random_uuid()::text; temp text:=gen_random_uuid()::text;
 passkey text:=substr(translate(md5(pw),'01lo','23ab'),1,8);
 admin_token text; st text; reviewer text; d jsonb; evt jsonb; cost int; plan_row text;
 payload jsonb; first_attempt jsonb; result jsonb; blocked boolean; action_name text; q text; ser int; pos int;
begin
 insert into soma.accounts(login,label,kind,pass) values(owner_name,'QA owner','admin',extensions.crypt(pw,extensions.gen_salt('bf',8)));
 admin_token:=public.soma('login',jsonb_build_object('login',owner_name,'password',pw))->>'ticket';
 perform public.soma('create',jsonb_build_object('kind','analyst','login',analyst,'label','QA analyst','password',temp),admin_token);
 reviewer:=public.soma('login',jsonb_build_object('login',analyst,'password',temp))->>'ticket';
 assert (public.soma('state','{}',reviewer)#>>'{me,rotate}')='true';
 perform public.soma('password',jsonb_build_object('old',temp,'password',pw),reviewer);
 perform public.soma('create',jsonb_build_object('kind','student','login',student,'label','QA learner','cohort','S.5','password',passkey,'student_code',true),admin_token);
 assert (select last_seen is null from soma.accounts where login=student);
 st:=public.soma('login',jsonb_build_object('login',student,'password',upper(passkey)))->>'ticket';
 assert (public.soma('state','{}',st)#>>'{me,rotate}')='false';
 perform public.soma('navigation',jsonb_build_object('event','page','page','Topics','event_id',gen_random_uuid()),st);
 perform public.soma('navigation',jsonb_build_object('event','page','page','Practice','event_id',gen_random_uuid(),'topic','T01'),st);
 evt:=jsonb_build_object('event','question','event_id',gen_random_uuid(),'topic','T01','series',30,'slot',0);
 perform public.soma('navigation',evt,st);
 perform public.soma('navigation',evt,st);
 select items->0->>'sourceId',items->0->>'answer' into q,action_name from soma.book_practice where topic='T01' and series=30;
 payload:=jsonb_build_object('id','T01','series',30,'slot',0,'run',gen_random_uuid(),'value',action_name,'bank','guided-v4');
 perform public.soma('attempt',payload,st);
 perform public.soma('attempt',payload,st);
 perform public.soma('navigation',evt||jsonb_build_object('event','solution','event_id',gen_random_uuid()),st);
 assert (select count(*) from soma.navigation_events where person=student)=4;
 assert (select count(*) from soma.attempts where person=student and correct)=1;
 d:=public.soma('history',jsonb_build_object('person',student),admin_token);
 assert jsonb_array_length(d->'rows')=6 and d::text not like '%'||passkey||'%';
 perform public.soma('navigation',evt||jsonb_build_object('slot',1,'event_id',gen_random_uuid()),st);
 d:=public.soma('usage_report','{"id":"T01","days":7}',reviewer);
 assert (d->>'solutions')::int>=1 and (d->>'signed_in')::int>=1 and (d->>'started')::int>=1;
 assert d->'movements' @> '[{"series":30,"slot":0,"next_topic":"T01","next_slot":1}]'::jsonb;
 assert d->'paths' @> '[{"previous":"Topics","page":"Practice"}]'::jsonb;
 assert d->'breakdown' @> '[{"series":30,"slot":0}]'::jsonb;
 assert not (d::text like '%'||student||'%');
 foreach action_name in array array['history','usage_report','invalid_page','forged_answer','analyst_history','locked_question'] loop
  blocked:=false;
  begin
   case action_name
    when 'history' then perform public.soma('history',jsonb_build_object('person',student),st);
    when 'usage_report' then perform public.soma('usage_report','{}',st);
    when 'analyst_history' then perform public.soma('history',jsonb_build_object('person',student),reviewer);
    when 'invalid_page' then perform public.soma('navigation',evt||'{"event":"page","page":"arbitrary text"}',st);
    when 'locked_question' then perform public.soma('navigation',evt||'{"series":31}',st);
    when 'forged_answer' then perform public.soma('navigation',evt||'{"event":"answer"}',st);
   end case;
  exception when raise_exception then blocked:=true; end;
  assert blocked,action_name;
 end loop;
 select amount into cost from soma.prices where plan='practice' and enabled;
 perform public.soma('direct',jsonb_build_object('person',student,'plan','practice','amount',cost),admin_token);
 select id::text into plan_row from soma.orders where person=student;
 select series,num-1 into ser,pos from soma.book_practice b cross join lateral jsonb_array_elements(items) with ordinality z(item,num)
 where b.topic='T01' and series>=31 and item->>'sourceId'=q;
 perform public.soma('navigation',evt||jsonb_build_object('series',ser,'slot',pos,'event_id',gen_random_uuid()),st);
 perform public.soma('attempt',payload||jsonb_build_object('series',ser,'slot',pos,'run',gen_random_uuid()),st);
 result:=public.soma('progress','{}',st);
 assert result#>>'{topics,0,unique_count}'='1' and result#>>'{topics,0,tried}'='2';
 perform public.soma('revoke',jsonb_build_object('id',plan_row),admin_token);
 perform public.soma('reset',jsonb_build_object('person',student,'student_code',true,'password','abc234xy'),admin_token);
 assert not exists(select 1 from soma.sessions where person=student);
 st:=public.soma('login',jsonb_build_object('login',student,'password','abc234xy'))->>'ticket';
 assert st is not null;
 perform public.soma('toggle',jsonb_build_object('person',student,'current',true),admin_token);
 assert not exists(select 1 from soma.sessions where person=student);
 assert public.soma('login',jsonb_build_object('login',student,'password','abc234xy'))?'error';
 perform public.soma('toggle',jsonb_build_object('person',student,'current',false),admin_token);
 assert public.soma('login',jsonb_build_object('login',student,'password','abc234xy'))?'ticket';
end $test$;
select 'onboarding, grants, reporting, privacy, progress, reset and suspension passed' as tests;
rollback;
