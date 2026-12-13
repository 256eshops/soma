import {ArrowRight,BookOpen,GraduationCap,ListChecks,NotebookPen} from 'lucide-react'
import {promise} from '../lib/foundations.mjs'
import WhatsAppOffer from './WhatsAppOffer'
import {schoolOffer} from '../lib/access.mjs'
import {SchoolHeading} from './Foundation'
import {TopicArt} from './TopicArt'

export function SomaAccountHelp(){
 return <p className="small">Soma Maths accounts are by invitation. Use the same sign-in for practice and lessons.</p>
}

export function SchoolLink({prices,cash,openSchool}){
 const offer=schoolOffer(prices)
 if(!offer)return null
 return <button className="school-link" onClick={openSchool}>
  <GraduationCap size={22} aria-hidden="true"/>
  <span>{promise}<small>Join Soma Maths · {cash(offer.amount)} / 30 days</small></span>
  <ArrowRight size={17} aria-hidden="true"/>
 </button>
}

export function JoinSchool({topic,bankSize,prices,cash}){
 const offer=schoolOffer(prices)
 return <section className="school-offer">
  <SchoolHeading/>
  <div className="school-membership">
   {topic&&<div className="step-topic"><TopicArt id={topic.id}/>{topic.title}</div>}
   <p>Join Soma Maths. We’ll explain {topic?'this topic':'each topic'} from the basics so you can solve exam questions on your own.</p>
   <ul>
    <li><BookOpen/>Clear explanations across all {bankSize.topics} S.5 and S.6 topics</li>
    <li><NotebookPen/>Worked examples that show why each step matters</li>
    <li><ListChecks/>{bankSize.total} practice questions with step-by-step solutions</li>
   </ul>
   {offer&&<div className="school-cost"><strong>{cash(offer.amount)}</strong> <span>/ 30 days</span></div>}
   <WhatsAppOffer offer={offer} topicTitle={topic?.title}/>
  </div>
 </section>
}
