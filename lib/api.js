import {getTicket} from './session.mjs'
const defaultHost='https://kdblljfvfobqbqdkkstb.supabase.co/rest/v1/rpc/soma';
const defaultKey='sb_publishable_zcmnVNBsH_b7q-AW-GFM8w_zsLfTxHX';
const url=process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()
const key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim()
if(Boolean(url)!==Boolean(key))throw Error('Set both public Supabase variables or leave both empty.')
const host=url?url.replace(/\/+$/,'')+'/rest/v1/rpc/soma':defaultHost
const apikey=key||defaultKey
export async function api(action,args={},ticket=getTicket()){
 const res=await fetch(host,{method:'POST',headers:{apikey,'Content-Type':'application/json'},body:JSON.stringify({action,args,ticket}),signal:AbortSignal.timeout(20000)})
 const data=await res.json()
 if(!res.ok||data?.error)throw Error(data?.error||(data?.code==='P0001'?data.message:data?.code==='23505'?'That record already exists. Refresh or choose another username.':'Could not save this change. Check your connection and refresh.'))
 return data
}

export async function memberSet(topic_id,set_no){
 const ticket=getTicket()
 if(!ticket)throw Error('Sign in again to practise with your pass.')
 const res=await fetch(host+'_book_practice',{method:'POST',headers:{apikey,'Content-Type':'application/json'},body:JSON.stringify({topic_id,set_no,ticket}),signal:AbortSignal.timeout(20000)})
 if(!res.ok)throw Error('Practice is temporarily unavailable. Please try again.')
 const rows=await res.json()
 if(!Array.isArray(rows)||!rows.length)throw Error('Refresh and check that your practice pass or school plan is active.')
 return rows
}
