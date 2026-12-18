function random(length,alphabet){
 const bytes=new Uint8Array(length)
 crypto.getRandomValues(bytes)
 return Array.from(bytes,x=>alphabet[x%alphabet.length]).join('')
}
export function studentCode(){
 return random(8,'abcdefghijkmnpqrstuvwxyz23456789')
}
export function issueStudent(people=[]){
 const used=new Set(people.map(p=>p.login.toLowerCase()))
 let login
 do { login='soma'+random(5,'23456789') } while(used.has(login))
 const password=studentCode()
 return {login,password,student_code:true}
}
export function invitation({login,password,kind='student'},origin){
 if(kind!=='student')return ['Welcome to Soma Maths!','','Open '+origin+' and choose Sign in.','','Username: '+login,'Temporary password: '+password,'','Change this password on your first sign-in. Keep it private.'].join('\n')
 return ['Welcome to Soma Maths!','','Open '+origin+' and choose Sign in.','','Username: '+login,'Student passkey: '+password,'','Use this passkey each time you sign in. Keep it private.'].join('\n')
}
