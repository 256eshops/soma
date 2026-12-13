// A page dialog works in embedded browsers that suppress window-level prompts.
export function ask(message,action='Confirm',title='Confirm change'){
 if(document.getElementById('soma-review'))return Promise.resolve(false)
 return new Promise(resolve=>{
  const modal=document.createElement('dialog')
  modal.id='soma-review'
  modal.setAttribute('aria-labelledby','review-title')
  modal.setAttribute('aria-describedby','review-message')
  const heading=document.createElement('h2'),body=document.createElement('p')
  heading.id='review-title'
  heading.textContent=title
  body.id='review-message'
  body.textContent=message
  const buttons=document.createElement('div')
  const previous=document.activeElement
  let settled=false
  function finish(ok){
   if(settled)return
   settled=true
   window.removeEventListener('pagehide',cancel)
   window.removeEventListener('soma-signout',cancel)
   window.removeEventListener('popstate',cancel)
   modal.remove()
   previous?.focus?.({preventScroll:true})
   resolve(ok)
  }
  const cancel=()=>finish(false)
  for(const [label,yes] of [['Cancel',false],[action,true]]){
   const button=document.createElement('button')
   button.type='button'
   button.textContent=label
   if(!yes)button.className='plain'
   button.onclick=()=>finish(yes)
   buttons.append(button)
  }
  modal.append(heading,body,buttons)
  modal.oncancel=modal.onclose=cancel
  modal.onkeydown=e=>{if(e.key==='Escape')cancel()}
  window.addEventListener('pagehide',cancel)
  window.addEventListener('popstate',cancel)
  window.addEventListener('soma-signout',cancel)
  document.body.append(modal)
  try{modal.showModal()}catch{modal.setAttribute('open','');modal.className='review-fallback'}
  buttons.firstChild.focus()
 })
}
