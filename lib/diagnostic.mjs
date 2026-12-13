export const skills=['Data analysis','Algebra','Coordinate geometry']
export const teaching=[
 ['Compare the extremes','Range means the distance from the smallest reading to the largest. If the first arrival is 2 minutes late and the last is 6 minutes late, the spread is 6 − 2 = 4 minutes. Averages can hide this difference.'],
 ['Remove the fixed cost','The fixed cost is charged just once. With UGX 20,000, a single UGX 5,000 fee and UGX 3,000 per item, the items share 15,000. That pays for 5. Check by multiplying back and adding the fee.'],
 ['Travel halfway on each axis','From (2, 4) to (8, 10), move halfway from 2 to 8, then halfway from 4 to 10. The meeting point is (5, 7). Average each pair separately. A segment length alone cannot tell you where to stand.']]
export const questions=[
 [0,'Which bus is more consistent?','Minutes late over five mornings are shown below. The school wants the smallest spread between earliest and latest arrivals.',['Compare averages','Compare ranges','Compare latest arrivals'],1,['Bus A spread','Bus B spread'],[4,8],['Bus A','Bus B','Same'],0,'Both average four minutes. A spans 6 − 2 = 4 and B spans 8 − 0 = 8. A has the smaller spread.',['A  ·  2, 3, 4, 5, 6','B  ·  0, 1, 4, 7, 8']],
 [1,'A ride to the school fair','The trip costs UGX 12,000 once, plus UGX 3,000 per rider. How many riders can UGX 30,000 cover?',['Divide the entire budget by 3,000','Add the fee to the budget','Remove the fixed fee, then divide'],2,['Number of riders'],[6],null,null,'The fee leaves 18,000 for riders. 18,000 ÷ 3,000 = 6.'],
 [2,'Where should the sign go?','Two taps stand at (0, 2) and (8, 2). Put a sign exactly halfway along the straight path between them.',['Average each coordinate pair','Calculate the slope','Measure the length'],0,['x coordinate','y coordinate'],[4,2],null,null,'Halfway from 0 to 8 is 4. There is no vertical change, so y stays 2.'],
 [0,'A bakery in Mukono','Two lines fill trays. Which has the smaller spread in mass, in grams?',['Use the lightest tray','Compare the means','Subtract the smallest from the largest'],2,['P spread','Q spread'],[6,4],['P','Q','Same'],1,'P spans 104 − 98 = 6 g. Q spans 103 − 99 = 4 g. Choose Q.',['P  ·  98, 101, 104','Q  ·  99, 100, 103']],
 [1,'Enough kits for everyone?','A club has UGX 52,000. Delivery costs 10,000 once. Each kit costs 7,000. Find the largest number of complete kits.',['Remove delivery and divide','Divide 52,000 by 7,000','Add 10,000 to every kit'],0,['Number of kits'],[6],null,null,'Delivery leaves 42,000. Six kits at 7,000 use this exactly.'],
 [2,'Halfway between two gates','One gate is at (2, 1) and another at (8, 5). Find the halfway point on their straight path.',['Subtract the two positions','Average x values and y values','Add all four numbers'],1,['x coordinate','y coordinate'],[5,3],null,null,'(2 + 8) ÷ 2 = 5 and (1 + 5) ÷ 2 = 3. The midpoint is (5, 3).'],
 [0,'Water for the school garden','The gardener prefers the smaller spread in litres delivered each day. Which supplier should the school use?',['Compare average volumes','Compare largest minus smallest','Use the largest volume'],1,['X spread','Y spread'],[12,4],['X','Y','Same'],1,'X spans 56 − 44 = 12 litres. Y spans 53 − 49 = 4 litres. Choose Y.',['X  ·  44, 56, 50, 54, 46','Y  ·  53, 49, 50, 52, 51']],
 [1,'Books for the library','You have UGX 41,000. A delivery costs 9,000 and each book costs 4,000. How many whole books can you order?',['Divide the full budget','Subtract delivery before dividing','Divide delivery by the unit price'],1,['Books'],[8],null,null,'32,000 remains after delivery. That buys 8 books.'],
 [2,'Place a lamp','A lamp must be halfway along a path from (3, 6) to (11, 2). Where should it go?',['Use the distance','Use the gradient','Average each coordinate pair'],2,['x coordinate','y coordinate'],[7,4],null,null,'(3 + 11)/2 = 7. (6 + 2)/2 = 4. Place it at (7, 4).']]
export function check(q,a){
 if(!a||a.skip)return 'Skipped'
 if(a.method!==q[4])return 'Review the method'
 if(q[6].some((v,i)=>String(a[i]??'').trim()===''||Number(a[i])!==v))return 'Check the calculation'
 if(q[7]&&q[8]!==a.choice)return 'Revisit the decision'
 return 'Correct'
}
export function score(a){return skills.map((_,i)=>[i,i+3].filter(j=>check(questions[j],a[j])==='Correct').length)}
