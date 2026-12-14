// Store the opaque login ticket, never the username/passkey or account records.
// The empty persistent value is a logout marker: do not revive legacy tab tokens.
export const SESSION_KEY='soma'
function storage(name){
 try{return typeof window==='undefined'?null:window[name]}catch{return null}
}
function read(store,key){
 try{return store?.getItem(key)??null}catch{return null}
}
function write(store,key,value){
 try{if(!store)return false;store.setItem(key,value);return true}catch{return false}
}
function remove(store,key){
 try{store?.removeItem(key)}catch{}
}
export function getTicket(){
 const persistent=storage('localStorage'),legacy=storage('sessionStorage')
 const saved=read(persistent,SESSION_KEY)
 if(saved!==null){
  remove(legacy,SESSION_KEY)
  return saved
 }
 const old=read(legacy,SESSION_KEY)||''
 if(old&&write(persistent,SESSION_KEY,old))remove(legacy,SESSION_KEY)
 return old
}
export function saveTicket(ticket){
 if(typeof ticket!=='string'||!ticket)throw Error('Invalid login session')
 const persistent=storage('localStorage'),legacy=storage('sessionStorage')
 if(write(persistent,SESSION_KEY,ticket)){remove(legacy,SESSION_KEY);return}
 if(!write(legacy,SESSION_KEY,ticket))throw Error('Browser storage is unavailable. Enable site storage to sign in.')
}
export function clearTicket(expected){
 const current=getTicket()
 if(expected!==undefined&&current!==expected)return false
 const persistent=storage('localStorage'),legacy=storage('sessionStorage')
 if(!write(persistent,SESSION_KEY,''))remove(persistent,SESSION_KEY)
 remove(legacy,SESSION_KEY)
 return true
}
export function isSessionInvalid(error){
 return error?.message==='Sign in again'
}
