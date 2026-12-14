import bookFree from './book-free.json' with {type:'json'}
import applications from './applications.json' with { type: 'json' }
import extra from './extra.json' with { type: 'json' }
// Keep the original pair first so that existing lesson links keep working.
export const bank = {
  "T01": [
    [
      "A savings club starts with 8 members and doubles each term. How many members are there after three doublings?",
      "64",
      "24",
      "32",
      "Double 8 three times. You get 16, then 32, then 64. In powers, 8 × 2³ = 64."
    ],
    [
      "A square garden has an area of 72 m². What is its exact side length?",
      "$6\\sqrt{2}$ m",
      "36 m",
      "$8\\sqrt{2}$ m",
      "The side is $\\sqrt{72}=\\sqrt{36\\times2}=6\\sqrt2$ metres."
    ]
  ],
  "T02": [
    [
      "A taxi charges UGX 4,000 plus UGX 2,000 per kilometre. You have UGX 18,000. What is the longest trip you can afford?",
      "7 km",
      "9 km",
      "11 km",
      "The fixed charge leaves UGX 14,000. Divide by 2,000 to get 7 km."
    ],
    [
      "A garden is 3 m longer than it is wide. Its area is 40 m². How wide is it?",
      "5 m",
      "8 m",
      "4 m",
      "If the width is x, then x(x + 3) = 40. The factors 5 and 8 differ by 3. The width is the shorter side, 5 m."
    ]
  ],
  "T03": [
    [
      "A straight path joins $A(1,2)$ and $B(5,10)$. What is its gradient?",
      "2",
      "$\\frac12$",
      "8",
      "Divide the vertical change by the horizontal change. (10 − 2) ÷ (5 − 1) = 8 ÷ 4 = 2."
    ],
    [
      "A fence follows the line $y=3x+1$. A second fence runs parallel to it through $(0,5)$. Which line describes the second fence?",
      "$y=3x+5$",
      "$y=5x+1$",
      "$y=-\\frac{x}{3}+5$",
      "Parallel lines share the same gradient. Here $m=3$ and $c=5$."
    ]
  ],
  "T04": [
    [
      "You want to simplify $\\frac1{x(x+2)}$. Which pair of fractions adds up to it?",
      "$\\frac1{2x}-\\frac1{2(x+2)}$",
      "$\\frac1x-\\frac1{x+2}$",
      "$\\frac1x+\\frac1{x+2}$",
      "Use the common denominator $2x(x+2)$. The numerator becomes $(x+2)-x=2$, so the 2 cancels."
    ],
    [
      "A formula has denominator $(x-1)^2$. Which terms should you allow for this repeated factor?",
      "$\\frac A{x-1}+\\frac B{(x-1)^2}$",
      "$\\frac A{x-1}\\text{ only}$",
      "$\\frac Ax+\\frac B{x-1}$",
      "Include a fraction for each power of the repeated factor, from 1 to 2."
    ]
  ],
  "T05": [
    [
      "A 10 m ladder makes a 30° angle with level ground. How high up the wall does it reach?",
      "5 m",
      "$5\\sqrt{3}$ m",
      "10 m",
      "The vertical height is $10\\sin 30^\\circ=5$ metres."
    ],
    [
      "A vertical pole casts a 6 m shadow on level ground. The angle of elevation of the sun is 45°. How tall is the pole?",
      "6 m",
      "3 m",
      "$6\\sqrt{2}$ m",
      "The height divided by the shadow length is tan 45° = 1. The height and shadow have equal lengths."
    ]
  ],
  "T06": [
    [
      "Two buses arrive late by 2, 3, 4 minutes and 0, 3, 6 minutes respectively. Which bus has the smaller range?",
      "The first bus",
      "The second bus",
      "Both have the same range",
      "Both average 3 minutes late. The first spans 4 − 2 = 2 minutes, while the second spans 6 − 0 = 6 minutes."
    ],
    [
      "A trader records five sales of 5, 7, 8, 9 and 11 bags. The largest sale is corrected to 41. Which measure stays the same?",
      "Median",
      "Mean",
      "Range",
      "The middle value is still 8. The total and the largest value both change, affecting the mean and range."
    ]
  ],
  "T07": [
    [
      "As the price of a snack rises, a scatter diagram shows that the number bought tends to fall. What type of correlation is this?",
      "Negative",
      "Positive",
      "No correlation",
      "One variable tends to decrease as the other increases. The points slope downwards from left to right."
    ],
    [
      "Study time and marks have a correlation coefficient of 0.92. Which claim is supported?",
      "There is a strong positive linear association",
      "Extra study guarantees higher marks",
      "92% of learners passed",
      "A value close to +1 describes a strong upward linear pattern. It gives neither a pass rate nor proof of cause."
    ]
  ],
  "T08": [
    [
      "A porter pushes a 10 kg box with 50 N. Friction opposes the motion with 20 N. Find its acceleration.",
      "3 m/s²",
      "5 m/s²",
      "7 m/s²",
      "The net force is $50-20=30$ N. Divide by 10 kg to get $3\\,\\mathrm{m/s^2}$."
    ],
    [
      "A crate moves at constant velocity while being pulled horizontally with 24 N. Friction is the only other horizontal force. How large is it?",
      "24 N",
      "0 N",
      "48 N",
      "Constant velocity means zero acceleration. The horizontal forces balance, so friction opposes the pull with 24 N."
    ]
  ],
  "T09": [
    [
      "A bag has 3 green and 2 blue counters. Pick two without replacement. What is the probability that both are green?",
      "$\\frac{3}{10}$",
      "$\\frac{9}{25}$",
      "$\\frac{3}{5}$",
      "After the first green draw, two of the remaining four are green. The probability is $\\frac35\\times\\frac24=\\frac3{10}$."
    ],
    [
      "A fair coin is tossed twice. What is the chance of at least one head?",
      "$\\frac{3}{4}$",
      "$\\frac{1}{2}$",
      "$\\frac{1}{4}$",
      "Only two tails fail. Their probability is $\\frac14$, leaving $\\frac34$ for at least one head."
    ]
  ],
  "T10": [
    [
      "A cyclist’s position is $s=t^2+3t$ metres after t seconds. Find the speed when $t=4$.",
      "11 m/s",
      "28 m/s",
      "7 m/s",
      "The velocity is $2t+3$. At $t=4$ the cyclist travels at 11 m/s."
    ],
    [
      "The area of a pen is $A=12x-x^2$. Which value of x maximises the area?",
      "6",
      "12",
      "3",
      "The gradient $12-2x$ changes from positive to negative at $x=6$."
    ]
  ],
  "T11": [
    [
      "Water enters a tank at $2t$ litres per minute from $t=0$ to $t=3$ minutes. How much enters?",
      "9 litres",
      "6 litres",
      "18 litres",
      "The integral of $2t$ is $t^2+C$. From 0 to 3 minutes, the volume added is $3^2-0^2=9$ litres."
    ],
    [
      "What is the area under $y=x+1$ between $x=0$ and $x=2$?",
      "4 square units",
      "3 square units",
      "6 square units",
      "The area is a rectangle of area 2 plus a triangle of area 2. That gives 4 square units."
    ]
  ],
  "T12": [
    [
      "Six learners volunteer. Choose two representatives with identical duties. How many different pairs are possible?",
      "15",
      "30",
      "12",
      "There are 6 × 5 ordered choices. Each pair is counted twice, so divide by 2."
    ],
    [
      "The same six learners now need a chairperson and a secretary. No one can take both roles. How many appointments are possible?",
      "30",
      "15",
      "36",
      "The roles differ. Choose one of 6 for chairperson, then one of the remaining 5 for secretary."
    ]
  ],
  "T13": [
    [
      "A learner saves UGX 2,000 in week one and increases the weekly deposit by UGX 500 each week. What is the sixth deposit?",
      "UGX 4,500",
      "UGX 5,000",
      "UGX 3,000",
      "There are five increases between week one and week six. Add 5 × 500 to 2,000."
    ],
    [
      "The first three rows of a seating plan have 3, 6 and 12 seats. Each row doubles. How many seats are in the first four rows altogether?",
      "45",
      "24",
      "48",
      "The fourth row has 24 seats. Add all four rows to get 3 + 6 + 12 + 24 = 45."
    ]
  ],
  "T14": [
    [
      "Which measurement is a discrete random variable?",
      "Number of customers in an hour",
      "Exact waiting time",
      "Exact height of a seedling",
      "A count can only take whole numbers. Time and height can take values between them."
    ],
    [
      "A shop sells either 1 or 3 radios in a day, with probabilities 0.75 and 0.25. What is the expected number sold?",
      "1.5",
      "2",
      "1.75",
      "The weighted average is 1 × 0.75 + 3 × 0.25 = 1.5 radios per day over many days."
    ]
  ],
  "T15": [
    [
      "Each of three independent bulbs has a 0.1 probability of failing. What is the probability that none fails?",
      "0.729",
      "0.001",
      "0.9",
      "Each bulb works with probability 0.9. Independence gives $0.9^3=0.729$."
    ],
    [
      "A taxi waiting time is uniformly distributed from 0 to 20 minutes. What is the chance of waiting between 5 and 10 minutes?",
      "$\\frac{1}{4}$",
      "$\\frac{1}{2}$",
      "$\\frac{3}{4}$",
      "The interval is 5 minutes long out of a total span of 20 minutes. The probability is 5/20."
    ]
  ],
  "T16": [
    [
      "A board measures 25 cm to the nearest centimetre. What is its lower bound?",
      "24.5 cm",
      "24 cm",
      "25 cm",
      "The rounding unit is 1 cm. Subtract half a unit from 25 to get 24.5."
    ],
    [
      "Two ropes measure 6 m and 8 m, each to the nearest metre. What is the upper bound of the combined length?",
      "15 m",
      "14.5 m",
      "16 m",
      "The upper bounds are 6.5 and 8.5 m. Add them to get the upper bound of 15 m."
    ]
  ],
  "T17": [
    [
      "A drone moves from (1, 2, 3) to (4, 6, 3) metres. Which vector describes its displacement?",
      "$(3, 4, 0)$",
      "$(5, 8, 6)$",
      "$(-3, -4, 0)$",
      "Subtract the starting coordinates from the end coordinates. The drone did not change height."
    ],
    [
      "The far end of a straight cable is 3 m east, 4 m north and 12 m above its starting point. How long is the cable?",
      "13 m",
      "19 m",
      "17 m",
      "The horizontal distance is 5 m. Using the height gives $\\sqrt{5^2+12^2}=13$ m."
    ]
  ],
  "T18": [
    [
      "A signal is modelled by $y=\\sin(3t)$, with angles in radians. What is its rate of change at $t=0$?",
      "3",
      "1",
      "0",
      "The rate is $3\\cos(3t)$. At zero this gives $3\\cos 0=3$."
    ],
    [
      "An amount grows as $40e^{0.1t}$. What is its initial rate of growth?",
      "4",
      "40",
      "0.1",
      "The rate is $4e^{0.1t}$. At the start $e^0=1$, so the rate is 4."
    ]
  ],
  "T19": [
    [
      "To integrate $2x\\cos(x^2)$, which substitution turns $2x\\,dx$ into $du$?",
      "$u=x^2$",
      "$u=2x$",
      "$u=\\cos x$",
      "Choosing $u=x^2$ gives $du=2x\\,dx$. That leaves only $\\cos u$ to integrate."
    ],
    [
      "Evaluate $\\displaystyle\\int_1^e\\frac{1}{x}\\,dx$.",
      "$1$",
      "$e - 1$",
      "$0$",
      "The natural logarithm gives $\\ln e-\\ln 1=1-0=1$."
    ]
  ],
  "T20": [
    [
      "Two buses leave the same stop together and travel east at 70 and 55 km/h. How fast does the first pull away from the second?",
      "15 km/h",
      "125 km/h",
      "55 km/h",
      "Take east as positive. Relative velocity is 70 − 55 = 15 km/h east."
    ],
    [
      "A football leaves the ground at 20 m/s at 30° above the horizontal. What is the initial vertical speed?",
      "10 m/s",
      "$10\\sqrt{3}$ m/s",
      "20 m/s",
      "The vertical side is opposite the angle. It measures $20\\sin30^\\circ=10$ m/s."
    ]
  ],
  "T21": [
    [
      "A field has widths of 4 m and 8 m measured 5 m apart. Estimate the area of this strip by the trapezium rule.",
      "30 m²",
      "60 m²",
      "20 m²",
      "The mean width is 6 m. Multiplying by the 5 m spacing gives $30\\,\\mathrm{m^2}$."
    ],
    [
      "A second field has widths 2, 6 and 4 m at intervals of 3 m. Estimate its area.",
      "27 m²",
      "18 m²",
      "36 m²",
      "The two strips cover $12\\,\\mathrm{m^2}$ and $15\\,\\mathrm{m^2}$. Together they cover $27\\,\\mathrm{m^2}$."
    ]
  ],
  "T22": [
    [
      "Bag weights have a population standard deviation of 12 g. What is the standard error of the mean for 36 independent bags?",
      "2 g",
      "6 g",
      "$\\frac{1}{3}$ g",
      "Divide 12 g by the square root of 36. That is 12 ÷ 6 = 2 g."
    ],
    [
      "An independent sample grows from 25 to 100 observations. The population variance stays fixed. What happens to the standard error of the mean?",
      "It halves",
      "It doubles",
      "It falls to one quarter",
      "Standard error is inversely proportional to the square root of sample size. The square root changes from 5 to 10."
    ]
  ],
  "T23": [
    [
      "For a continuous function, $f(2)=-3$ and $f(3)=5$. What is guaranteed?",
      "At least one root between 2 and 3",
      "A root exactly at 2.5",
      "Exactly one root in the interval",
      "A continuous graph going from below to above the axis must cross it. It may cross more than once."
    ],
    [
      "Use one Newton–Raphson step for $f(x)=x^2-5$, starting at $x=2$. What is the next estimate?",
      "2.25",
      "1.75",
      "2.5",
      "The tangent meets the axis at $2-\\frac{-1}{4}=2.25$."
    ]
  ],
  "T24": [
    [
      "A sprinkler is centred at (2, 3) and reaches 5 m. Which point is exactly on the edge of its reach?",
      "$(5, 7)$",
      "$(2, 7)$",
      "$(7, 8)$",
      "The offsets form a right triangle with $3^2+4^2=5^2$. Its diagonal is 5 m."
    ],
    [
      "A kiosk must be equally far from shops at (0, 0) and (8, 0). Which line contains every possible position?",
      "$x = 4$",
      "$y = 4$",
      "$x = 8$",
      "The joining segment is horizontal with midpoint (4, 0). Its perpendicular bisector is the vertical line x = 4."
    ]
  ],
  "T25": [
    [
      "A point is represented by $3+4i$. How far is it from the origin on an Argand diagram?",
      "5",
      "7",
      "25",
      "The distance is $\\sqrt{3^2+4^2}=5$."
    ],
    [
      "Rotate the point $2+3i$ anticlockwise through 90° about the origin. Which number represents the result?",
      "$-3+2i$",
      "$3-2i$",
      "$2-3i$",
      "Multiply by $i$ for a quarter turn and use $i^2=-1$. This gives $-3+2i$."
    ]
  ],
  "T26": [
    [
      "Water leaves a tank at a rate proportional to the amount V remaining. If k is positive, which equation fits?",
      "$\\frac{dV}{dt}=-kV$",
      "$\\frac{dV}{dt}=kV$",
      "$\\frac{dV}{dt}=-k$",
      "The volume falls, so the rate is negative. Proportionality to $V$ gives $-kV$."
    ],
    [
      "A tank starts with 10 L and fills at $\\frac{dV}{dt}=3$ L per minute. How much does it contain after 4 minutes?",
      "22 L",
      "12 L",
      "40 L",
      "The initial amount is 10 L. Add 3 × 4 = 12 L."
    ]
  ],
  "T27": [
    [
      "A fare calculator checks whether a passenger is under 12. Which flow chart shape normally represents that decision?",
      "Diamond",
      "Rectangle",
      "Oval",
      "A decision has branches such as yes and no. The diamond marks the point where the path splits."
    ],
    [
      "Set $n=1$ and $\\mathrm{total}=0$. While $n\\le4$, add n to total, then increase n by 1. What total is printed at the end?",
      "10",
      "6",
      "15",
      "The running totals are 1, 3, 6 and 10. When n reaches 5, the loop stops."
    ]
  ]
}
export const FREE_COUNT=5
export const SET_COUNT=5
export const CHALLENGE=6
export function nextPractice(series){
 if(!series)return CHALLENGE
 if(series===CHALLENGE)return 1
 return series<SET_COUNT?series+1:null
}
const decorated=(num,unit)=>unit==='UGX'?'UGX '+Number(num).toLocaleString('en-UG'):num+(['','°','%'].includes(unit)?'':' ')+unit

