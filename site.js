const byId = id => document.getElementById(id)
function toggleIcon(control,id,text) {
  control.querySelector("use").setAttribute("href","#i-"+id)
  text=window.gameText?.(text)||text
  control.title=text
  control.setAttribute("aria-label",text)
}

document.addEventListener('click',e=>{if(e.target.tagName==='DIALOG'&&e.clientX && !e.target.firstElementChild.contains(document.elementFromPoint(e.clientX,e.clientY)))e.target.close()})
const pause=byId("pause")
pause?.setAttribute("aria-pressed","false")
pause?.addEventListener("click",()=>{
  const paused=document.querySelector(".track").toggleAttribute("data-paused")
  pause.setAttribute("aria-pressed",paused)
  toggleIcon(pause,paused?"play":"pause",paused?"Resume announcements":"Pause announcements")
})
const flight=byId("flight")
if(flight){
  const expand=byId("expand")
  function update(){
    const full=!!document.fullscreenElement||flight.classList.contains("enlarged")
    toggleIcon(expand,full?"shrink":"expand",full?"Exit full screen":"Full screen")
  }
  document.addEventListener("fullscreenchange",update)
  expand.onclick=async()=>{
    if(document.fullscreenElement) await document.exitFullscreen()
    else if(flight.classList.contains("enlarged")) flight.classList.remove("enlarged")
    else try {await flight.requestFullscreen()} catch {flight.classList.add("enlarged")}
    update()
  }
  document.addEventListener("keydown",event=>{
    if(event.key==="Escape"&&!document.querySelector("dialog[open]")){
      flight.classList.remove("enlarged")
      update()
    }
  })
  let timer
  byId("share").onclick=async()=>{
    const url=location.origin+location.pathname
    let note=window.gameText?.('Game link copied')||'Game link copied'
    try{
      if(navigator.share) {await navigator.share({title:document.title,url});return}
      await navigator.clipboard.writeText(url)
    }catch(error){if(error.name==="AbortError")return;note=url}
    clearTimeout(timer)
    byId("toast").textContent=note
    timer=setTimeout(()=>byId("toast").textContent="",3600)
  }
  const lab=byId("lab")
  const result=lab.querySelector("output")
  const selects=[...lab.querySelectorAll("select")]
  function total(){
    const points=selects.reduce((sum,input)=>sum+Number(input.value),0)
    result.textContent=points+" / 600 pts · "+selects.filter(input=>+input.value).length+" correct"
  }
  if(selects.length){lab.onchange=total;total()}
  byId("reset").onclick=()=>{
    result.textContent=""
    selects.forEach(input=>input.value=input.querySelector("[selected]").value)
    if(selects.length)total()
  }
}

function track(name){
  if(location.hostname!=="kpopkrillion.app")return
  try{
    window.plausible=window.plausible||function(){(window.plausible.q=window.plausible.q||[]).push(arguments)}
    window.plausible("PWA "+name)
  }catch{}
}
let installed=false, promptEvent
window.addEventListener("beforeinstallprompt",event=>{
  event.preventDefault()
  promptEvent=event
  track("Install Available")
})
window.addEventListener("appinstalled",()=>{installed=true;promptEvent=null;track("Installed")})
const appMode=()=>installed||matchMedia("(display-mode: standalone)").matches||navigator.standalone
if(appMode()){
  track("Page View")
  try{if(!sessionStorage.getItem("pwa")){track("Session");sessionStorage.setItem("pwa","1")}}catch{}
}
byId("install").onclick=async()=>{
  track("Install Click")
  if(promptEvent&&!appMode()){
    const p=promptEvent
    promptEvent=null
    try{
      await p.prompt()
      const {outcome}=await p.userChoice
      track("Install Result")
      if(outcome==="accepted")return
    }catch{}
  }
  track("Install Help")
  byId("instructions").textContent=appMode()?"You’re already using the installed app.":/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1?"In Safari, tap Share, then Add to Home Screen. Confirm with Add.":"Open your browser menu and choose Install app or Add to Home screen. You can also bookmark this page."
  byId("install-status").textContent=""
  byId("install-info").showModal()
}
byId("dismiss").onclick=()=>byId("install-info").close()
byId("copy-site").onclick=async()=>{
  try{await navigator.clipboard.writeText(location.origin+"/");byId("install-status").textContent="Site link copied.";track("Link Copied")}
  catch{const field=document.createElement("input");field.readOnly=true;field.value=location.origin+"/";byId("install-status").replaceChildren(field);field.select()}
}
if("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(()=>track("Service Worker Error"))
