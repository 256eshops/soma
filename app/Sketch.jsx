import {useState} from 'react'
import {comparisons} from '../lib/comparisons.mjs'
import {Formula,Maths} from './Maths'
const ink='#29244d',purple='#6545d9',green='#04785f',pale='#dcd5ff',sea='#acf0d8',gold='#a65c00'
function Line({x,y,u,v,c=ink,dash=false,w=2}){
 return <line x1={x} y1={y} x2={u} y2={v} stroke={c} strokeWidth={w} strokeDasharray={dash?'5 4':undefined} strokeLinecap="round"/>
}
function Dot({x,y,c=purple}){return <circle cx={x} cy={y} r="4.2" fill={c}/>}
function Label({x,y,children,c=ink,a='middle'}){return <text x={x} y={y} fill={c} textAnchor={a} fontWeight="650" fontSize="13">{children}</text>}
function Panel({title,h=194,children,caption}){
 return <figure className="sketch"><svg viewBox={'0 0 320 '+h} role="img" aria-label={title}><title>{title}</title>{children}</svg><figcaption>{caption||title}</figcaption></figure>
}
const range=n=>Array.from({length:n},(_,i)=>i)
function Flow(){
 const [t,move]=useState(3)
 const x=42+t*80,y=189-50*t
 return <figure className="sketch flow">
  <svg viewBox="0 0 320 245" role="img" aria-label={'At minute '+t+' the rate is '+2*t+' litres per minute. The shaded triangle represents '+t*t+' litres.'}>
   <Label x={12} y={17} a="start">Flow rate (L/min)</Label>
   <rect x="42" y="39" width="240" height="150" fill="#fff1d8" strokeDasharray="4 4" stroke="#b27318"/>
   {[1,2,3].map(i=><g key={i}><Line x={42+i*80} y={39} u={42+i*80} v={189} c="#decfba" w={1}/><Line x={42} y={189-i*50} u={282} v={189-i*50} c="#decfba" w={1}/><Label x={26} y={194-i*50}>{2*i}</Label><Label x={42+i*80} y={209}>{i}</Label></g>)}
   <path d={'M42 189 L'+x+' '+y+' V189Z'} fill={sea}/>
   <Line x={42} y={189} u={42} v={31}/><Line x={42} y={189} u={294} v={189}/>
   <Label x={32} y={207}>0</Label><Label x={162} y={233}>Time (minutes)</Label>
   <Line x={42} y={189} u={282} v={39} c={purple} w={3.5}/>
   <Line x={x} y={189} u={x} v={y} dash c={green}/>
   <Dot x={x} y={y}/><Label x={103} y={62} c={gold}>Unused area</Label>
   <Label x={103} y={80} c={gold}>at full rate</Label>
   {t>=2&&<Label x={42+58*t} y={171} c={green}>{t*t} L</Label>}
   <Label x={266} y={27} c={purple}>6 L/min</Label>
  </svg>
  <label>Time <b>{t} min</b><input aria-label="Minutes elapsed" type="range" min="0" max="3" step="0.5" value={t} onChange={e=>move(+e.target.value)}/></label>
  <div className="flow-values" aria-live="polite"><span>Flow now<b>{t*2} L/min</b></span><span>Water collected<b>{t*t} L</b></span></div>
  <figcaption>Move the slider. Each step across the graph is one minute and each step up is two litres per minute. The purple line shows the rate. The green area counts the water collected so far.</figcaption>
  <Formula block value={'V=\\tfrac12 \\times '+t+'\\times '+2*t+'='+t*t+'\\ \\mathrm L'}/>
 </figure>
}
function Triangle({id}){
 const [across,up,diag,angle,deg,cap]={
 '03a':['4 across','8 up','Path',null,63.435,'From (1, 2) to (5, 10), the rise is twice the run.'],
 '05a':['Ground','Height','10 m','30°',30,'The ladder is the diagonal. The height is across from the angle.'],
 '05b':['6 m shadow','Pole','Sunlight','45°',45,'The pole and its shadow form the two equal sides.'],
 '17b':['5 m','12 m','Cable',null,67.38,'The base combines the 3 m east and 4 m north movements.'],
 '20b':['Horizontal','Vertical','20 m/s','30°',30,'The initial velocity splits into horizontal and vertical components.'],
 '24a':['3 m','4 m','5 m',null,53.13,'The centre and the edge differ by 3 m across and 4 m up.'],
 '25a':['Real 3','Imaginary 4','5',null,53.13,'The distance from zero is the diagonal of this right triangle.']
 }[id]
 const slope=Math.tan(deg*Math.PI/180),width=Math.min(206,130/slope),height=width*slope,x=142-width/2,end=x+width
 return <Panel title={cap}>
  <path d={'M'+x+' 155 H'+end+' V'+(155-height)+' Z'} fill={pale} stroke={purple} strokeWidth="2.5"/>
  <path d={'M'+(end-12)+' 155 v-12 h12'} stroke={ink} fill="none"/>
  <Label x={142} y={178}>{across}</Label>
  <Label x={end+8} y={94} a="start">{up}</Label>
  <g transform={'translate(142 '+(155-height/2)+') rotate(-'+deg+')'}><Label x={0} y={-9} c={purple}>{diag}</Label></g>
  {angle&&<Label x={x+49} y={149}>{angle}</Label>}
 </Panel>
}
function Field({id}){
 const [a,b,c,dx]=id==='11b'?[1,3,null,2]:id==='21a'?[4,8,null,5]:[2,6,4,3]
 const heights=c?[a,b,c]:[a,b],n=heights.length-1
 const points=heights.map((v,i)=>[48+213*i/n,158-v*118/Math.max(...heights)])
 return <Panel h={206} title={id==='11b'?'The green rectangle and purple triangle each have area 2.':'Average the two heights of each strip, then multiply by the spacing.'}>
 {points.slice(1).map(([x,y],i)=><g key={i}>
 <polygon points={[points[i],[x,y],[x,158],[points[i][0],158]].map(z=>z.join(',')).join(' ')} fill={i?sea:pale} stroke={purple} strokeWidth="2"/>
 <Label x={(x+points[i][0])/2} y={181}>{dx}{id==='11b'?' units':' m'}</Label>
 </g>)}
 {id==='11b'&&<><rect x="48" y={points[0][1]} width="213" height={158-points[0][1]} stroke={green} fill={sea}/><Label x={150} y={143}>2</Label><Label x={206} y={105}>2</Label></>}
 {points.map(([x,y],i)=><Label key={i} x={x} y={y-10}>{heights[i]}{id==='11b'?'':' m'}</Label>)}
 </Panel>
}
function Bars({data,labels,title}){
 const step=270/data.length
 return <Panel h={180} title={title}>
 <Line x={20} y={144} u={302} v={144}/>
 {data.map((v,i)=>{const x=26+(i+.5)*step,h=105*v/Math.max(...data)
 return <g key={i}><rect x={x-.30*step} y={144-h} width={.6*step} height={h} rx="4" fill={i===data.length-1?green:purple}/><Label x={x} y={135-h}>{v}</Label><Label x={x} y={165}>{labels[i]}</Label></g>})}
 </Panel>
}
function Scatter({negative}){
 const points=negative?[[0,4],[1,3],[2,3.4],[3,2.2],[4,2],[5,.7]]:[[0,.5],[1,1.7],[2,1],[3,3.2],[4,3],[5,4.5]]
 return <Panel title={negative?'An illustrative downward trend. Higher prices tend to go with fewer purchases.':'An illustrative upward trend. Individual points can deviate from the line.'}>
 <Label x={27} y={22} a="start">{negative?'Quantity bought':'Marks'}</Label>
 <Line x={35} y={36} u={35} v={156}/><Line x={35} y={156} u={297} v={156}/>
 <Line x={51} y={negative?54:144} u={282} v={negative?132:55} c={green} dash/>
 {points.map(([x,y])=><Dot key={x} x={54+x*45} y={155-24*y}/>)}
 <Label x={166} y={180}>{negative?'Price':'Study time'}</Label></Panel>
}
function Arrow({d,c=ink}){
 return <path d={d} stroke={c} strokeWidth="2" fill="none" strokeLinejoin="round" strokeLinecap="round"/>
}
export default function Sketch({id}){
 if(id==='03e')return <Panel h={213} title="The green connection meets the main at a right angle. Each grid unit represents 10 metres.">
  <Arrow d="M56 11V177H290"/>
  <Line x={56} y={153} u={128} v={9} c={purple} w={3}/>
  <Line x={104} y={57} u={200} v={105} c={green} w={3}/>
  <Arrow d="M110 45l12 6-6 12"/>
  <Dot x={104} y={57}/><Dot x={200} y={105} c={green}/>
  <Label x={159} y={41}>(2, 5)</Label><Label x={242} y={109}>(6, 3)</Label>
  <Label x={34} y={98}>Main</Label><Label x={117} y={134} c={green}>Pipe</Label>
  {range(7).map(i=><Label key={i} x={56+24*i} y={196}>{i}</Label>)}
 </Panel>
 if(id==='14e')return <Panel h={185} title="The shaded tail gives the probability of a delay longer than three minutes. A height alone cannot give that probability.">
  <path d="M220 144V54Q250 84 280 144Z" fill={sea}/>
  <Arrow d="M40 12V144H300"/><Arrow d="M40 144Q160 -96 280 144" c={purple}/>
  <Line x={220} y={54} u={220} v={144} dash c={green}/>
  {range(5).map(i=><Label key={i} x={40+60*i} y={162}>{i}</Label>)}
  <Label x={160} y={182}>Delay (min)</Label><Label x={9} y={20} a="start">f(x)</Label>
 </Panel>
 if(id==='15e'){
  const curve=i=>(160+39*i)+' '+(137-106*Math.exp(-i*i/2))
  const points=range(145).map(i=>curve((i-72)/20))
  return <Panel h={185} title="The right tail begins at 59.5 heads, corresponding to 1.9 standard deviations above the mean.">
   <path d={'M234.1 137L'+points.slice(110).join(' ')+'V137Z'} fill={green}/>
   <Arrow d={'M'+points.join(' ')} c={purple}/><Line x={12} y={137} u={308} v={137}/>
   <Line x={160} y={31} u={160} v={137} dash/><Line x={234.1} y={101} u={234.1} v={137} dash c={green}/>
   <Label x={160} y={155}>50</Label><Label x={234.1} y={155}>59.5</Label><Label x={160} y={178}>Number of heads</Label>
   <Label x={263} y={72} c={green}>2.87%</Label><Arrow d="M262 81L246 126l-1-6m1 6 5-4" c={green}/>
  </Panel>
 }
 if(id==='22e')return <Panel h={135} title="The claimed 1,000 g mean lies just inside the interval. This interval estimates a mean, not the range of individual masses.">
  <Line x={38} y={62} u={282} v={62} c={purple} w={4}/>
  {[38,282].map(x=><Line key={x} x={x} y={52} u={x} v={72} c={purple}/>)}
  <Dot x={160} y={62}/><Label x={160} y={48}>997</Label>
  <Label x={38} y={90}>993.08</Label><Label x={282} y={90}>1000.92</Label>
  <Line x={253.37} y={30} u={253.37} v={75} c={green} dash/><Label x={253.37} y={21} c={green}>1,000</Label>
  <Label x={160} y={119}>Mean mass (g)</Label>
 </Panel>
 if(id==='07e')return <Panel h={215} title="The points generally rise. Compare gardens 2 and 3, then 4 and 5. More compost did not always mean a bigger harvest.">
  <Label x={42} y={16} a="start">Harvest (kg)</Label>
  {[0,5,10,15,20,25].map(j=><g key={j}><Line x={43} y={167-j*5} u={292} v={167-j*5} c={pale}/><Label x={24} y={172-j*5}>{j}</Label></g>)}
  <Arrow d="M43 27V167H292"/>
  {[12,18,15,25,21].map((y,i)=><g key={i}><Dot x={88+i*45} y={167-5*y}/><Label x={88+i*45} y={184}>{i+1}</Label></g>)}
  <Label x={167} y={207}>Bags of compost</Label>
 </Panel>
 if(id==='08e')return <Panel h={214} title="Force diagrams, not to scale. The same tension pulls the crate to the right and the hanging load upwards.">
  <rect x="59" y="76" width="68" height="40" rx="5" fill={pale}/><Label x={93} y={101}>4 kg</Label>
  <rect x="218" y="76" width="60" height="40" rx="5" fill={sea}/><Label x={248} y={101}>2 kg</Label>
  <Arrow d="M93 76V35l-5 7m5-7 5 7M93 116V159l-5-7m5 7 5-7M248 116V159l-5-7m5 7 5-7"/>
  <Arrow d="M59 96H13l7-5m-7 5 7 5" c={gold}/>
  <Arrow d="M127 96H178l-7-5m7 5-7 5M248 76V35l-5 7m5-7 5 7" c={purple}/>
  <Label x={93} y={24}>Reaction 40 N</Label><Label x={248} y={24} c={purple}>T</Label>
  <Label x={93} y={179}>40 N</Label><Label x={248} y={179}>20 N</Label>
  <Label x={33} y={83} c={gold}>8 N</Label><Label x={153} y={83} c={purple}>T</Label>
  <Label x={93} y={205}>On the table</Label><Label x={248} y={205}>Hanging</Label>
 </Panel>
 if(id==='09e')return <Panel h={209} title="Multiply along each branch. Only the two highlighted paths can account for a failed lamp.">
  <Arrow d="M18 102L106 52 188 18M18 102L106 152 188 118" c={purple}/>
  <Arrow d="M106 52L188 84M106 152L188 184"/>
  <Dot x={18} y={102}/><Dot x={106} y={52}/><Dot x={106} y={152}/>
  <Label x={52} y={55}>A · 60%</Label><Label x={52} y={165}>B · 40%</Label>
  {['Fail 2%','Pass 98%','Fail 6%','Pass 94%'].map((x,i)=><Label key={x} x={199} a="start" y={[23,89,123,189][i]} c={i%2?ink:purple}>{x}</Label>)}
 </Panel>
 if(id==='10e')return <Panel h={164} title="The wall supplies one long side. Subtract both widths from 80 m to find the remaining length.">
  <rect x="55" y="37" width="210" height="93" fill={sea}/>
  <Arrow d="M55 37V130H265V37" c={purple}/><Line x={19} y={37} u={301} v={37} w={5}/>
  <Label x={160} y={22}>Wall</Label><Label x={34} y={90}>x</Label><Label x={286} y={90}>x</Label>
  <Label x={160} y={151}>80 − 2x</Label>
 </Panel>
 if(id==='11e')return <Panel h={187} title="A vertical section through the tank. Each horizontal slice is a circular disc with radius measured from the centre line.">
  <path d="M64 32H256L208 128H112Z" fill={sea}/>
  <Arrow d="M64 32L112 128H208L256 32"/><Line x={160} y={25} u={160} v={138} dash/>
  <Arrow d="M160 32H256M160 80H232M160 128H208" c={purple}/>
  <Label x={206} y={22}>2 m</Label><Label x={186} y={149}>1 m</Label><Label x={194} y={72}>r(x)</Label>
  <Arrow d="M41 32H49M45 32V128M41 128H49"/><Label x={23} y={84}>2 m</Label>
  <Label x={160} y={176}>Radius increases with height</Label>
 </Panel>
 if(id==='20e')return <Panel h={218} title="The current cancels the ferry’s westward component. The resultant velocity points due north.">
  <Arrow d="M185 182L80 42l9 4m-9-4 1 10" c={purple}/>
  <Arrow d="M80 42H185l-8-5m8 5-8 5" c={gold}/>
  <Arrow d="M185 182V42l-5 8m5-8 5 8" c={green}/>
  <Arrow d="M175 42V52H185M185 141Q171 141 160 149"/>
  <Label x={133} y={24} c={gold}>3 m/s east</Label><Label x={230} y={107} c={green}>4 m/s</Label><Label x={230} y={125} c={green}>north</Label>
  <Label x={78} y={121} c={purple}>5 m/s</Label><Label x={165} y={133}>θ</Label><Label x={185} y={204}>Start</Label>
 </Panel>
 if(id==='24e')return <Panel h={206} title="Clearance is smallest above the two roof corners, each 2 m from the centre.">
  <rect x="108" y="55.4" width="104" height="106.6" fill={sea}/>
  <Arrow d="M30 162Q160 -98 290 162" c={purple}/><Arrow d="M20 162H300"/>
  <Line x={160} y={25} u={160} v={162} dash/><Label x={160} y={18}>5 m</Label>
  {[108,212].map(x=><Dot key={x} x={x} y={55.4} c={gold}/>)}
  <Label x={133} y={111}>4.1 m</Label>
  {[-5,-2,0,2,5].map(x=><Label key={x} x={160+26*x} y={182}>{x}</Label>)}
  <Label x={160} y={201}>Horizontal position (m)</Label>
 </Panel>
 if(id==='25e')return <Panel h={190} title="Successive products move from 1 + i to 2i, then −2 + 2i and finally −4 on the real axis.">
  <Arrow d="M22 127H293l-7-5m7 5-7 5M194 163V12l-5 7m5-7 5 7"/>
  <Label x={273} y={150}>Real</Label><Label x={213} y={20}>Im</Label>
  {[[1,1,'1 + i'],[0,2,'2i'],[-2,2,'−2 + 2i'],[-4,0,'−4']].map(([x,y,l])=><g key={l}><Dot x={194+x*37} y={127-37*y}/><Label x={194+x*37+(x===0?16:0)} y={115-y*37}>{l}</Label></g>)}
  <Label x={184} y={147}>0</Label>
 </Panel>
 if(id==='27e')return <Panel h={373} title="Both paths return to Read x. The stop code is checked before adding, so the total never includes −1.">
  <g stroke={ink} strokeWidth="1.5" fill="#fff">
   <rect x="58" y="7" width="143" height="28" rx="14"/>
   <path d="M85 56H186L174 84H73Z" fill={sea}/>
   <path d="M130 104L189 130 130 156 71 130Z" fill={pale}/>
   <path d="M218 116H313L303 144H208Z" fill={sea}/>
   <rect x="223" y="166" width="70" height="26" rx="13"/>
   <rect x="77" y="183" width="106" height="28"/>
   <path d="M130 231L189 257 130 283 71 257Z" fill={pale}/>
   <rect x="77" y="310" width="106" height="28"/>
  </g>
  <Arrow d="M130 35V56l-4-6m4 6 4-6M130 84V104l-4-6m4 6 4-6M189 130H212l-6-4m6 4-6 4M258 144V166l-4-6m4 6 4-6M130 156V183l-4-6m4 6 4-6M130 211V231l-4-6m4 6 4-6M130 283V310l-4-6m4 6 4-6"/>
  <Arrow d="M130 338V356H23V70H79l-6-4m6 4-6 4M71 257H23l6-4m-6 4 6 4" c={green}/>
  <Label x={130} y={26}>Start · S = C = 0</Label><Label x={130} y={75}>Read x</Label>
  <Label x={130} y={135}>x = −1?</Label><Label x={199} y={116}>Yes</Label><Label x={260} y={135}>Print S, C</Label>
  <Label x={258} y={184}>Stop</Label><Label x={151} y={174}>No</Label><Label x={130} y={202}>S ← S + x</Label>
  <Label x={130} y={262}>x ≥ 10?</Label><Label x={46} y={247}>No</Label><Label x={154} y={301}>Yes</Label>
  <Label x={130} y={329}>C ← C + 1</Label>
 </Panel>
 if(id==='11s6q1')return <Panel title="The runner turns at 2 seconds. Count the area on each side of the axis as positive distance.">
  <path d="M42 102V156L134 102Z" fill={pale}/><path d="M134 102H272V21Z" fill={sea}/>
  <path d="M42 12V169M30 102H294" stroke={ink} fill="none" strokeWidth="1.6"/>
  <Line x={42} y={156} u={272} v={21} c={purple} w={3}/><Line x={272} y={21} u={272} v={102} dash c={green}/>
  <Label x={20} y={160}>−2</Label><Label x={20} y={25}>3</Label><Label x={54} y={20} a="start">v (m/s)</Label>
  <Label x={68} y={120}>2 m</Label><Label x={229} y={88}>4.5 m</Label>
  <Label x={134} y={119}>2</Label><Label x={272} y={119}>5</Label><Label x={266} y={142}>Time (s)</Label>
 </Panel>
 if(id==='11s6q4')return <Panel title="Each vertical strip reaches from the parabola to the straight line.">
  <path d="M42 16V164H293" stroke={ink} fill="none" strokeWidth="2"/>
  <path d="M42 164L266 20Q154 164 42 164Z" fill={sea} stroke={green} strokeWidth="2"/>
  <Line x={154} y={92} u={154} v={128} c={purple} w={4}/>
  <Label x={110} y={84}>4x</Label><Label x={200} y={134}>x²</Label>
  <Label x={35} y={180}>0</Label><Label x={154} y={180}>2</Label><Label x={266} y={180}>4</Label><Label x={269} y={13}>(4, 16)</Label>
 </Panel>
 if(id==='21s6q0')return <Panel h={181} title="Follow the waterline from left to right. The strips have widths of 1 m, 2 m and 3 m.">
  <path d="M28 44L72 108L160 140L292 44Z" fill={sea} stroke={green} strokeWidth="2"/>
  {[0,1,3,6].map(x=><Label key={x} x={28+x*44} y={31}>{x} m</Label>)}
  <Line x={72} y={44} u={72} v={108} dash/><Line x={160} y={44} u={160} v={140} dash/>
  <Label x={92} y={82}>2 m</Label><Label x={182} y={94}>3 m</Label>
 </Panel>
 if(id==='24s6q4')return <Panel h={220} title="The perpendicular from the centre divides the chord into two equal halves.">
  <circle cx="160" cy="110" r="94" fill="#f6f4ff" stroke={purple} strokeWidth="2"/>
  <path d="M84.8 53.6H235.2L160 110V53.6Z" fill={sea} stroke={green} strokeWidth="2"/>
  <path d="M160 62h9v-8" fill="none" stroke={ink}/>
  <Dot x={160} y={110}/><Label x={160} y={130}>Centre</Label>
  <Label x={133} y={84}>6 m</Label><Label x={216} y={98}>10 m</Label>
  <Label x={124} y={45}>8 m</Label><Label x={195} y={45}>8 m</Label>
 </Panel>
 if(id==='09s6q0')return <Panel h={188} title="Place the students who play both games in the overlap first.">
  <rect x="12" y="10" width="296" height="168" rx="12" fill="none" stroke={ink}/>
  <circle cx="115" cy="91" r="61" fill={pale} stroke={purple}/>
  <circle cx="205" cy="91" r="61" fill={sea} fillOpacity=".7" stroke={green}/>
  <Label x={99} y={75}>Football</Label><Label x={219} y={75}>Chess</Label>
  <Label x={99} y={100}>30</Label><Label x={160} y={96}>12</Label><Label x={219} y={100}>15</Label>
  <Label x={255} y={166}>Neither 23</Label>
 </Panel>
 if(id==='10s6q1')return <Panel h={185} title="Only three sides need fencing. The wall supplies the fourth side.">
  <path d="M58 36V138H262V36" fill={sea} stroke={green} strokeWidth="4"/>
  <Line x={32} u={288} y={35} v={35} w={6}/>
  <Label x={160} y={20}>Wall</Label><Label x={32} y={91}>6 m</Label><Label x={288} y={91}>6 m</Label>
  <Label x={160} y={93}>72 m²</Label><Label x={160} y={160}>12 m</Label>
 </Panel>
 if(id==='08s6q3'||id==='05s6q4'){
  const force=id==='08s6q3',height=force?80:144
  return <Panel h={210} title={force?'The northward and eastward pulls are at right angles. The diagonal gives the resultant.':'Sine compares the vertical rise with the length along the roof.'}>
   <path d={'M50 171H242V'+(171-height)+'Z'} fill={pale} stroke={purple} strokeWidth="2"/>
   <path d="M232 171v-10h10" fill="none" stroke={green} strokeWidth="2"/>
   <Label x={146} y={192}>{force?'12 N east':'4 m'}</Label>
   <Label x={277} y={175-height/2}>{force?'5 N':'3 m'}</Label>
   <Label x={124} y={152-height/2}>{force?'13 N':'5 m'}</Label>
  </Panel>
 }
 if(id==='11a')return <Flow/>
 if(['03a','05a','05b','17b','20b','24a','25a'].includes(id))return <Triangle id={id}/>
 if(['11b','21a','21b'].includes(id))return <Field id={id}/>
 if(['07a','07b'].includes(id))return <Scatter negative={id==='07a'}/>
 if(id==='01a')return <Bars data={[8,16,32,64]} labels={['Start','Term 1','Term 2','Term 3']} title="Each bar is twice the previous number of members."/>
 if(id==='13a')return <Bars data={[2000,2500,3000,3500,4000,4500]} labels={[1,2,3,4,5,6]} title="Deposit in UGX for each week. There are five gaps between six bars."/>
 if(id==='13b')return <Bars data={[3,6,12,24]} labels={['Row 1','Row 2','Row 3','Row 4']} title="Count all four rows, including the first three."/>
 if(id==='27b')return <Bars data={[1,3,6,10]} labels={['n = 1','n = 2','n = 3','n = 4']} title="The height is the total after each pass. The loop stops before adding 5."/>
 if(id==='06a')return <Panel h={127} title="Each tick is one minute. The upper segment covers only two intervals.">
 {[0,1].map(i=><g key={i}><Label x={6} y={31+42*i} a="start">Bus {i+1}</Label><Line x={65} y={26+i*42} u={293} v={26+i*42} c="#d2cee5"/>
 <Line x={i?65:141} y={26+i*42} u={i?293:217} v={26+i*42} w={5} c={i?purple:green}/>
 {(i?[0,3,6]:[2,3,4]).map(t=><Dot key={t} x={65+t*38} y={26+i*42} c={ink}/>)}</g>)}
 {range(7).map(i=><g key={i}><Line x={65+i*38} y={89} u={65+i*38} v={95}/><Label x={65+i*38} y={113}>{i}</Label></g>)}</Panel>
 if(id==='09b')return <Panel h={91} title="H means heads and T means tails. Only TT has no head.">{['HH','HT','TH','TT'].map((o,i)=><g key={o}><rect x={9+77*i} y={14} width="69" height="60" rx="9" fill={i===3?'#ffe0c0':sea}/><Label x={44+i*77} y={49}>{o}</Label></g>)}</Panel>
 if(id==='09a')return <Panel h={114} title="After drawing one green counter there are four counters left.">{[0,1].map(i=><g key={i}><Label x={8} y={35+50*i} a="start">{i?'After green':'Start'}</Label>{range(5-i).map(j=><g key={j}><circle cx={120+42*j} cy={30+i*50} r="16" fill={j<3-i?green:'#2860b8'}/><Label x={120+42*j} y={35+i*50} c="white">{j<3-i?'G':'B'}</Label></g>)}</g>)}</Panel>
 if(id==='10b')return <Panel title="The curve rises to 36 and falls again. The tangent at the top is horizontal.">
 <Line x={34} y={20} u={34} v={158}/><Line x={34} y={158} u={300} v={158}/>
 <path d="M34 158 Q160 -70 286 158" stroke={purple} strokeWidth="3" fill="none"/>
 <Line x={160} y={44} u={160} v={158} dash c={green}/><Line x={108} y={44} u={212} v={44} c={green}/><Dot x={160} y={44}/>
 <Label x={160} y={30}>(6, 36)</Label>{[0,6,12].map(v=><Label key={v} x={34+21*v} y={177}>{v}</Label>)}</Panel>
 if(id==='15b')return <Panel h={119} title="Four equal spans of five minutes. The second span is the one requested.">
 {range(4).map(i=><rect key={i} x={26+i*67} y="20" width="67" height="56" fill={i===1?green:pale} stroke="white" strokeWidth="2"/>)}
 {range(5).map(i=><Label key={i} x={26+i*67} y={99}>{5*i}</Label>)}</Panel>
 if(id==='24b')return <Panel title="The two sloping distances are equal for every kiosk position on the green line.">
 <Line x={36} y={135} u={284} v={135}/><Line x={160} y={17} u={160} v={172} c={green} w={3}/>
 <path d="M36 135L160 49L284 135" fill="none" stroke={purple} strokeWidth="2.5"/>
 <Label x={35} y={158}>(0, 0)</Label><Label x={284} y={158}>(8, 0)</Label><Label x={192} y={23}>x = 4</Label><Dot x={160} y={49}/><Label x={190} y={47}>Kiosk</Label></Panel>
 if(id==='27a')return <Panel h={156} title="Follow the branch matching the answer to the question.">
 <path d="M24 77H296M24 77V112M296 77V112" fill="none" stroke={green} strokeWidth="2"/>
 <path d="M160 17L233 77L160 137L87 77Z" stroke={purple} strokeWidth="2" fill={pale}/>
 <Label x={160} y={81}>Age &lt; 12?</Label><Label x={26} y={132}>Yes</Label><Label x={294} y={132}>No</Label></Panel>
 const rows=comparisons[id]
 if(!rows)return null
 return <div className="compare-grid"><table><thead><tr>{rows[0].map((v,i)=><th scope="col" key={i}>{v}</th>)}</tr></thead><tbody>{rows.slice(1).map((row,j)=><tr key={j}>{row.map((v,i)=><td key={i}><Maths>{v}</Maths></td>)}</tr>)}</tbody></table></div>
}
