const allowed=new Set([
  "https://kegillion.games",
  "https://noillirk.co",
  "https://farflungnoillirk.com",
  "https://kabloom.cc",
  "https://gdkrillion.online",
  "https://fortillion.app",
  "https://xmasillion.com",
  "https://marvelillion.com",
  "https://gymkrillion.online",
  "https://siegekrillion.net"
])
let launch
function openPractice(){
 return launch??=import('./round.js').then(()=>{
  document.querySelector('#flight').hidden=false
  document.querySelector('#waiting').hidden=true
 })
}
if(parent===window)openPractice()
else window.addEventListener('message',async e=>{
 if(e.source!==parent||!allowed.has(e.origin)||e.data!=='check-game')return
 await openPractice()
 parent.postMessage('game-ready',e.origin)
})