// Keep review order stable without signalling the answer through the question number.
function optionsFor(code,answer,b,c){
 let hash=2166136261
 for(const ch of code+answer)hash=Math.imul(hash^ch.charCodeAt(0),16777619)
 const options=[b,c]
 options.splice((hash>>>0)%3,0,answer)
 return options
}

export function legacyQuizFor(id,memberRows=null,set=0){
 const rows=memberRows||[...bank[id],...extra[id]]
 return rows.map(([question,raw,x,y,unit,read,method,setup,calc,math,conclusion],i)=>{
  const code=id.slice(1)+(memberRows?'s'+set+'q'+i:'abcde'[i])
  if(!memberRows&&i===FREE_COUNT-1){
   const item=applications[id]
   return {...item,code,options:optionsFor(code,item.answer,...item.distractors)}
  }
  const [answer,b,c]=[raw,x,y].map(v=>read?decorated(v,unit):v)
  const options=optionsFor(code,answer,b,c)
  const base={question,answer,options,code,distractors:[b,c]}
  if(!read)return {...base,why:unit}
  const parts=math.split(';')
  // The result stays separate because many setups are inequalities or intermediate values.
  const solution={read,method,setup:setup.split(';'),calc,math:[...parts,'\\boxed{'+raw+(unit==='%'?'\\%':unit==='°'?'^\\circ':'')+'}'],conclusion,
   missteps:[x,y].map(w=>{const gap=Math.abs(Number(w)-Number(raw))
    const difference=Number(gap.toFixed(5))
    return (difference>0?'Your answer is '+difference+(unit==='%'?' percentage points':'')+(Number(w)>Number(raw)?' above':' below')+' the result. ':'')+calc
   })}
  return {...base,visual:set===CHALLENGE?null:{kind:id.slice(1)+'cde'[memberRows?i:i-2],n:set+1},why:method+' '+conclusion,solution}
 })
}

export function quizFor(id,memberRows=null,set=0){
 const rows=memberRows||bookFree[id]
 if(!Array.isArray(rows)||!rows.length)throw Error('Question set unavailable')
 if(rows.some(item=>!item.sourceId||typeof item.answer!=='string'||item.distractors?.length!==2||new Set([item.answer,...item.distractors]).size!==3))throw Error('Invalid question set')
 return rows.map((item,i)=>{
  const code=id.slice(1)+(memberRows?'s'+set+'q'+i:'abcde'[i])
  return {...item,code,options:optionsFor(code,item.answer,...item.distractors)}
 })
}
