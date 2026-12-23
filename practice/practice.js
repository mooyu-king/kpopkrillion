const allowed='https://kegillion.games'
let launch
function openPractice(){
 return launch??=import('./round.js').then(()=>{
  document.querySelector('#flight').hidden=false
  document.querySelector('#waiting').hidden=true
 })
}
if(parent===window)openPractice()
else window.addEventListener('message',async e=>{
 if(e.source!==parent||e.origin!==allowed||e.data!=='check-game')return
 await openPractice()
 parent.postMessage('game-ready',allowed)
})
