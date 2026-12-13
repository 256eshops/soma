function random(length,alphabet){
 const bytes=new Uint8Array(length)
 crypto.getRandomValues(bytes)
 return Array.from(bytes,x=>alphabet[x%alphabet.length]).join('')
}
export function issueStudent(people=[]){
 const used=new Set(people.map(p=>p.login.toLowerCase()))
 let login
 do { login='soma'+random(8,'23456789') } while(used.has(login))
 const password=Array.from({length:4},()=>random(4,'abcdefghijkmnpqrstuvwxyz23456789')).join('-')
 return {login,password}
}
export function invitation({login,password},origin){
 return ['Welcome to Soma Maths!','','Open '+origin+' and choose Sign in.','','Username: '+login,'Temporary password: '+password,'','Enter this password again when prompted, then choose a new password of at least 15 characters. Keep your sign-in details private.'].join('\n')
}
