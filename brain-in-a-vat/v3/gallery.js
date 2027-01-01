const shots=[[261.98, "放电击倒", "布道者七型用一道闪电击倒对手。"], [154.99, "双三", "赌怪核心掷出一对三，触发增伤。"], [314.28, "施加中毒", "摇篮曲二型在本轮追加中毒层数。"], [359.93, "制式齐射", "不动一型打出三次 45，敌人从 242 点生命降至 107 点。"], [436.05, "两仪分光", "把手中的一张牌拆成两张。"], [463.35, "棱镜合光", "三张牌合为「微光弹幕壁·协议」。"], [576.2, "过热的代价", "我方还剩 15 点生命，界面提示出牌要扣 14 点。"], [583.25, "战后选牌", "选一张牌加入牌组，或者跳过这次奖励。"]];
const $=q=>document.querySelector(q), all=q=>Array.from(document.querySelectorAll(q))
const vid=$('video'),play=$('#play'),fail=$('.failed'),zoom=$('#zoom'),modal=$('dialog'),thumbs=$('#thumbs')
const movies=[{name:'卡牌与剧情',len:'00:35',file:'cards-story',poster:'cards'},{name:'实机预告',len:'00:44',file:'trailer',poster:'poster'},{name:'十分钟实机',len:'10:00',file:'gameplay',poster:'workbench'}]
const extras=[
 {poster:'station',name:'森下检查站',desc:'机兵的掌心亮起了读卡器。'},
 {poster:'voice0',name:'加利亚诺的小弟',desc:'《接入》人物片段'},
 {poster:'voice1',name:'交接护卫',desc:'《接入》人物片段'},
 {poster:'voice2',name:'地方议员',desc:'《接入》人物片段'}
]
const media=movies.concat(extras[0],shots.map((item,i)=>({name:item[1],poster:'shot'+i,desc:item[2]})),extras.slice(1))
const times=[[0,'工作台'],[15,'野改恒温器'],[135,'赌怪核心'],[215,'布道者七型'],[285,'摇篮曲二型'],[330,'不动一型'],[375,'两仪分光'],[445,'棱镜合光'],[500,'狂暴核心'],[575.3,'最后一手'],[581,'战后奖励']]
let idx=0,releaseStream=null
function loadImage(src,label){
 vid.pause()
 const pic=$('dialog img')
 $('#caption').textContent=pic.alt=label
 pic.src=src
 if(modal.showModal)modal.showModal()
 else window.open(src,'_blank','noopener')
}
function show(i){
 idx=(i+media.length)%media.length
 const m=media[idx],movie=!!m.file
 vid.onloadedmetadata=null
 vid.pause()
 if(releaseStream){releaseStream();releaseStream=null}
 vid.hidden=play.hidden=!movie
 vid.controls=false
 zoom.hidden=movie
 fail.hidden=true
 $('#chapters').hidden=idx!==2
 const url=idx===2?'watch.html':'assets/'+(movie?m.file+'.mp4':m.poster+'.jpg')
 $('#source').href=url
 $('#source').textContent=movie?'单独播放 ↗':'查看原图 ↗'
 if(movie){
   vid.poster='assets/'+m.poster+'.jpg'
   if(idx===2){vid.removeAttribute('src');vid.load()}
   else if(vid.getAttribute('src')!==url || vid.error){vid.src=url;vid.load()}
   else if(vid.readyState)vid.currentTime=0
   vid.setAttribute('aria-label',m.name)
   fail.href=url
   play.querySelector('span').textContent=m.name+'　 /　 '+m.len
   play.setAttribute('aria-label','播放'+m.name)
 }else{
  zoom.firstElementChild.src=url
  zoom.firstElementChild.alt=m.name
 }
 $('#now').textContent=(idx+1)+' / '+media.length+'　'+m.name+(movie?'　'+m.len:'')
 const ts=all('#thumbs button')
 ts.forEach((e,k)=>{e.classList.toggle('active',k===idx);e.setAttribute('aria-pressed',k===idx)})
 thumbs.scrollLeft=ts[idx].offsetLeft-ts[0].offsetLeft-(thumbs.clientWidth-ts[0].clientWidth)/2
 $('.slider i').style.marginLeft=idx*71/(media.length-1)+'%'
}
function error(){
 if(idx>2)return
 play.hidden=true
 vid.controls=false
 fail.hidden=false
}
function start(t){
 vid.onloadedmetadata=null
 if(idx===2&&!releaseStream)releaseStream=mountGameplay(vid,t||0,error)
 if(typeof t==='number'){
   if(vid.readyState)vid.currentTime=t
   else vid.onloadedmetadata=()=>{vid.onloadedmetadata=null;vid.currentTime=t}
 }
 play.hidden=true
 vid.controls=true
 vid.play().catch(e=>{if(e.name!=='AbortError')error()})
}
function go(t){
 if(location.hash==='#cards'||location.hash==='#story')location.hash='media'
 if(idx!==2)show(2)
 start(t)
 $('.stage').scrollIntoView({block:'nearest'})
}
media.forEach((m,i)=>{
 const b=document.createElement('button')
 b.title=m.name
 b.setAttribute('aria-label',m.name)
 b.innerHTML='<img alt="" src="assets/tn-'+m.poster+'.jpg">'+(m.file?'<b>▶</b><small>'+m.len+'</small>':'')
 b.onclick=()=>show(i)
 thumbs.append(b)
 if(!m.file){
  const g=document.createElement('button')
  g.innerHTML='<img alt="" loading="lazy" src="assets/tn-'+m.poster+'.jpg"><span>'+m.name+'</span>'
  g.onclick=()=>loadImage('assets/'+m.poster+'.jpg',m.name+'　/　'+m.desc)
  $('#grid').append(g)
 }
})
times.forEach(([t,label])=>{
 const b=document.createElement('button')
 b.textContent=String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0')+'　'+label
 b.onclick=()=>go(t)
 $('#chapters div').append(b)
})
vid.ontimeupdate=()=>{if(idx===2)all('#chapters button').forEach((b,i)=>b.classList.toggle('current',vid.currentTime>=times[i][0]&&(!times[i+1]||vid.currentTime<times[i+1][0])))}
$('#feature').onclick=()=>show(0)
$('#short').onclick=()=>show(1)
$('#long').onclick=()=>show(2)
all('[data-time]').forEach(a=>a.onclick=e=>{e.preventDefault();go(+a.dataset.time)})
$('#next').onclick=()=>show(idx+1)
$('#prev').onclick=()=>show(idx-1)
play.onclick=()=>start(0)
zoom.onclick=()=>loadImage(zoom.firstElementChild.src,media[idx].name+'　/　'+media[idx].desc)
vid.onended=()=>show(idx)
vid.onerror=error
$('#close').onclick=()=>modal.close()
modal.onclick=e=>{if(e.target===modal)modal.close()}
all('[data-title]').forEach(b=>b.onclick=()=>loadImage(b.firstElementChild.src,b.dataset.title))
document.addEventListener('keydown',e=>{
 if(modal.open||e.target===vid||e.altKey||e.ctrlKey||e.metaKey)return
 if(['ArrowRight','ArrowLeft'].includes(e.key)&&$('.stage').getBoundingClientRect().bottom>0){
  e.preventDefault();show(idx+(e.key==='ArrowRight'?1:-1))
 }
})
let touch
$('.stage').addEventListener('touchstart',e=>{touch=e.touches[0]},{passive:true})
$('.stage').addEventListener('touchend',e=>{
 if(!touch||!vid.paused||vid.controls)return
 const dx=touch.clientX-e.changedTouches[0].clientX
 if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(touch.clientY-e.changedTouches[0].clientY))show(idx+Math.sign(dx))
},{passive:true})
for(const selector of ['.wish','#follow']){
 const buttons=all(selector),normal=buttons[0].textContent
 let state=false
 buttons.forEach(b=>b.onclick=()=>{state=!state;buttons.forEach(a=>{
 a.textContent=state?(selector==='.wish'?'✓ 已加入愿望单（模拟）':'✓ 已关注（模拟）'):normal
 a.setAttribute('aria-pressed',state)
 })})
}
const examples=[
 ['storm','一张牌，两个目标。','「递归风暴」会向随机敌人发起多次攻击。场上还剩两个人，第一击落在谁身上？','shot0',280.95],
 ['dice','押一次对子，还是把手牌留到下回合？','赌怪核心每回合开始时掷两枚骰子。掷出对子能多抽一张牌，还能提高这回合的伤害。','shot1',153.95],
 ['prism','少一张趁手的牌？把它拆开试试。','拖起「反冲装甲」，松手分光。原来的一张牌变成两张，接下来先护住自己，还是先出手？','shot4',433.75]
]
let ex=0,running=!matchMedia('(prefers-reduced-motion: reduce)').matches
function demo(i){
 ex=i
 const [file,title,text,still,t]=examples[i],img=$('.showcase img')
 img.src='assets/'+(running?file+'.gif':still+'.jpg')
 const btns=all('.mechanics button')
 img.alt=btns[i].textContent+(running?'实机动图':'实机截图')
 btns.forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
 $('#motion').textContent=running?'暂停动图':'播放动图'
 $('#note').innerHTML='<h3>'+title+'</h3><p>'+text+'</p><a class="jump" href="#media">查看对应实机　▶</a>'
 $('#note a').onclick=e=>{e.preventDefault();go(t)}
}
all('.mechanics button').forEach((b,i)=>b.onclick=()=>demo(i))
$('#motion').onclick=()=>{running=!running;demo(ex)}
window.addEventListener('pagehide',()=>vid.pause())
show(0);demo(0)
window.addEventListener('hashchange',()=>{if(['#cards','#story','#about','#shots','#gif','#early'].includes(location.hash))vid.pause()})

