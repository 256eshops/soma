import {Maths} from './Maths'

function Grid({rows}){
 return <div className="compare-grid"><table><thead><tr>{rows[0].map((text,i)=><th key={i} scope="col">{text}</th>)}</tr></thead>
 <tbody>{rows.slice(1).map((row,j)=><tr key={j}>{row.map((text,k)=><td key={k}><Maths>{text}</Maths></td>)}</tr>)}</tbody></table></div>
}
export default function PracticeVisual({kind,n}){
 const range=k=>Array.from({length:k},(_,i)=>i)
 if(['03d','20d','01e','05c','05d','05e'].includes(kind)){
  const [angle,base,side,diag,caption]={
   '03d':[53.13,3*n+' km',4*n+' km',5*n+' km','North and east meet at a right angle. The diagonal is the shortest route.'],
   '20d':[53.13,3*n+' km/h',4*n+' km/h',5*n+' km/h','The diagonal combines the two perpendicular velocity components.'],
   '01e':[45,(n+2)+'√2 m',(n+2)+'√2 m',2*(n+2)+' m','A diagonal divides the square into two right triangles.'],
   '05c':[60,6*n+' m','Height',12*n+' m','The ground distance lies beside the angle.'],
   '05d':[60,5*n+' m',5*n+' m',5*n+' m','The path ends are joined by the right-hand edge.'],
   '05e':[30,8*n+' m','2.5 m','5 m','Drop a perpendicular to find the height. Sketch is not to scale.']
  }[kind]
  const a=angle*Math.PI/180
  const len=kind==='05e'?110:kind==='05d'?150:165
  const x=48+len*Math.cos(a),y=171-len*Math.sin(a)
  const end=kind==='05d'?198:kind==='05e'?224:x
  return <figure className="sketch"><svg viewBox="0 0 320 208" role="img" aria-label={caption}>
   {kind==='01e'&&<path d={'M48 171 V'+y+' H'+x} fill="#f7f5ff" stroke="#b7a6ff" strokeWidth="2"/>}
   <path d={'M48 171H'+end+'L'+x+' '+y+'Z'} fill="#e5dfff" stroke="#6545d9" strokeWidth="2.3"/>
   {kind!=='05d'&&<path d={'M'+x+' '+y+'V171h-9v-9h9'} fill="none" stroke="#007b62" strokeWidth="1.5"/>}
   <g fontSize="14" fontWeight="700" textAnchor="middle" fill="#322869">
    <text x={(48+end)/2} y={194}>{base}</text>
    <text x={kind==='05d'?181:x+6} y={(171+y)/2} textAnchor="start">{side}</text>
    <g transform={'translate('+(48+x)/2+' '+(171+y)/2+') rotate(-'+angle+')'}><text y="-9">{diag}</text></g>
    {kind.startsWith('05')&&kind!=='05e'&&<text x={78} y={164}>60°</text>}
   </g>
  </svg><figcaption>{caption}</figcaption></figure>
 }
 const tables={
 '01c':[['Season','Seedlings'],...range(n+3).map(j=>[j,8*n*2**j])],
 '01d':[['Month','Demand (kWh)','Solar (kWh)'],...['Jan','Feb','Mar','Apr'].map((m,j)=>[m,(250*n*1.12**j).toFixed(3),320*n])],
 '02c':[['Books','Pens','Cost (UGX)'],[2,1,2000*n+1000],[1,1,1000*n+1000]],
 '02d':[['Packs','Chairs','Target'],...[2*n,2*n+1].map(p=>[p,6*n+2+6*p,18*n+5])],
 '02e':[['Crates','Profit sign'],...range(5).map(j=>[n+j+1,j*(4-j)>0?'Positive':'Zero'])],
 '03c':[['Point','x','y'],['Start',2*n,3],['Halfway',4*n,6],['End',6*n,9]],
 '03e':[['x','Path 1','Path 2'],...[n,n+1,n+2].map(x=>[x,2*x+n,5*n+4-2*x])],
 '06c':[['Stall','Sales'],...[2,4,5,9].map((v,i)=>[i+1,n*v])],
 '06d':[['Books','Readers','Total'],[n,3,3*n],[n+5,2,2*(n+5)]],
 '06e':[['Time','Deviation','Square'],...[-4,0,4].map(d=>[14+n+d,d,d*d])],
 '07c':[['Input (kg)','Estimate (kg)'],...[3,4,5].map(x=>[x,3*n*x+10])],
 '07e':[['x','y'],...[1,2,3].map(x=>[x,n*(4-x)])],
 '08c':[['Pull','Signed force (N)'],['East',12*n+8],['West',-8*n],['Balancing',-4*n-8]],
 '08d':[['Load','Reaction (N)','Pull (N)'],['Before',40*(n+1),8*(n+1)],['After',50*(n+1),10*(n+1)]],
 '09c':[['Colour','Count'],['Red',n+1],['Blue',8-n],['Gold',1]],
 '09d':[['Art group','Learners'],['Also study music',n+2],['Do not study music',10-n]],
 '10d':[['Side (m)','Area (m²)'],...[n+2,n+3,n+4].map(x=>[x,x*x])],
 '11c':[['Minute','New water (L)','Total (L)'],...[0,1,2].map(t=>[t,t**3,10*n+t**3])],
 '11d':[['Second','Speed (m/s)'],...[1,2,3].map(t=>[t,(n+1)*t+2])],
 '11e':[['Week','Height (cm)'],...[0,1,2].map(t=>[t,n*t*t+5])],
 '12c':[['Gold','Silver','Result'],['A','B','First order'],['B','A','Different order']],
 '12d':[['First','Second','Pair'],['A','B','Excluded'],['B','A','Same pair'],['A','C','Allowed']],
 '13c':[['Row','Seats'],...range(5).map(j=>[j+1,10+n+2*j])],
 '13d':[['Payment','Amount (UGX)'],...range(4).map(j=>[j+1,8000*n/2**j])],
 '14c':[['Boxes','Probability'],[0,0.2],[1,n/10],[2,(8-n)/10]],
 '14d':[['Payout','Net gain (UGX)'],[0,200-1000*n],[2000*n,200+1000*n]],
 '14e':[['Score','Deviation','Square'],[n,-2,4],[n+4,2,4]],
 '15c':[['Outcome','Expected count'],['Sprout',8*n],['Fail',2*n]],
 '16d':[['Side (cm)','Area (cm²)'],...[10*n-.5,10*n,10*n+.5].map(x=>[x,x*x])],
 '17c':[['Axis','First','Second','Total'],['x',n,4,n+4],['y',3,-1,2],['z',2,1,3]],
 '17d':[['Axis','Product'],['x',3*n],['y',2],['z',-2]],
 '17e':[['Axis','Work (J)'],['x',3*n],['y',8],['z',0]],
 '20c':[['Time (s)','Vertical velocity (m/s)'],...[0,n+1,2*n+2].map(t=>[t,10*(n+1-t)])],
 '21c':[['Minute','L/min','Weight'],[0,2*n,1],[2,4*n,2],[4,8*n,1]],
 '21e':[['x','Height','Weight'],[0,0,1],[1,n,2],[2,4*n,1]],
 '22c':[['Sample size','Standard error (g)'],...[1,4,(n+4)**2].map(k=>[k,(n+4)*n/Math.sqrt(k)])],
 '23e':[['Step','Estimate'],[0,0],[1,2*n],[2,3*n]],
 '25c':[['Component','First','Second','Total'],['Real',n,4,n+4],['Imaginary',3,-5,-2]],
 '26c':[['Time (min)','Volume (L)'],...range(4).map(t=>[t,n*t*t+7])],
 '27c':[['Instruction','x'],['Start',n+2],['Double',2*(n+2)],['Add three',2*(n+2)+3]],
 '27d':[['Age','Under 12?','Fee (UGX)'],[11,'Yes',2000*n],[12,'No',3000*n]],
 '27e':[['k','Continue?'],...range(n+2).map(j=>[3*j,j<=n?'Yes':'No'])]
 }
 return tables[kind]?.length?<Grid rows={tables[kind]}/>:null
}
