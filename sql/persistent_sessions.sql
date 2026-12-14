-- Extend only valid sessions; revoked and already expired tickets stay invalid.
-- A normal session renews on successful activity, at most once per day.
-- Temporary password sessions retain their existing 15-minute expiry.
DO $migration$
DECLARE
 def text;
 next_def text;
BEGIN
 SELECT pg_get_functiondef('public.soma(text,jsonb,text)'::regprocedure) INTO def;
 IF strpos(def, 'else interval ''10 hours'' end') = 0
 OR strpos(def, 'update soma.sessions set expires=now()+interval ''10 hours'' where digest=sec;') = 0
 OR strpos(def, 'if not found then raise exception ''Sign in again'';end if;') = 0 THEN
   RAISE EXCEPTION 'Unexpected Soma authentication function; review before applying';
 END IF;
 next_def := replace(def, 'else interval ''10 hours'' end', 'else interval ''90 days'' end');
 next_def := replace(next_def, 'update soma.sessions set expires=now()+interval ''10 hours'' where digest=sec;', 'update soma.sessions set expires=now()+interval ''90 days'' where digest=sec;');
 next_def := replace(next_def,
 'if not found then raise exception ''Sign in again'';end if;',
 'if not found then raise exception ''Sign in again'';end if;
 if not u.rotate and action<>''logout'' then
  update soma.sessions set expires=now()+interval ''90 days''
   where digest=sec and expires>now() and expires<now()+interval ''89 days'';
 end if;');
 EXECUTE next_def;
END;
$migration$;

UPDATE soma.sessions s
SET expires=now()+interval '90 days'
FROM soma.accounts a
WHERE a.login=s.person AND a.enabled AND NOT a.rotate
 AND s.expires>now() AND s.expires<now()+interval '89 days';
