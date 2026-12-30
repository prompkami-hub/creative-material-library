const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)]
const video=$('.stage video'), modal=$('dialog'), shot=$('dialog img'), play=$('#play'), zoom=$('#zoom'),thumbs=$('#thumbs')
const names=['首曝预告','连锁闪电','护盾反击','卡牌组合','毒素','合光','过热险胜']
let index=0
function start(v){v.play().catch(e=>{if(e.name!=='AbortError')fallback()})}
function show(i){
 index=(i+names.length)%names.length
 video.pause();video.controls=false
 $('.failed').hidden=true;zoom.hidden=!index;video.hidden=play.hidden=!!index
 if(!index&&video.error)fallback()
 if(index)zoom.firstElementChild.src='shot'+(index-1)+'.jpg'
 else if(video.readyState)video.currentTime=0
 const items=$$('#thumbs button')
 items.forEach((el,j)=>el.classList.toggle('active',index===j))
 thumbs.scrollLeft=items[index].offsetLeft-items[0].offsetLeft-thumbs.clientWidth/2+items[0].clientWidth/2
 $('.slider i').style.marginLeft=index*71/6+'%'
}
function showFile(i){
 video.pause();shot.hidden=false;shot.src='shot'+(i-1)+'.jpg';$('#caption').textContent=names[i];if(typeof modal.showModal==='function')modal.showModal();else window.open(shot.src,'_blank','noopener')
}
names.forEach((n,i)=>{
 const b=document.createElement('button');b.ariaLabel=n
 b.innerHTML=i?'<img src="thumb'+(i-1)+'.jpg" alt="'+n+'">':'<img src="banner-chain-lightning.jpg" alt="首曝"><b>▶</b>'
 b.onclick=()=>show(i);thumbs.append(b)
 if(i){const c=b.cloneNode(true);c.firstElementChild.loading='lazy';c.onclick=()=>showFile(i);$('#grid').append(c)}
})
show(0)
$('#prev').onclick=()=>show(index-1);$('#next').onclick=()=>show(index+1)
play.onclick=()=>{play.hidden=true;video.controls=true;start(video)}
function fallback(){play.hidden=true;$('.failed').hidden=false}
video.onerror=fallback
if(video.error)fallback()
video.onended=()=>{video.controls=false;play.hidden=false}
zoom.onclick=()=>showFile(index)
let from=0,fromY=0
$('.stage').addEventListener('touchstart',e=>{from=e.touches[0].clientX;fromY=e.touches[0].clientY},{passive:true})
$('.stage').addEventListener('touchend',e=>{let delta=from-e.changedTouches[0].clientX;if(video.paused&&Math.abs(delta)>65&&Math.abs(delta)>Math.abs(fromY-e.changedTouches[0].clientY))show(index+Math.sign(delta))},{passive:true})
$('#close').onclick=()=>modal.close()
modal.onclick=e=>{if(e.target===modal)modal.close()}

let wish=false
$$('.wish').forEach(b=>b.onclick=()=>{wish=!wish;$$('.wish').forEach(x=>x.textContent=wish?'✓ 已加入愿望单（模拟）':'＋ 添加至愿望单')})
$('#follow').onclick=e=>e.target.textContent=e.target.textContent==='关注'?'✓ 已关注（模拟）':'关注'

for(const art of $$('button[data-title]')){
 art.onclick=()=>{
   video.pause()
   shot.hidden=false
   shot.src=art.querySelector('img').src
   shot.alt=art.dataset.title
   $('#caption').textContent=art.dataset.title
   if(typeof modal.showModal==='function')modal.showModal()
   else window.open(shot.src,'_blank','noopener')
 }
}
modal.addEventListener('close',()=>{shot.alt='实机原图'})
