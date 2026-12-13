import {programme} from './foundations.mjs'

export const somaNumber='256709888227'
export const cash=amount=>'UGX '+Number(amount).toLocaleString('en-UG')
const products={
 practice:{name:'the Soma Maths Practice Pass',days:30},
 essential:{name:'the Soma Maths school programme “'+programme+'”',days:30},
 course:{name:'the Soma Maths course “From story to solution”',days:7}
}

// Only the public offer and topic belong in a draft. Never pass account or quiz data.
export function enquiryLinks(offer,topicTitle){
 if(!offer?.enabled||!Object.hasOwn(products,offer.plan)||!Number.isSafeInteger(offer.amount)||offer.amount<=0)return null
 const {name,days}=products[offer.plan]
 const topic=topicTitle&&offer.plan!=='course'?' I’d like to start with '+topicTitle+'.':''
 const message='Hello Soma Maths! I’m interested in '+name+' at '+cash(offer.amount)+' for '+days+' days.'+topic+' How can I get started?'
 const text=encodeURIComponent(message)
 const query='phone='+somaNumber+'&text='+text
 return {
  chat:'https://wa.me/'+somaNumber+'?text='+text,
  app:'whatsapp://send?'+query,
  web:'https://web.whatsapp.com/send?'+query
 }
}
