const glyphs=['x²','≤','∠','½','sin','x̄','⋰','F','P','dy','∫','n!','Σ','X','μ','±','→','d²','∫','v','∫','σ','↻','○','i','y′','⑂']
const tones=['blue','peach','jade','pink','violet','gold']
export function TopicArt({id}){
 const i=Number(id.slice(1))-1
 return <span aria-hidden="true" className={'topic-art '+tones[i%tones.length]}>
 {i===6?<svg viewBox="0 0 28 28" width="25" fill="currentColor"><path d="M4 3V24H26M8 20 24 5" stroke="currentColor" strokeWidth="2" fill="none"/>{[[9,15],[16,17],[15,7],[24,10]].map(([x,y])=><circle key={x} cx={x} cy={y} r={2}/>)}</svg>:i===26?<svg viewBox="0 0 28 28" width="25" stroke="currentColor" fill="none" strokeWidth="2"><path d="M14 2l6 5-6 5-6-5zM14 12v3H5v4m9-4h9v4M2 19h7v6H2zM19 19h7v6h-7z"/></svg>:i===20?<svg viewBox="0 0 28 28" width="25" stroke="currentColor" fill="none" strokeWidth="2"><path d="M3 23V12L24 4V23ZM13 9V23"/></svg>:glyphs[i]}</span>
}
