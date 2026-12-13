const symbols={lvert:'|',rvert:'|',mathbf:'',log:'log ',sqrt:'√',theta:'θ',alpha:'α',pi:'π',le:'≤',ge:'≥',approx:'≈',int:'∫',pm:'±',times:'×',cdot:'·',div:'÷',infty:'∞',ln:'ln ',sin:'sin ',cos:'cos ',tan:'tan ',displaystyle:'',text:'',mathrm:'',left:'',right:'',circ:'°'}
function group(s){return /^(?:[a-zA-Z]|[0-9.]+)$/.test(s)?s:'('+s+')'}
export function readable(text){
 return text.replace(/\$([^$]+)\$/g,(_,s)=>s
  .replaceAll('\\int_1^e','∫₁ᵉ ')
  .replace(/_(\d)/g,(_,n)=>'₀₁₂₃₄₅₆₇₈₉'[n])
  .replace(/\\bar\{?([a-z])\}?/g,'$1̄')
  .replace(/\\(?:d?frac)\s*(?:\{([^{}]+)\}|(\w))\s*(?:\{([^{}]+)\}|(\w))/g,(_,a,b,c,d)=>group(a||b)+'/'+group(c||d))
  .replace(/\\sqrt\{([^{}]+)\}/g,(_,a)=>'√'+group(a))
  .replace(/\^\{?\\circ\}?/g,'°').replace(/\\([a-zA-Z]+)/g,(_,k)=>symbols[k]??k)
  .replace(/\\[,;! ]/g,' ').replace(/\\%/g,'%').replace(/\^\{?([23])\}?(?!\d)/g,(_,n)=>n==='2'?'²':'³')
  .replace(/[{}]/g,'').trim())
}
export function questionMessage(item,title,url){
 const lines=['Soma Maths · '+title,'',readable(item.question)]
 if(item.tasks)lines.push(...item.tasks.map((t,i)=>String.fromCharCode(97+i)+') '+readable(t)))
 if(item.options)lines.push('',...item.options.map((v,i)=>'ABC'[i]+'. '+readable(v)))
 else if(item.unit)lines.push('Give your answer in '+item.unit+'.')
 return [...lines,'','Try it on Soma Maths',url].join('\n')
}
export function questionOrder(length,first=0){
 const slots=Array.from({length},(_,i)=>i)
 if(first>0&&first<length)slots.unshift(...slots.splice(first,1))
 return slots
}
