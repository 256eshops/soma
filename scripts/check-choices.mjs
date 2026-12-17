// Pass a private JSON export of the active book rows on stdin.
// Accepts arrays or a topic map like lib/book-free.json. Prints IDs only.
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import katex from 'katex'

function comparable(s){
 return s.replace(/\$|\\left|\\right|\s+/g,'')
  .replace(/\\frac\{(\d+)\}\{(\d+)\}/g,(_,a,b)=>String(a/b))
  .replace(/-?\d+(?:\.\d+)?/g,n=>String(Number(n)))
}

export function checkChoices(item){
 const {answer,distractors,solution,tasks=[],pick=''}=item
 const choices=[answer,...distractors]
 const issues=[]
 if(choices.length!==3||new Set(choices.map(comparable)).size!==3)
  issues.push('duplicate or missing choice')
 if(choices.some(s=>/to the precision shown/i.test(s)))
  issues.push('precision boilerplate')
 if(solution?.conclusion!==answer)issues.push('inconsistent conclusion')
 const part=pick.match(/part \(([a-z])\)/i)
 const task=part?tasks[part[1].charCodeAt(0)-97]:tasks.join(' ')
 if(/\bexact (?:brace length|length|thickness factor|ratio)\b/i.test(task)
    && choices.some(s=>/\\approx|\d+\.\d+/.test(s)))
  issues.push('check exact form')
 if(/how many .*expected/i.test(task)&&/^(?:Right area is|Each has delay probability)/.test(answer))
  issues.push('probability in place of a count')
 const expressions=choices.map(s=>s.split('\\approx'))
 if(expressions.every(([lhs,rhs])=>rhs&&lhs===expressions[0][0]&&/^\s*-?[\d.]+(?:\$|\\text|\^)/.test(rhs)))
  issues.push('same expression with conflicting approximations')
 for(const value of choices){
  const parts=value.split('$')
  if(parts.length%2===0)issues.push('unpaired math delimiter')
  for(let j=1;j<parts.length;j+=2){
   try{katex.renderToString(parts[j],{throwOnError:true,trust:false,maxExpand:250,maxSize:10})}
   catch{issues.push('invalid formula')}
  }
 }
 return issues
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const rows=Object.values(JSON.parse(readFileSync(0,'utf8'))).flat()
 for(const item of rows){
  const issues=checkChoices(item)
  if(issues.length){console.error(item.sourceId,issues.join(', '));process.exitCode=1}
 }
 console.log('Checked',rows.length,'questions')
}
