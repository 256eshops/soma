export function readValue(raw){
 const s=String(raw).trim().replaceAll('−','-')
 if(s.length>64||!/^[+-]?(?:(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d*)?|\.\d+)(?:\s*\/\s*\d+)?$/.test(s))return null
 const [num,den='1']=s.replaceAll(',','').split('/')
 const value=Number(num)/Number(den)
 return Number.isFinite(value)?value:null
}
// Compare fractions exactly so decimal ties aren't rounded down by binary floats.
function fraction(raw){
 const [top,bottom='1']=String(raw).trim().replaceAll('−','-').replaceAll(',','').split('/')
 const [whole,decimal='']=top.trim().split('.')
 return [BigInt(whole+decimal),BigInt(bottom)*10n**BigInt(decimal.length)]
}
export function matches(input,key,q){
 if(readValue(input)===null||readValue(key)===null)return false
 const [a,b]=fraction(input),[c,d]=fraction(key)
 const precision=q.match(/\b(one|two|three|four|five) decimal/i)
 if(!precision)return a*d===b*c
 const scale=10n**BigInt({one:1,two:2,three:3,four:4,five:5}[precision[1].toLowerCase()])
 const magnitude=((a<0n?-a:a)*scale*2n+b)/(2n*b)
 return (a<0n?-magnitude:magnitude)*d===c*scale
}

const prompts=[
 'Write the starting value and the factor or power that changes it.',
 'Define the unknown and check whether the answer must be a whole number or lie in a restricted interval.',
 'Label the coordinates on a sketch. Keep the order of the two points consistent when subtracting.',
 'Factor the denominator first. Check which values of the variable would make it zero.',
 'Sketch the sides or angles. Check whether the angle is in degrees or radians.',
 'List each value with its frequency. Decide whether you need a measure of centre or spread.',
 'Identify the predictor and the response. A slope measures change in the response per unit change of the predictor.',
 'Draw the forces on the object. Choose a positive direction before resolving them.',
 'Name the event and the group you are selecting from. Check whether the first selection affects the second.',
 'Identify the changing quantity and the variable it depends on. A rate and a total have different units.',
 'Identify what is accumulating. Check the starting value and where the interval ends.',
 'Decide whether swapping two people or objects gives a new outcome.',
 'Write the first few terms. Check whether you need one term or a running total.',
 'List the possible values and their probabilities, or mark the interval on the density curve.',
 'Identify the random variable, its distribution and any boundary included in the question.',
 'Check the rounding unit and which end of the possible interval matters.',
 'Keep the three coordinates in the same order throughout. Distinguish a vector from its length.',
 'Identify the outer operation and any inner function before differentiating.',
 'Check the limits and look for a factor that is the derivative of another part of the integrand.',
 'Choose axes and a reference frame. Label each component with its direction.',
 'Count gaps between consecutive readings. Each gap contributes one strip.',
 'Identify the sample size and distinguish the spread of measurements from that of sample means.',
 'Write the starting values and identify the update required before rounding.',
 'Sketch the curve using the given coordinates. Label the distances or gradients you need.',
 'Separate real and imaginary parts. Check whether the question asks for a component, distance or angle.',
 'Identify the dependent variable and its initial condition. Check the sign of its rate of change.',
 'Trace the instructions in order. Record each change, including what happens at the stopping value.'
]
function hint(input,key,unit,calc){
 const a=readValue(input),b=Number(key)
 if(a*b<0)return 'Check your sign. '+calc
 if(unit==='%'&&b&&Math.abs(100*a-b)<1e-7)return 'You entered a proportion. Multiply by 100 to give the requested percentage.'
 if(unit==='UGX'&&b&&1000*a===b)return 'Convert thousands of shillings to shillings before entering the value.'
 if(a!==b&&Math.abs(a-b)<.01)return 'Keep extra digits until the last line and check the requested precision. '+calc
 return 'Your value is '+(a>b?'too high. ':'too low. ')+calc
}
export function writtenQuiz(id,rows,set,answers){
 return rows.map(([question,key,unit,method,setup,calc,math,conclusion],i)=>{
  const input=answers[i],fmt=x=>unit==='UGX'? 'UGX '+(x===key?Number(x).toLocaleString('en-UG'):x):x+(unit==='%'?'%':unit?' '+unit:'')
  const answer=fmt(key),correct=input!==undefined&&matches(input,key,question)
  return {code:id+'w'+set+'q'+i,question,unit,answer,correct,entered:input,written:true,picked:input===undefined?undefined:correct?answer:fmt(input),
    why:method+' '+conclusion,distractors:[fmt(input)],solution:{
     read:prompts[Number(id.slice(1))-1]+(unit?' Give your answer in '+unit+'.':''),
     method,setup:setup.split(';'),calc,math:[...math.split(';'),'\\boxed{'+key+(unit==='%'?'\\%':'')+'}'],conclusion,
     missteps:[hint(input,key,unit,calc)]
    }}
 })
}
