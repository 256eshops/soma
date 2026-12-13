import katex from 'katex'

export function Formula({value,block=false}){
 const Tag=block?'div':'span'
 const html=katex.renderToString(value,{displayMode:block,throwOnError:false,trust:false,strict:'ignore',maxExpand:250,maxSize:10,output:'htmlAndMathml'})
 return <Tag className={block?'math-line':'math-inline'} dangerouslySetInnerHTML={{__html:html}}/>
}
export function Maths({children,displayFractions=false}){
 if(typeof children!=='string')return children
 return children.split(/(\$[^$\n]+\$)/g).map((s,j)=>{
  if(j%2===0)return s
  const value=s.slice(1,-1)
  return <Formula value={displayFractions&&value.includes('\\frac')?'\\displaystyle '+value:value} key={j}/>
 })
}
