// Single shared vector mark for PNG icons, launch screens and social cards.
export default function BrandMark({size=80,rounded=true,small=false}){
 return <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 44 44">
  {rounded&&<rect x="1" y="1" width="42" height="42" rx="12" fill="#404ee5"/>}
  <path fill="#fff" d="M8 12c4 0 9 2 13 5v17c-4-3-9-5-13-5z"/>
  <path fill="#8bf0c7" d="M23 17c4-3 9-5 13-5v17c-4 0-9 2-13 5z"/>
  {!small&&<path fill="#ffda66" d="M22 5q1 5 6 6-5 1-6 5-1-4-6-5 5-1 6-6"/>}
 </svg>
}
