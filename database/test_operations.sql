-- Disposable users and records. Roll back the whole transaction.
begin;
do $test$
declare
 owner_token text;st text;other_token text;reg text;custom text;fin text;obs text; token text;
 pw text:=encode(extensions.gen_random_bytes(18),'hex'); nextpw text:=encode(extensions.gen_random_bytes(20),'hex');
 d jsonb; instr text; x text; student text:='qa_student'; rid text; run_id uuid:=gen_random_uuid(); blocked bool; i int; f text; h text;
begin
 h:=extensions.crypt(pw,extensions.gen_salt('bf',8));
 insert into soma.accounts(login,label,kind,pass) values('qa_owner','Test','admin',h);
 owner_token:=public.soma('login',jsonb_build_object('login','qa_owner','password',pw))->>'ticket';
 d:=public.soma('state','{}',owner_token);
 assert d#>>'{me,kind}'='admin' and not (d->'me'?'pass');
 d:=public.soma('role_save','{"kind":"qa_view","label":"QA viewer","permissions":["report"],"mode":"new"}',owner_token);
 foreach instr in array array['student','parent','registrar','qa_view','finance','teacher','school','editor'] loop
  d:=public.soma('create',jsonb_build_object('login','qa_'||instr,'label','QA','password',pw,'kind',instr,'cohort','QA-6'),owner_token);
  token:=public.soma('login',jsonb_build_object('login','qa_'||instr,'password',pw))->>'ticket';
  assert (public.soma('state','{}',token)#>>'{me,rotate}')='true';
  blocked:=false;
  begin perform public.soma('progress','{}',token);exception when raise_exception then blocked:=true;end;
  assert blocked;
  d:=public.soma('password',jsonb_build_object('old',pw,'password',nextpw),token);
  assert (d#>>'{me,rotate}')='false';
  if instr='student' then st:=token;
  elsif instr='parent' then other_token:=token;
  elsif instr='registrar' then reg:=token;
  elsif instr='qa_view' then custom:=token;
  elsif instr='finance' then fin:=token;
  elsif instr='teacher' then obs:=token;end if;
 end loop;
 assert jsonb_array_length(public.soma('state','{}',custom)->'people')=0;
 assert public.soma('report','{"days":7}',custom)?'active';
 foreach token in array array[st,reg,fin,other_token,custom,obs] loop
  foreach x in array array['create','role_save','reset','change_role','price','publish','edit','link','audit_log'] loop
   blocked:=false;
   begin perform public.soma(x,jsonb_build_object('person',student,'kind','manager','label','Demo','login','qa_wrong','password',pw,'permissions',jsonb_build_array('finance'),'plan','course','amount',20000,'enabled',true),token);
   exception when raise_exception then blocked:=true;end;
   assert blocked,x;
  end loop;
 end loop;
 foreach token in array array[reg,fin,other_token,custom,obs] loop
  blocked:=false;
  begin perform public.soma('progress','{"person":"qa_student"}',token);exception when raise_exception then blocked:=true;end;
  assert blocked;
 end loop;
 perform public.soma('link','{"person":"qa_student","teacher":"qa_teacher","campus":"qa_school","guardian":"qa_parent"}',owner_token);
 assert public.soma('progress','{"person":"qa_student"}',other_token)?'topics';
 perform public.soma('assign',jsonb_build_object('cohort','QA-6','id','T01','due',current_date+3,'note','Practise indices'),obs);
 assert jsonb_array_length(public.soma('state','{}',st)->'tasks')=1;
 perform public.soma('goal','{"goal":10}',st);
 for i in 0..4 loop
  select answer into f from soma.keys where topic='T01' and slot=i;
  perform public.soma('attempt',jsonb_build_object('run',run_id,'series',0,'slot',i,'id','T01','value',f),st);
  perform public.soma('attempt',jsonb_build_object('run',run_id,'series',0,'slot',i,'id','T01','value','x'),st);
 end loop;
 d:=public.soma('progress','{}',st);
 assert d#>>'{topics,0,right_count}'='5' and d#>>'{tasks,0,completed}' is not null and d->>'goal'='10';
 assert soma.check_answer('4.72','4.715','two decimal places') and soma.check_answer('0.5','1/2','exact');
 assert public.soma_practice(st,'T01',1)='[]';
 select amount::text into x from soma.prices where plan='practice';
 perform public.soma('lead','{"label":"QA","plan":"practice","stage":"Interested","person":"qa_student"}',reg);
 d:=public.soma('request',jsonb_build_object('plan','practice','amount',x),st);rid:=d#>>'{orders,0,id}';
 perform public.soma('grant',jsonb_build_object('id',rid),reg);
 assert jsonb_array_length(public.soma_practice(st,'T01',1))=3;
 perform public.soma('attempt',jsonb_build_object('run',gen_random_uuid(),'series',7,'slot',0,'id','T01','value','8'),st);
 perform public.soma('receipt',jsonb_build_object('id',rid,'receipt','test-'||run_id,'channel','Cash','amount',x),fin);
 assert jsonb_array_length(public.soma('state','{}',reg)->'receipts')=0;
 select id into f from soma.receipts where order_id=rid::uuid;
 perform public.soma('reverse',jsonb_build_object('id',f,'note','Correction'),fin);
 perform public.soma('receipt',jsonb_build_object('id',rid,'receipt','corrected-'||run_id,'channel','Bank','amount',x),fin);
 assert (select count(*)=2 and count(*) filter(where reversed is null)=1 from soma.receipts where order_id=rid::uuid);
 d:=public.soma('expense','{"amount":2000,"category":"Hosting","note":"QA only"}',fin);
 perform public.soma('void',jsonb_build_object('id',d#>>'{costs,0,id}','note','Correction'),fin);
 perform public.soma('revoke',jsonb_build_object('id',rid),reg);
 assert public.soma_practice(st,'T01',1)='[]';
 perform public.soma('direct',jsonb_build_object('person',student,'plan','practice','amount',x),reg);
 perform public.soma('role_save','{"kind":"qa_view","label":"QA viewer","permissions":["edit"]}',owner_token);
 assert not exists(select 1 from soma.sessions where person='qa_qa_view');
 perform public.soma('change_role','{"person":"qa_qa_view","kind":"finance"}',owner_token);
 perform public.soma('role_delete','{"kind":"qa_view"}',owner_token);
 perform public.soma('toggle','{"person":"qa_student","current":true}',owner_token);
 assert not exists(select 1 from soma.sessions where person='qa_student');
 assert jsonb_array_length(public.soma('audit_log','{}',owner_token)->'rows')>0;
end $test$;
select 'permissions, rotation, assignments, progress, activation, receipts and audit passed' as verification;
rollback;
