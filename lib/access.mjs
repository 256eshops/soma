export const planNames={practice:'Practice pass',essential:'Soma Maths',guided:'Soma Maths (legacy)',course:'Scenario course',mark:'Mark My Work'}
export const isSchool=p=>['essential','guided'].includes(p)
export function schoolOffer(prices){
 return prices.find(o=>o.plan==='essential'&&o.enabled)
}
export const pendingPlan=db=>db?.orders?.find(o=>o.status==='requested'&&(o.plan==='practice'||isSchool(o.plan)))
export function accessFor(me,now=Date.now()){
 const school=Date.parse(me?.member)>now
 const pass=Date.parse(me?.practice_until)>now
 return {school,pass,practice:school||pass,guided:school&&me?.tier==='guided'}
}
export function routeFor(hash){
 const match=hash.match(/^#(?:(T[0-9]{2})\/)?(menu|test|learn|mark|practice)(\/login)?$/)
 if(!match||(!match[1]&&!['practice','learn'].includes(match[2])))return null
 return {id:match[1],action:match[2],login:!!match[3]}
}
