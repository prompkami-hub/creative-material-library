'use strict';
const host='https://prompkami-hub.github.io/creative-material-library/promptkami-demo/';
const $=(s,p=document)=>p.querySelector(s),feed=$('#feed'),sheet=$('#sheet');
const query=new URLSearchParams(location.search);
const key='pk-pocket-1';
let prefs={lang:'zh',liked:[],saved:[],notes:{},history:{},auto:true};
try{
 const own=localStorage.getItem(key);
 if(own)Object.assign(prefs,JSON.parse(own));
 else{
  const old=JSON.parse(localStorage.getItem('pk-webdemo-1')||'{}');
  if(old.lang)prefs.lang=old.lang;
  if(Array.isArray(old.likes))prefs.liked=old.likes;
  if(Array.isArray(old.saved))prefs.saved=old.saved;
  if(old.watch)prefs.history=old.watch;
  if(old.comments)prefs.notes=old.comments;
  if(old.auto===false)prefs.auto=false
 }
}catch{}
if(['zh','en'].includes(query.get('lang')))prefs.lang=query.get('lang');
const save=()=>{try{localStorage.setItem(key,JSON.stringify(prefs))}catch{}};
const tr=(c,e)=>prefs.lang==='en'?e:c;
const esc=x=>String(x).replace(/[&<>"']/g,s=>'&#'+s.charCodeAt(0)+';');
const title=f=>esc(tr(f.zh,f.en)),time=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const icon=(k,n=23,on=false)=>`<svg aria-hidden="true" viewBox="0 0 24 24" width="${n}" height="${n}" fill="${on?'currentColor':'none'}" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]}"/></svg>`;
const btn=(a,body,label,cls='')=>`<button type="button" data-a="${a}" class="${cls}" aria-label="${esc(label)}">${body}</button>`;
const ib=(a,i,l,cls='',n=23)=>btn(a,icon(i,n),l,cls);
genres.push('创意');genEN.push('Creative');
const genre=g=>esc(tr(g,genEN[genres.indexOf(g)]||g));
const channels=['@promptkamiAI','@promptkami'];
const find=id=>films.find(f=>f.id===Number(id));
films.forEach(f=>{f.img=host+'media/'+f.id+'.jpg';f.src=[95,96].includes(f.id)?'https://promptkami.com/videos/premium0'+f.id+'.mp4':host+'media/'+f.id+'.mp4'});
function merge(rows){
 for(const [id,yt,d,ch,original,zh,en,tags] of rows){
  if(!Number.isSafeInteger(id)||!/^[-\w]{11}$/.test(yt)||!Number.isFinite(d)||d<=0||![0,1].includes(ch))continue;
  let f=find(id);
  if(!f){
   if(!zh||!en||!Array.isArray(tags))continue;
   f={id,series:id,zh,en,tags};films.push(f)
  }
  Object.assign(f,{yt,d,ch,original});if(!f.src)f.img='https://i.ytimg.com/vi/'+yt+'/hqdefault.jpg'
 }
}
const order=[95,96,44,128,103,39,74,129,104,41,77,75,42,73,40];
const priority=f=>f.id>=1000?1.5:order.includes(f.id)?order.indexOf(f.id):200;
const cardImg=f=>`<img alt="" loading="lazy" src="${f.img}">`;
let list=[],now=-1,active=null,muted=true,more=null,scrollWait,notice,ytPromise,resume=false,route='all',filter='',channel=-1;
function toast(msg){
 let el=$('#toast');(sheet.open?sheet:document.body).append(el);el.textContent=msg;el.classList.add('on');clearTimeout(notice);notice=setTimeout(()=>el.classList.remove('on'),1700)
}
function api(){
 if(window.YT?.Player)return Promise.resolve();
 return ytPromise??=new Promise((yes,no)=>{
  const el=document.createElement('script');el.src='https://www.youtube.com/iframe_api';window.onYouTubeIframeAPIReady=()=>yes();el.onerror=()=>{ytPromise=null;el.remove();no()};document.head.append(el)
 })
}
function checkpoint(done=false){
 const a=active;if(!a||a.done)return;
 const pos=a.video?.currentTime||a.api?.getCurrentTime?.()||0;
 if(!done&&pos<.5)return;
 a.done=done;prefs.history[a.f.id]={at:done?0:pos,when:Date.now(),done};save()
}
function pause(){active?.video?.pause();active?.api?.pauseVideo?.()}
function play(){
 const a=active;if(!a||sheet.open||document.hidden)return;
 if(a.video)a.video.play().catch(()=>{if(a!==active)return;if(!a.video.muted){muted=a.video.muted=true;sound();a.video.play().catch(()=>a.page.classList.add('paused'))}else a.page.classList.add('paused')});
 else a.api?.playVideo?.()
}
function next(d=1){
 const n=now+d;if(n<0||n>=list.length)return toast(tr('已到片单边界','End of the list'));
 feed.scrollTo({top:n*feed.clientHeight,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
}
function ended(a){
 if(active!==a||sheet.open||document.hidden)return;
 checkpoint(true);if(prefs.auto&&now<list.length-1)next();else a.page.classList.add('paused')
}
function drop(){
 const a=active;if(!a)return;checkpoint();active=null;clearTimeout(a.timeout);clearInterval(a.interval);
 if(a.video){a.video.pause();a.video.removeAttribute('src');a.video.load()}
 a.api?.destroy();a.page.replaceChildren();a.page.className='slide'
}
function tools(f){
 const likes=prefs.liked.includes(f.id),saved=prefs.saved.includes(f.series);
 return [['like','heart',tr('喜欢','Like'),likes],['save','save',tr('收藏','Save'),saved],['talk','comment',tr('评论','Talk')],['share','share',tr('分享','Share')]].map(([k,i,label,on])=>btn(k,icon(i,26,on)+'<span>'+label+'</span>',label,on?'hot':'')).join('')
}
function header(){
 return `<header>${btn('settings','<img src="mark.svg" alt="">',tr('我的设置','Settings'),'logo')}
 <nav>${btn('feed',tr('推荐','For you'),'For you','focus')}${btn('all',tr('剧场','Explore'),tr('剧场','Explore'))}${btn('saved',tr('追剧','Library'),tr('追剧','Library'))}</nav>
 ${ib('search','find',tr('搜索','Search'))}</header>`
}
function start(n){
 if(n===now||!list[n])return;
 drop();now=n;
 const f=list[n],page=feed.children[n],tube=!!f.yt;
 const a=active={f,page};history.replaceState(null,'',location.pathname+'?watch='+f.id);
 for(const bit of feed.children)if(Math.abs(+bit.dataset.i-n)>1)bit.style.backgroundImage='';
 for(const k of [n-1,n,n+1])if(list[k])feed.children[k].style.backgroundImage='url("'+list[k].img+'")';
 $('#wash').style.backgroundImage='url("'+f.img+'")';
 const pos=prefs.history[f.id]?.at||0;
 page.className='slide '+(tube?'tube':'native');
 page.innerHTML=header()+`<div class="picture">${tube?'<div id="frame"></div>':'<video playsinline webkit-playsinline preload="auto" poster="'+f.img+'"></video><div class="shade"></div>'+ib('play','play',tr('播放','Play'),'center',34)}</div>
 <footer>
 <div class="info">
 ${tube?'<a target="_blank" rel="noopener" href="https://www.youtube.com/watch?v='+f.yt+'">YouTube · '+channels[f.ch]+' ↗</a>':'<div class="by"><i></i> PROMPTKAMI <b>✦</b> '+f.tags.slice(0,2).map(genre).join(' · ')+'</div>'}
 <h1>${title(f)}</h1>
 ${!tube?'<p>'+esc(tr(f.cn,f.us))+'</p>':''}</div>
 <div class="rail">${tools(f)}</div>
 ${tube?'<div class="ytNav">'+ib('prev','left',tr('上一部','Previous'))+ib('next','right',tr('下一部','Next'))+'</div>':`<div class="strip">
 ${btn('episodes',icon('list',17)+tr(f.series===95?'选集 · 第 '+(f.id-94)+' / 2 集':'选集与片单',f.series===95?'Ep. '+(f.id-94)+' of 2':'Play queue')+icon('right',13),tr('选集','Queue'),'episodes')}
 ${ib('settings','sparkle',tr('同款创作与设置','Create & settings'))}
 ${ib('sound',muted?'mute':'speak',tr('声音','Audio'),'sound')}</div>
 <div class="progress"><input type="range" min="0" max="${f.d}" value="0" step=".05" aria-label="${tr('进度','Position')}"><small>0:00 / ${time(f.d)}</small></div>`}
 </footer>`;
 const box=$('.picture',page);
 function fail(){
  if(a!==active||a.failed)return;a.failed=true;clearTimeout(a.timeout);a.api?.destroy();a.api=null;
  box.innerHTML='<div class="error">'+tr('暂时无法加载','Playback unavailable')+(tube?'<a target="_blank" rel="noopener" href="https://www.youtube.com/watch?v='+f.yt+'">YouTube ↗</a>':'')+btn('retry',tr('重试','Retry'),'Retry')+btn('next',tr('下一部','Next'),'Next')+'</div>'
 }
 if(tube){
  a.timeout=setTimeout(fail,19000);
  api().then(()=>{
   if(active!==a||a.failed)return;
   a.api=new YT.Player('frame',{width:'100%',height:'100%',videoId:f.yt,playerVars:{playsinline:1,rel:0,origin:location.origin,start:Math.floor(pos)},events:{
    onReady:e=>{if(active!==a||a.failed)return;clearTimeout(a.timeout);e.target.getIframe().title=tr(f.zh,f.en);if(muted)e.target.mute();play()},
    onStateChange:e=>{if(active!==a||a.failed)return;
     if(e.data===0)ended(a);
     if(e.data===1){a.done=false;if(sheet.open||document.hidden)pause()}
     if(e.data===2)checkpoint()
    },
    onAutoplayBlocked:e=>{if(a!==active||a.blocked)return;a.blocked=true;e.target.mute();play()},
    onError:fail
   }})
  }).catch(fail)
 }else{
  const v=a.video=$('video',page),seek=$('input',page);let seeking=false;
  v.defaultMuted=v.muted=muted;
  v.onloadedmetadata=()=>{if(active!==a)return;seek.max=v.duration;if(pos>1&&pos<v.duration-1)v.currentTime=pos};
  v.onplaying=()=>{if(active!==a)return;if(document.hidden||sheet.open)return v.pause();page.classList.remove('paused');v.classList.add('started');a.done=false};
  v.onpause=()=>{if(a===active){page.classList.add('paused');checkpoint()}};
  v.onended=()=>ended(a);v.onerror=fail;
  const update=t=>{seek.style.setProperty('--at',100*t/seek.max+'%');$('.progress small',page).textContent=time(t)+' / '+time(+seek.max)};
  v.ontimeupdate=()=>{if(active===a&&!seeking){seek.value=v.currentTime;update(v.currentTime);page.classList.toggle('watching',v.currentTime>.25)}};
  seek.oninput=()=>{seeking=true;update(+seek.value)};seek.onchange=()=>{seeking=false;v.currentTime=+seek.value};
  v.onclick=()=>v.paused?play():v.pause();v.src=f.src;sound();play()
 }
 a.interval=setInterval(()=>checkpoint(),2500)
}
function sound(){
 const b=$('.sound');if(!b)return;b.innerHTML=icon(muted?'mute':'speak');b.setAttribute('aria-label',muted?tr('打开声音','Unmute'):tr('静音','Mute'))
}
function settle(){
 const n=Math.round(feed.scrollTop/feed.clientHeight);
 if(Math.abs(feed.scrollTop-feed.clientHeight*n)<3)start(n)
}
feed.addEventListener('scroll',()=>{clearTimeout(scrollWait);scrollWait=setTimeout(settle,95)},{passive:true});
feed.addEventListener('scrollend',settle);
new ResizeObserver(()=>{if(now>=0)feed.scrollTop=now*feed.clientHeight}).observe(feed);
function jump(id,items){
 if(sheet.open)dismiss(false);
 if(items){
  drop();now=-1;list=items;
  feed.innerHTML=items.map((f,i)=>'<section class="slide" data-i="'+i+'"></section>').join('');
 }
 let n=list.findIndex(x=>x.id===+id);
 if(n<0)return jump(id,films);
 feed.scrollTop=n*feed.clientHeight;start(n)
}
function modal(label,html){
 if(!sheet.open){
  resume=active?.video?!active.video.paused:active?.api?.getPlayerState?.()===1;
  pause()
 }
 document.body.append($('#toast'));
 sheet.innerHTML='<div class="cap"><h2>'+label+'</h2>'+ib('close','close',tr('关闭','Close'))+'</div>'+html;
 if(!sheet.open)sheet.showModal();sheet.scrollTop=0
}
function dismiss(again=true){document.body.append($('#toast'));sheet.close();if(again&&resume)play()}
sheet.oncancel=e=>{e.preventDefault();dismiss()};
sheet.onclick=e=>{if(e.target===sheet&&e.clientY<sheet.getBoundingClientRect().top)dismiss()};
function chips(choices,sel,a){
 return '<div class="chips">'+choices.map(([v,l])=>btn(a+':'+v,l,l,sel==v?'selected':'')).join('')+'</div>'
}
function catalog(which,reset=true){
 route=which;if(reset){filter='';channel=-1}
 let browse=['search','all'].includes(which),queue=which==='episodes';
 let label=browse?tr('短剧场','Explore'):queue?tr('选集与片单','Play queue'):tr('我的追剧','My library');
 modal(label,(browse?'<label>'+icon('find',18)+'<input type="search" autocomplete="off" placeholder="'+tr('输入剧名、题材或频道','Title, genre, channel')+'"></label>'+chips([[-1,tr('全部','All')+' '+films.length],...channels.map((c,i)=>[i,c])],channel,'channel')+chips([['',tr('全部题材','All genres')],...genres.map(g=>[g,genre(g)])],filter,'filter'):queue?'':chips([['saved',tr('收藏','Saved')],['liked',tr('喜欢','Liked')],['history',tr('观看历史','History')]],which,'tab'))+'<div id="grid"></div>');
 const input=$('input',sheet);
 function results(){
  let q=input?.value.trim().toLowerCase()||'';
  more=browse?films.filter(f=>(channel===-1||f.ch===channel)&&(!filter||f.tags.includes(filter))&&[f.zh,f.en,f.original,channels[f.ch],...f.tags,...f.tags.map(genre)].join(' ').toLowerCase().includes(q)):queue?list:which==='history'?Object.keys(prefs.history).map(find).filter(Boolean).sort((x,y)=>prefs.history[y.id].when-prefs.history[x.id].when):prefs[which].map(find).filter(Boolean);
  $('#grid').innerHTML=more.map(f=>btn('watch:'+f.id,'<div class="pic">'+cardImg(f)+'<em>'+time(f.d)+'</em></div><strong>'+title(f)+'</strong><small>'+(f.series===95?tr('第 '+(f.id-94)+' 集','Ep. '+(f.id-94)):f.tags.slice(0,2).map(genre).join(' · '))+'</small>',tr(f.zh,f.en),active.f===f?'current':'')).join('')||'<p>'+tr('这里还没有作品','No results yet')+'</p>'
 }
 results();if(input){input.oninput=results;if(which==='search')input.focus()}
 if(queue)$('.current',sheet)?.scrollIntoView({block:'center'})
}
function settings(){
 let row=(k,i,l,v='')=>btn(k,icon(i,21)+l+'<span>'+v+'</span>'+icon('right',16),l,'row');
 modal(tr('我的空间','My space'),row('history','history',tr('观看历史','Watch history'))+row('episodes','list',tr('选集与片单','Play queue'),(now+1)+' / '+list.length)+row('lang','language',tr('界面语言','Language'),tr('English','简体中文'))+row('auto','reel',tr('自动连播','Autoplay'),prefs.auto?tr('开启','On'):tr('关闭','Off'))+row('plans','sparkle',tr('同款提示词与订阅','Prompt packs & plans'))+'<p class="sub">PromptKami · '+tr('收藏、评论和历史记录保存在此设备','Library, comments and history stay on this device')+'</p>')
}
function talk(){
 const notes=prefs.notes[active.f.id]??=[];
 modal(tr('短评','Comments'),'<form><input required maxlength="200" placeholder="'+tr('写下你的短评，仅本机可见','Comment on this device')+'"><button>'+tr('保存','Save')+'</button></form>'+notes.map((n,i)=>'<article>'+esc(n)+ib('del:'+i,'trash',tr('删除','Delete'))+'</article>').join(''));
 $('form',sheet).onsubmit=e=>{e.preventDefault();let note=$('input',sheet).value.trim();if(note){notes.unshift(note);save();talk()}}
}
document.addEventListener('click',async e=>{
 const hit=e.target.closest('[data-a]');if(!hit||!active)return;
 let [k,v]=hit.dataset.a.split(':'),f=active.f;
 switch(k){
  case 'all':case 'saved':case 'search':case 'history':case 'episodes':catalog(k);break;
  case 'filter':case 'channel':{let term=$('input',sheet).value;if(k==='filter')filter=v;else channel=+v;catalog('all',false);$('input',sheet).value=term;$('input',sheet).oninput();for(let b of sheet.querySelectorAll('.selected'))b.scrollIntoView({block:'nearest',inline:'nearest'});break}
  case 'tab':catalog(v);break;
  case 'feed':if(list!==films)jump(f.id,films);else catalog('episodes');break;
  case 'watch':jump(v,route==='episodes'?null:['all','search'].includes(route)&&more.length>1?more:films);break;
  case 'next':next();break;
  case 'prev':next(-1);break;
  case 'close':dismiss();break;
  case 'retry':{const n=now;now=-1;start(n);break}
  case 'sound':muted=!muted;active.video.muted=muted;sound();break;
  case 'play':play();break;
  case 'save':case 'like':{
   const fav=k==='save',arr=fav?prefs.saved:prefs.liked,id=fav?f.series:f.id,i=arr.indexOf(id);
   if(i<0)arr.unshift(id);else arr.splice(i,1);save();$('.rail').innerHTML=tools(f);
   if(fav&&!f.yt)toast(i<0?tr('已加入追剧','Saved to library'):tr('已取消收藏','Removed'));break
  }
  case 'settings':settings();break;
  case 'auto':prefs.auto=!prefs.auto;save();settings();break;
  case 'lang':prefs.lang=tr('en','zh');save();document.documentElement.lang=prefs.lang;dismiss(false);jump(f.id,list);break;
  case 'plans':modal(tr('同款创作','Prompt packs'),'<p>'+tr('免费观看。标准提示词包 $0.99，高级包 $4.99，月度订阅 $8.99。测试站不收款。','Watch for free. Standard $0.99 · Premium $4.99 · Monthly $8.99. No checkout in this preview.')+'</p><a class="primary" target="_blank" rel="noopener" href="https://promptkami.com/'+(f.series===95?'#premium-0'+f.id:'#pack-library')+'">'+tr('前往官网查看','View packs on PromptKami')+' ↗</a>');break;
  case 'talk':talk();break;
  case 'del':prefs.notes[f.id].splice(+v,1);save();talk();break;
  case 'share':{let url=location.href;try{if(navigator.share)return await navigator.share({title:tr(f.zh,f.en),url})}catch(err){if(err.name==='AbortError')return}modal(tr('分享短剧','Share'),'<p>'+esc(url)+'</p>'+btn('copy',tr('复制链接','Copy link'),'Copy','primary'));break}
  case 'copy':try{await navigator.clipboard.writeText(location.href);toast(tr('链接已复制','Copied'))}catch{toast(tr('请长按链接复制','Long press the link to copy'))}break
 }
});
document.addEventListener('keydown',e=>{
 if(sheet.open||e.target.matches('input,button,a'))return;
 if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();next(e.key==='ArrowUp'?-1:1)}
 if(e.key===' '&&active?.video){e.preventDefault();active.video.paused?play():pause()}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden){checkpoint();pause()}});
window.addEventListener('pagehide',()=>{checkpoint();pause()});
async function init(){
 document.documentElement.lang=prefs.lang;
 let rows=streams;
 try{
  const res=await fetch(host+'library.js',{cache:'no-cache',signal:AbortSignal.timeout(2300)});
  const data=(await res.text()).trim();
  if(res.ok&&data.startsWith('const streams=')&&data.endsWith(';')){
   const update=JSON.parse(data.slice(14,-1));if(Array.isArray(update)&&update.length>=60&&update.every(x=>Array.isArray(x)))rows=update
  }
 }catch{}
 merge(rows);films.sort((x,y)=>priority(x)-priority(y));
 $('#arrows').innerHTML=ib('prev','left',tr('上一部','Previous'))+ib('next','right',tr('下一部','Next'));
 jump(find(query.get('watch'))?.id||95,films)
}
init()
