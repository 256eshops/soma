import {ArrowRight,Check,ClipboardCheck,GraduationCap,LockKeyhole} from 'lucide-react'
import {TOPIC_SIZE,WRITTEN} from '../lib/counts.mjs'
import {FREE_COUNT} from '../lib/topic-quiz.mjs'
import {promise} from '../lib/foundations.mjs'
import WhatsAppOffer from './WhatsAppOffer'
import {schoolOffer} from '../lib/access.mjs'
import {SchoolLink} from './JoinSchool'

function OfferButton({icon:Icon,title,detail,onClick}){
 return <button type="button" className="unlock" onClick={onClick}>
  <span className="key-box"><Icon size={19} aria-hidden="true"/></span>
  <span><b>{title}</b><small>{detail}</small></span>
  <ArrowRight size={18} aria-hidden="true"/>
 </button>
}

export function QuizOffers({prices,member,school,cash,choose,topics,code}){
 const pass=!member&&prices.find(p=>p.plan==='practice'&&p.enabled)
 const lessons=!school&&schoolOffer(prices)
 if(!pass&&!lessons&&!school)return null
 return <div className="quiz-offers">
  {pass&&<OfferButton icon={LockKeyhole} title={'Unlock '+(TOPIC_SIZE-FREE_COUNT)+' more questions'}
   detail={cash(pass.amount)+'/month for all '+topics+' topics'} onClick={()=>choose('practice')}/>}
  {(lessons||school)&&<OfferButton icon={GraduationCap} title={school?'Review the fundamentals':<>{promise} <span className="offer-context">if you don’t understand the answer or topic.</span></>}
   detail={school?'Open your lesson':cash(lessons.amount)+'/month for lessons'}
   onClick={()=>choose('learn',{code})}/>}
 </div>
}

export function PracticePass({topic,prices,catalog,access,me,date,cash,go,choose,back,returning,openSchool}){
 const offer=prices.find(p=>p.plan==='practice')
 const active=access.practice
 const resume=returning?back:topic?()=>choose('test'):()=>go('Topics')
 return <section className="pass-page narrow">
  <div className="pass-banner">
   <div className="school-course"><ClipboardCheck size={21}/>Practice pass</div>
   <h1>{active?'Your question bank is open':'Test yourself'}</h1>
   <p>{catalog.total} questions across {catalog.topics} topics</p>
  </div>
  <div className="card pass-body">
   {active?<><h2>{access.school?'Included in your school plan':'Practice pass active'}</h2><p>Access until {date(access.school?me.member:me.practice_until)}.</p></>:<>
    <h2>{offer?cash(offer.amount):'Practice pass'} {offer&&<small>/ 30 days</small>}</h2>
    <p>Practise at your own pace. No school subscription required.</p>
   </>}
   <ul>{[topic?TOPIC_SIZE+' questions in '+topic.title:TOPIC_SIZE+' questions per topic',(TOPIC_SIZE-WRITTEN)+' multiple-choice questions and '+WRITTEN+' written practice questions per topic','Instant answer checks and step-by-step solutions'].map(t=><li key={t}><Check size={18}/>{t}</li>)}</ul>
   {active?<button onClick={resume}>{topic?'Continue with '+topic.title:'Choose a topic'}<ArrowRight size={18}/></button>:<WhatsAppOffer offer={offer} topicTitle={topic?.title}/>}
   {!active&&<button className="link" onClick={resume}>{returning?'Continue my test':topic?'Try '+FREE_COUNT+' free questions':'Browse free questions'}</button>}
  </div>
  {!access.school&&<SchoolLink {...{prices,cash,openSchool}}/>}
 </section>
}
