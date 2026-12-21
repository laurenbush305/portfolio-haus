const toggle=document.querySelector('.nav-toggle')
function menu(open){toggle.setAttribute('aria-expanded',String(open))}
toggle.hidden=false
toggle.onclick=()=>menu(toggle.getAttribute('aria-expanded')!=='true')
document.querySelector('.nav-links').onclick=()=>menu(false)
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&toggle.getAttribute('aria-expanded')==='true'){menu(false);toggle.focus()}})
const form=document.querySelector('#inquiry')
if(form){
 const labels={"general":"Not sure yet","finish":"The Finish Line","interim":"Project & fractional support","strategy":"Strategy & research","website":"Websites & branding","content":"Communications & content","deck":"Presentations & proposals","session":"Facilitation","course":"Course updates","kit":"If I’m Out updates"}
 const field=id=>document.getElementById(id)
 const {kind,website,note,email}=form.elements
 const draft=field('draft'), message=field('message'),result=field('result')
 const topic=new URLSearchParams(location.search).get('help')
 if(Object.hasOwn(labels,topic)){
   if(!Array.from(kind.options).some(o=>o.value===topic))kind.add(new Option(labels[topic],topic))
   kind.value=topic
 }
 function refresh(){
   draft.hidden=true
   result.textContent=''
   website.setCustomValidity('')
   note.setCustomValidity('')
   website.disabled=field('siteField').hidden=kind.value!=='website'
   field('prompt').textContent=({course:'Topic you’d like to practice (optional)',kit:'Anything we should know? (optional)',session:'Who’s coming, when and what should happen in the room?',interim:'What needs covering, and for how long?',website:'What feels off about your site?',finish:'What needs finishing, and by when?'})[kind.value]||'What’s happening, and when?'
   note.required=!['course','kit'].includes(kind.value)
 }
 form.hidden=false
 refresh()
 form.oninput=refresh
 kind.onchange=refresh
 function checkNote(){note.setCustomValidity(note.required&&!note.value.trim()?'Add a sentence or two so we know what you need.':'')}
 function normalize(){
   let v=website.value.trim()
   if(!v||website.disabled){website.value='';return}
   try{
     const u=new URL(/^[a-z][\w+.-]*:/i.test(v)?v:'https://'+v)
     if(!['http:','https:'].includes(u.protocol)||u.username||u.password||!/^([a-z0-9-]+\.)+[a-z]{2,}$/i.test(u.hostname))throw Error()
     website.value=u.href
   }catch{website.setCustomValidity('Enter a website like example.com.')}
 }
 website.onblur=normalize
 form.onsubmit=e=>{
   e.preventDefault()
   normalize()
   checkNote()
   if(!form.reportValidity())return
   const subject=labels[kind.value]
   const body=['Hi Portfolio Haus,','',subject,website.disabled?'':website.value,note.value.trim(),'','Reply to '+email.value].join('\n').replace(/\n{3,}/g,'\n\n')
   message.value=body
   field('mail').href='mailto:biz.portfoliohaus@gmail.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body)
   draft.hidden=false
   message.focus()
 }
 field('copy').onclick=async()=>{
   try{await navigator.clipboard.writeText(message.value);result.textContent='Copied. Paste into your email and send to biz.portfoliohaus@gmail.com.'}
   catch{message.focus();message.select();result.textContent='Copy the selected text, then paste it into your email.'}
 }
}