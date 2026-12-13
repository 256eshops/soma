import {readValue} from './written.mjs'

// Each lesson has a prerequisite check, a target calculation and a common slip for each.
function step(prompt,key,hint,working,slip,feedback){
 return {prompt,key,hint,working,slip,feedback}
}
export function problem(id,n){
 if(!Number.isInteger(n)||n<2||n>13)throw Error('Unknown practice round')
 const a=n+2,b=n+1,s=step
 const task=(story,first,last)=>({story,first,last})
 switch(id){
 case 'T01':return task('A club starts with '+a+' members and doubles in size each term. It grows for three terms.',
 s('How many members are there after the first term?',2*a,'One doubling means two copies of the starting group.',a+' × 2 = '+2*a,a+2,'Adding two only adds two members. Double the whole group.'),
 s('How many members are there after all three terms?',8*a,'After the first term, double twice more.',a+' → '+2*a+' → '+4*a+' → '+8*a,3*a,'That is three groups of the starting size. Each term doubles the new total.'))
 case 'T02':return task('A taxi charges UGX 3,000 to start and UGX 2,000 per kilometre. You have UGX '+((2*a+3)*1000).toLocaleString('en-UG')+'.',
 s('After the starting fee, how many shillings remain?',2000*a,'Take the fixed fee out of your budget first.',(2*a+3)*1000+' − 3000 = '+2000*a,(2*a+3)*1000,'That is the full budget. The starting fee comes out first.'),
 s('How many kilometres can you afford?',a,'How many groups of 2,000 fit in the balance?',2000*a+' ÷ 2000 = '+a+' km',a+1.5,'This would spend the entire budget on distance. Allow for the fixed fee.'))
 case 'T03':return task('A straight path joins (1, 2) and (4, '+(3*n+2)+').',
 s('How far does the path rise?',3*n,'Compare the second coordinates.',(3*n+2)+' − 2 = '+3*n,3*n+2,'That is the final height. Subtract the starting height.'),
 s('What is its gradient?',n,'Divide the rise by the horizontal change.',3*n+' ÷ (4 − 1) = '+n,3*n,'You found the rise. How many horizontal units did it take?'))
 case 'T04':return task('Split $\\frac{'+2*a+'}{x(x+2)}=\\frac{A}{x}+\\frac{B}{x+2}$.',
 s('After clearing denominators, what coefficient multiplies A when x is zero?',2,'The term with A keeps the factor x + 2.',2*a+' = A(x + 2) + Bx. At zero the coefficient is 2.',0,'The factor x multiplies B. The term with A keeps the other factor.'),
 s('What is A?',a,'At zero the term with B vanishes.',2*a+' = 2A, so A = '+a,2*a,'That is the whole numerator. It equals twice A.'))
 case 'T05':return task('A ladder is '+2*a+' m long and makes an angle of 30° with level ground.',
 s('What is sin 30° as a fraction or decimal?',0.5,'Picture half of an equilateral triangle with side 2. The short side is 1.','sin 30° = 1/2',2,'The longest side belongs in the denominator.'),
 s('How high up the wall does it reach, in metres?',a,'The height is opposite the angle. Multiply the ladder length by the sine.',2*a+' × 1/2 = '+a+' m',2*a,'That is the sloping length. The vertical height is shorter.'))
 case 'T06':return task('Three stalls sold '+n+', '+(n+3)+' and '+(n+6)+' baskets.',
 s('How many baskets did they sell altogether?',3*n+9,'Combine all three sales.',n+' + '+(n+3)+' + '+(n+6)+' = '+(3*n+9),n+3,'That is the middle value. First find the total.'),
 s('What was the mean number sold per stall?',n+3,'Share the total equally among three stalls.',(3*n+9)+' ÷ 3 = '+(n+3),3*n+9,'That is the total across three stalls. Find the share for one.'))
 case 'T07':return task('A model predicts sales using $y=3x+2$. At $x='+n+'$ the actual sales are '+(4*n+2)+'.',
 s('How many sales did the model predict?',3*n+2,'Substitute x in the model before looking at actual sales.','3 × '+n+' + 2 = '+(3*n+2),3*n,'Add the intercept after multiplying.'),
 s('What is the residual, actual minus predicted?',n,'Keep the actual value first.',(4*n+2)+' − '+(3*n+2)+' = '+n,-n,'You reversed the subtraction. Sales exceeded the prediction.'))
 case 'T08':return task('A '+a+' kg cart is pushed with '+(n*a+5)+' N. Friction opposes it with 5 N.',
 s('What is the net forward force in newtons?',n*a,'Friction acts backwards.',(n*a+5)+' − 5 = '+n*a+' N',n*a+10,'Adding would mean both forces point forwards.'),
 s('What is the acceleration in m/s²?',n,'Use net force divided by mass.',n*a+' ÷ '+a+' = '+n+' m/s²',n*a,'That is a force in newtons. Divide by the mass.'))
 case 'T09':return task('A bag contains '+a+' green and 3 blue beads. You take one green bead and keep it.',
 s('How many beads are left altogether?',a+2,'Start with both colours and remove one bead.',a+' + 3 − 1 = '+(a+2),a+3,'One bead is already outside the bag.'),
 s('What is the probability of drawing green next? Enter a fraction.',b/(a+2),'Count remaining green beads over all remaining beads.',b+'/'+(a+2),a/(a+2),'The total changed, but so did the number of green beads.'))
 case 'T10':return task('A cyclist’s position in metres is $s=t^2+'+n+'t$.',
 s('At t = 3, what does the derivative of the squared term alone contribute?',6,'The derivative of t squared is twice t.','2 × 3 = 6',9,'Nine gives the position term. The question asks for its rate of change.'),
 s('What is the speed at 3 seconds, in m/s?',6+n,'The derivative of the linear term is its coefficient.','6 + '+n+' = '+(6+n)+' m/s',6,'Include the linear term as well.'))
 case 'T11':return task('A tank fills at $2t$ litres per minute. The flow starts at zero and increases in a straight line for '+b+' minutes.',
 s('What is the flow rate at the end, in litres per minute?',2*b,'Put the final time in place of t.','2 × '+b+' = '+2*b+' L/min',b,'That is the elapsed time. The rate is twice the time.'),
 s('How many litres entered in total?',b*b,'Sketch rate against time. The shaded area is a triangle, so use half the base times the height.','½ × '+b+' × '+2*b+' = '+b*b+' litres',2*b*b,'You found a rectangle. The pump only reaches its highest rate at the end. Take half the rectangle.'))
 case 'T12':return task('There are '+a+' volunteers. Choose two representatives with the same duties.',
 s('If the first place is filled, how many people remain?',a-1,'The first person cannot be chosen again.',a+' − 1 = '+b,a,'One volunteer has already been chosen.'),
 s('How many different pairs can be chosen?',a*b/2,'Count ordered selections, then account for swapping the same pair.',a+' × '+b+' ÷ 2 = '+a*b/2,a*b,'You counted each pair twice. Swapping the two people changes nothing.'))
 case 'T13':return task('A saver deposits UGX 1,000 in week one and adds UGX 500 to the weekly deposit each week.',
 s('By week '+a+', how many increases have there been?',b,'Week one is the starting deposit.',a+' − 1 = '+b,a,'There was no increase in week one.'),
 s('What is the deposit in week '+a+', in shillings?',1000+500*b,'Add the increases to the first deposit.','1000 + '+b+' × 500 = '+(1000+500*b),500*b,'That only covers the increases. Include the initial amount.'))
 case 'T14':return task('A game pays UGX '+a*1000+' or zero with equal probability. It costs UGX 500 to play.',
 s('What is the expected payout before costs, in shillings?',a*500,'Both outcomes are equally likely.',a*1000+' × ½ + 0 × ½ = '+a*500,a*1000,'That is the largest payout. It happens only half the time.'),
 s('What is the expected net gain in shillings?',b*500,'Pay the entry fee in every game.',a*500+' − 500 = '+b*500,a*500,'You still need to pay to enter.'))
 case 'T15':return task('A taxi wait is uniformly distributed from 0 to '+(4*a)+' minutes.',
 s('How many minutes are between minute 2 and minute '+(n+2)+'?',n,'Subtract the two endpoints.',(n+2)+' − 2 = '+n,n+2,'The interval starts at minute 2.'),
 s('What is the probability of waiting within that interval? Enter a fraction.',n/(4*a),'For a uniform model, divide the interval length by the full length.',n+'/'+(4*a),n,'That is a length of time. The probability is a fraction of all possible waiting times.'))
 case 'T16':return task('A rectangular board is exactly '+n+' m wide. Its length is recorded as '+a+' m to the nearest metre.',
 s('What is the upper bound of the length in metres?',a+.5,'Rounding to a metre leaves a half-metre margin.',a+' + 0.5 = '+(a+.5),a+1,'A whole metre is too much. Find the halfway point.'),
 s('What is the upper bound of the area in square metres?',n*(a+.5),'Multiply the exact width by the length bound.',n+' × '+(a+.5)+' = '+n*(a+.5),n*a,'You used the rounded length. Use its upper bound.'))
 case 'T17':return task('A drone moves '+3*n+' m east and '+4*n+' m north at a constant height.',
 s('What is the sum of the squares of the two displacements?',25*n*n,'Square each distance before adding.',3*n+'² + '+4*n+'² = '+25*n*n,7*n,'That is the total along both legs. The straight line uses squares.'),
 s('How far is it from its starting point, in metres?',5*n,'Take the positive square root.','√'+25*n*n+' = '+5*n+' m',25*n*n,'This is a squared distance. Take its square root.'))
 case 'T18':return task('A signal follows $y=3\\sin('+n+'t)$ with angles in radians.',
 s('What is the derivative of the inner expression '+n+'t?',n,'The slope of a linear function is the coefficient of t.','The derivative of '+n+'t is '+n,1,'Differentiating t gives one. Keep its multiplier.'),
 s('What is the rate of change at t = 0?',3*n,'Apply the chain rule, then use cos 0 = 1.','3 × '+n+' × cos 0 = '+3*n,3,'You differentiated the sine but left out the inner derivative.'))
 case 'T19':return task('Evaluate $\\int_0^{'+n+'}2x(x^2+1)\\,dx$ using $u=x^2+1$.',
 s('What is the new upper limit?',n*n+1,'Put the upper x-value in the expression for u.',n+'² + 1 = '+(n*n+1),n*n,'The substitution also includes the constant one.'),
 s('What is the value of the integral?',((n*n+1)**2-1)/2,'The new lower limit is 1. Integrate u to get half its square.','('+ (n*n+1)+'² − 1²) ÷ 2 = '+((n*n+1)**2-1)/2,(n*n+1)**2/2,'At x = 0, u = 1. Subtract the lower endpoint.'))
 case 'T20':return task('Two buses start together and travel east at '+(50+n)+' and 50 km/h.',
 s('How quickly does the gap grow in km/h?',n,'Both buses move in the same direction.',(50+n)+' − 50 = '+n,100+n,'Add speeds for opposite directions. Here both head east.'),
 s('What is their separation after 3 hours, in kilometres?',3*n,'Multiply the relative speed by the elapsed time.',n+' × 3 = '+3*n,n,'That is the gap after just one hour.'))
 case 'T21':return task('A strip of land has end widths '+n+' m and '+(n+4)+' m, measured 5 m apart.',
 s('What is the mean of the end widths, in metres?',a,'Find the midpoint of the two widths.','('+n+' + '+(n+4)+') ÷ 2 = '+a,2*a,'You added the widths. Share the result equally between the two ends.'),
 s('What is its estimated area in square metres?',5*a,'Multiply the mean width by the distance between measurements.',a+' × 5 = '+5*a,10*a,'The two end widths are averaged in the trapezium rule.'))
 case 'T22':return task('A sample of '+n*n+' independent bags comes from a population with a standard deviation of '+a*n+' g.',
 s('What is the square root of the sample size?',n,'Which positive number multiplied by itself gives the number of bags?',n+' × '+n+' = '+n*n,n*n,'This is the sample size. Find its square root.'),
 s('What is the standard error of the sample mean in grams?',a,'Divide the population standard deviation by the square root of the sample size.',a*n+' ÷ '+n+' = '+a,a*n,'That is the spread of individual bags. A sample mean varies less.'))
 case 'T23':return task('A continuous function changes sign between '+n+' and '+(n+8)+'. Use bisection.',
 s('Which midpoint should you test first?',n+4,'Average the two ends of the interval.','('+n+' + '+(n+8)+') ÷ 2 = '+(n+4),2*n+8,'That is the sum. A midpoint lies between the two ends.'),
 s('The midpoint has the same sign as the left endpoint. What is the next midpoint?',n+6,'Keep the right half, where the sign changes.','('+(n+4)+' + '+(n+8)+') ÷ 2 = '+(n+6),n+2,'That tests the left half. The sign change is on the right.'))
 case 'T24':return task('A circle is centred at (2, 1) and passes through ('+(2+3*n)+', '+(1+4*n)+').',
 s('What is the horizontal distance from centre to point?',3*n,'Use only the x-coordinates.',(2+3*n)+' − 2 = '+3*n,2+3*n,'Measure from the centre rather than the origin.'),
 s('What is the radius?',5*n,'The vertical distance is '+4*n+'. Use Pythagoras.','√('+3*n+'² + '+4*n+'²) = '+5*n,7*n,'Adding both distances follows two sides of a triangle. The radius is the hypotenuse.'))
 case 'T25':return task('Rotate the complex number $'+a+'+'+n+'i$ anticlockwise by 90° about the origin.',
 s('What is the value of i squared?',-1,'The imaginary unit is defined so that its square is negative one.','i² = −1',1,'Multiplying by i twice is a half turn. Positive one moves to negative one.'),
 s('What is the real part after rotation?',-n,'Multiply both terms by i. The original imaginary part becomes real.','i('+a+' + '+n+'i) = '+a+'i − '+n,n,'The square of i reverses the sign.'))
 case 'T26':return task('A tank starts with 7 litres and fills at $\\frac{dV}{dt}=2t$ litres per minute.',
 s('How many litres enter during the first '+n+' minutes?',n*n,'Integrate 2t between zero and the final time.','The change is '+n+'² − 0² = '+n*n,2*n*n,'The flow grows from zero. Using the final rate throughout doubles the result.'),
 s('How many litres are now in the tank?',7+n*n,'Add the starting volume to the change.','7 + '+n*n+' = '+(7+n*n),n*n,'That is the new water only. Include the initial seven litres.'))
 case 'T27':return task('Start with x = 0. While x is less than '+(3*b-1)+', add 3 to x.',
 s('What is x after the second addition?',6,'Trace the values from zero, counting only additions.','0 → 3 → 6',3,'That is the value after just one addition.'),
 s('What value is printed when the loop stops?',3*b,'Find the first multiple of three at or above the limit.',(3*b-3)+' is below '+(3*b-1)+'. Add 3 to reach '+3*b+'.',3*b-3,'The loop condition is still true. Add three once more.'))
 default:throw Error('Choose a maths topic')
 }
}

