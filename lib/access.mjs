import catalog from './catalog.json' with {type:'json'}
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
 const link=hash.match(/^#(T\d{2})\/test\/(\d|1\d|2[01]|3[1-6])\/([1-9]\d?)(\/login)?$/)
 if(link){
  const series=Number(link[2]),slot=Number(link[3])-1
  if(series>=31){
   const section=catalog[link[1]]?.find(s=>s.series===series)
   if(!section||slot>=section.count)return null
  }else if(slot>=5)return null
  if(series>0&&series<6&&slot>=3)return null
  return {id:link[1],action:'test',series,slot,login:!!link[4]}
 }
 const match=hash.match(/^#(?:(T[0-9]{2})\/)?(menu|test|learn|mark|practice)(\/login)?$/)
 if(!match||(!match[1]&&!['practice','learn'].includes(match[2])))return null
 return {id:match[1],action:match[2],login:!!match[3]}
}
