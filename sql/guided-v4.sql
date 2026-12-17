alter table soma.book_practice drop constraint book_practice_series_check,drop constraint book_practice_check,
 add constraint book_practice_series_check check (series between 0 and 21 or series between 30 and 36),
 add constraint book_practice_check check (case when series>=31 then jsonb_array_length(items) between 1 and 90 when series between 1 and 5 then jsonb_array_length(items)=3 else jsonb_array_length(items)=5 end);
alter table soma.attempts drop constraint attempts_series_check, drop constraint attempts_slot_check,
 add constraint attempts_series_check check (series between 0 and 21 or series between 30 and 36),
 add constraint attempts_slot_check check (slot between 0 and case when series>=31 then 89 else 4 end);

do $upgrade$
declare f text := pg_get_functiondef('public.soma(text,jsonb,text)'::regprocedure);
begin
 f:=replace(f,'series_no not between 0 and 21 or slot_no is null or slot_no not between 0 and 4','slot_no is null or not ((series_no between 0 and 21 and slot_no between 0 and 4 and coalesce(args->>''bank'','''')<>''guided-v4'') or (series_no between 30 and 36 and slot_no between 0 and 89 and args->>''bank'' is not distinct from ''guided-v4''))');
 f:=replace(f,$a$if args->>'bank'='book-2027' then$a$,$a$if args->>'bank' in ('book-2027','guided-v4') then$a$);
 f:=replace(f,'if series_no>0 and not (has_member','if series_no not in (0,30) and not (has_member');
 if f not like '%series_no not in (0,30)%' or f not like '%series_no between 30 and 36%' or f not like '%book-2027'',''guided-v4%' then raise exception 'Unexpected practice handler'; end if;
 execute f;
end
$upgrade$;
CREATE OR REPLACE FUNCTION public.soma_book_practice(ticket text, topic_id text, set_no integer)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
select coalesce((select p.items from soma.book_practice p join soma.content c on c.id=p.topic
where c.live and p.topic=topic_id and p.series=set_no and (set_no between 1 and 21 or set_no between 31 and 36)
and exists (select 1 from soma.sessions s join soma.accounts a on s.person=a.login
where s.digest=encode(extensions.digest(ticket,'sha256'),'hex') and s.expires>now() and a.enabled and not a.rotate and a.kind='student'
and (a.member>now() or a.practice_until>now()))),'[]'::jsonb)
$function$
;
