const toggle=document.querySelector('.nav-toggle')
function menu(open){toggle.setAttribute('aria-expanded',String(open))}
toggle.hidden=false
toggle.onclick=()=>menu(toggle.getAttribute('aria-expanded')!=='true')
document.querySelector('.nav-links').onclick=()=>menu(false)
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&toggle.getAttribute('aria-expanded')==='true'){menu(false);toggle.focus()}})
const form=document.querySelector('#inquiry')
if(form){
 const labels={"general":"Not sure yet","finish":"Something to finish","interim":"Project or fractional support","strategy":"Strategy or research","website":"A website or brand","content":"Communications or content","deck":"A presentation or proposal","session":"A workshop, panel or event","course":"Classes","kit":"The out of office kit","planner":"The planner"}
 const field=id=>document.getElementById(id)
 const {kind,website,note,email}=form.elements
 const draft=field('draft'), message=field('message'),result=field('result')
 // Paste the Web3Forms access key into data-key on the form to send straight from the page.
 // With no key, or if sending fails, the visitor gets the ready-to-send email instead.
 const key=form.dataset.key, send=field('send'), sent=field('sent')
 if(key)send.textContent='Send it'
 const topic=new URLSearchParams(location.search).get('help')
 if(Object.hasOwn(labels,topic)){
   if(!Array.from(kind.options).some(o=>o.value===topic))kind.add(new Option(labels[topic],topic))
   kind.value=topic
 }
 function refresh(){
   draft.hidden=true
   sent.hidden=true
   result.textContent=''
   website.setCustomValidity('')
   note.setCustomValidity('')
   website.disabled=field('siteField').hidden=kind.value!=='website'
   field('prompt').textContent=({course:'What do you want to get better at? (optional)',kit:'Anything we should know? (optional)',planner:'What do you keep not finishing? (optional)',session:'Who’s coming, and when is it?',interim:'What do you need covered, and for how long?',website:'What’s bugging you about your site?',finish:'What is it, and when is it due?'})[kind.value]||'What’s going on, and when do you need it?'
   note.required=!['course','kit','planner'].includes(kind.value)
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
 form.onsubmit=async e=>{
   e.preventDefault()
   normalize()
   checkNote()
   if(!form.reportValidity())return
   const subject=labels[kind.value]
   const body=['Hi Lauren,','',subject,website.disabled?'':website.value,note.value.trim(),'','Reply to '+email.value].join('\n').replace(/\n{3,}/g,'\n\n')
   message.value=body
   field('mail').href='mailto:biz.portfoliohaus@gmail.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body)
   if(key){
     if(send.disabled)return
     send.disabled=true
     send.textContent='Sending…'
     sent.hidden=true
     const stop=new AbortController(),timer=setTimeout(()=>stop.abort(),15000)
     try{
       const r=await fetch('https://api.web3forms.com/submit',{method:'POST',signal:stop.signal,headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify({access_key:key,subject:'Portfolio Haus: '+subject,from_name:'portfolio.haus',email:email.value,'Kind of help':subject,Website:website.disabled?'':website.value,message:note.value.trim()||'(left blank)',botcheck:form.elements.botcheck.checked})})
       const d=await r.json()
       if(!r.ok||!d.success)throw Error()
       const done=document.createElement('p')
       done.className='sent'
       done.tabIndex=-1
       done.setAttribute('role','status')
       done.textContent='Got it. We’ll write back to '+email.value+' within two business days.'
       form.replaceWith(done)
       done.focus()
       return
     }catch{
       send.textContent='Try again'
       sent.textContent='That didn’t go through, and that’s on our end. Try again, or send it from your own email. It’s written out for you below.'
       sent.hidden=false
     }finally{
       clearTimeout(timer)
       send.disabled=false
     }
   }
   draft.hidden=false
   message.focus()
 }
 field('copy').onclick=async()=>{
   try{await navigator.clipboard.writeText(message.value);result.textContent='Copied. Paste into your email and send to biz.portfoliohaus@gmail.com.'}
   catch{message.focus();message.select();result.textContent='Copy the selected text, then paste it into your email.'}
 }
}
// If someone arrives on a link like /#contact, line it up again once fonts and pictures have settled.
// Smooth scrolling only switches on after that, so the two don't fight.
{
 let moved=false
 ;['wheel','touchstart','keydown','pointerdown'].forEach(t=>addEventListener(t,()=>{moved=true},{once:true,passive:true}))
 const loaded=document.readyState==='complete'?Promise.resolve():new Promise(r=>addEventListener('load',r,{once:true}))
 Promise.all([loaded,document.fonts.ready]).then(()=>{
   const spot=location.hash&&document.getElementById(location.hash.slice(1))
   if(spot&&!moved)spot.scrollIntoView()
   requestAnimationFrame(()=>document.documentElement.classList.add('smooth'))
 })
}