export function checkStep(step,raw){
 const value=readValue(raw)
 if(value===null)return {kind:'invalid',text:'Enter a number or fraction, such as 3/4. Leave out the units.'}
 if(Math.abs(value-step.key)<1e-9)return {kind:'right',text:step.working}
 return {kind:'retry',text:value===step.slip?step.feedback:step.hint}
}

// Each fresh problem starts with the full task. Reintroduce the intermediate step
// when a learner needs help. Only unaided success counts as an independent solve.
export function startSession(n=2,independent=false){
 return {n,stage:independent?'solo':'first',independent,help:false,attempts:0,verdict:null,reveals:0}
}
export function coachTurn(state,action,current){
 const step=state.stage==='first'?current.first:current.last
 if(state.stage==='done')return state
 const passed=['right','shown'].includes(state.verdict?.kind)
 if(action.type==='next'&&passed){
  return {...state,stage:state.stage==='first'?'last':'done',verdict:null,attempts:0}
 }
 if(passed)return state
 if(action.type==='reveal'&&state.attempts>=2)return {...state,help:true,reveals:state.reveals+1,verdict:{kind:'shown',text:step.working}}
 if(action.type==='hint')return {...state,help:true,verdict:{kind:'hint',text:step.hint}}
 if(action.type!=='answer')return state
 const verdict=checkStep(step,action.value)
 if(verdict.kind==='retry'&&state.stage==='solo'){
  return {...state,stage:'first',help:true,verdict:{kind:'support',text:verdict.text}}
 }
 return {...state,verdict,attempts:state.attempts+Number(verdict.kind==='retry'),help:state.help||verdict.kind==='retry'}
}

// Update a session-only estimate of readiness for an unprompted problem.
// These are teaching heuristics, not measured grades or calibrated probabilities.
export function nextRound(state,guided){
 const prior=state.readiness ?? 0.4
 const [ready,learning]=state.reveals?[.08,.8]:state.help?[.28,.68]:state.independent?[.92,.2]:[.85,.4]
 const posterior=prior*ready/(prior*ready+(1-prior)*learning)
 const readiness=Math.min(.93,posterior+(1-posterior)*.12)
 const solo=!guided||(!state.reveals&&readiness>=.55)
 return {...startSession(state.n+1,solo),readiness}
}
