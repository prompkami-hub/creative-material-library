'use strict';
const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s)),id=n=>films.find(f=>f.id==n);
const main=$('#main'),nav=$('#nav'),head=$('#header'),view=$('#viewer'),sheet=$('#sheet');
const query=new URLSearchParams(location.search);
let memory={};try{memory=JSON.parse(localStorage.getItem('pk-webdemo-1'))||{}}catch{}
let state={likes:[],saved:[],watch:{},comments:{},lang:'zh',prefs:[],rate:1,auto:true,...memory};
if(['en','zh'].includes(query.get('lang')))state.lang=query.get('lang');
function store(){try{localStorage.setItem('pk-webdemo-1',JSON.stringify(state))}catch{}}
const en=()=>state.lang==='en',tr=(c,e)=>en()?e:c,name=f=>tr(f.zh,f.en),desc=f=>tr(f.cn,f.us);
const genre=g=>en()?genEN[genres.indexOf(g)]:g;
const esc=x=>String(x).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const clock=s=>[Math.floor(s/60),Math.floor(s%60)].map(i=>String(i).padStart(2,'0')).join(':');
const icon=(i,size=22,fill=false)=>`<svg viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true" fill="${fill?'currentColor':'none'}" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.85"><path d="${paths[i]}"/></svg>`;
const btn=(a,txt,cls='',label='')=>`<button type="button" data-do="${a}" class="${cls}" ${label?'aria-label="'+label+'"':''}>${txt}</button>`;
const pill=(a,txt,on)=>btn(a,txt,'pill '+(on?'chosen':''));
const photo=(f,big=false)=>`<img draggable="false" class="cover ${f.shape}" alt="" src="${poster(f)}" ${big?'fetchpriority="high"':'loading="lazy"'} style="--pos:${f.pos*100}%">`;
const episodes=f=>films.filter(x=>x.series===f.series);
const meta=f=>f.tags.slice(0,2).map(genre).join(' · ');
const ep=f=>f.series===95?tr('第 '+(f.id-94)+' 集','Ep. '+(f.id-94)):tr('单集','Short');
let notice;
function toast(t){clearTimeout(notice);const el=$('#msg');(sheet.open?sheet:document.body).append(el);el.textContent=t;el.classList.add('show');notice=setTimeout(()=>el.classList.remove('show'),1900)}
let page='home',category='',shelf='saved',feature=0,offset=0,dialog='',player=null,video=null,queue=[],idx=0,muted=false,manual=false,backY=0;
let provider=-1;
const specials=[95,103,74,104], titles=films.filter(f=>f.id!==96).sort((a,b)=>priority(a)-priority(b));
function priority(f){if(f.id>=1000)return 1.5;const n=[95,44,128,103,39,74,129].indexOf(f.id);return n<0?100:n}
const liked=f=>state.likes.includes(f.id),saved=f=>state.saved.includes(f.series),historyList=()=>Object.keys(state.watch).map(id).filter(Boolean).sort((a,b)=>state.watch[b.id].when-state.watch[a.id].when);
function resume(f){
 const last=historyList().find(x=>x.series===f.series);
 if(last && state.watch[last.id].done) return last.id===95?id(96):id(f.series);
 return last||id(f.series)
}
const prog=f=>state.watch[f.id]?.done?0:state.watch[f.id]?.at||0;
function ranked(){
 const score=f=>f.tags.reduce((total,g)=>total+(state.prefs.includes(g)?6:0)+state.likes.filter(n=>id(n)?.tags.includes(g)).length+state.saved.filter(n=>id(n)?.tags.includes(g)).length,0);
 return titles.slice().sort((a,b)=>score(b)-score(a))
}
function chrome(){
 document.documentElement.lang=en()?'en':'zh-CN';
 document.title='PromptKami · '+tr('短剧场','Short dramas');
 const tabs=[['home','home','剧场','Theater'],['feed','reel','刷剧','Watch'],['shelf','save','追剧','Library'],['profile','user','我的','Profile']];
 nav.innerHTML=tabs.map(([a,i,c,e])=>btn(a,icon(i,23)+tr(c,e),page===a?'active':'')).join('');
 head.innerHTML=btn('home','<img src="mark.svg" alt="">PromptKami','brand')+`<div class="tools">${btn('search',icon('find')+'<span>'+tr('搜索短剧','Search dramas')+'</span>','search',tr('搜索','Search'))}${btn('history',icon('history',23),'',tr('观看历史','History'))}${btn('lang',en()?'中':'EN','lang',tr('英文版','Chinese'))}</div>`;
}
function follow(f,cls=''){
 const y=saved(f);
 return btn('save:'+f.series,icon(y?'tick':'plus',18)+tr(y?'已追剧':'追剧',y?'Saved':'Save'),cls+' follow '+(y?'isSaved':''));
}
function hero(){
 const f=id(specials[feature]),r=resume(f);
 return `<div id="heroPic" data-do="open:${r.id}">${photo(f,true)}</div>
 <div class="heroText">
 <div class="kicker"><i></i>${tr('本期主推','SPOTLIGHT')}<i></i></div>
 <h1>${name(f)}</h1>
 <div class="tags">${[...f.tags.map(genre),f.series===95?tr('全 2 集','2 episodes'):clock(f.d)].join('<b></b>')}</div>
 <p>${desc(f)}</p>
 <div class="cta">${btn('open:'+r.id,icon('play',17,true)+tr(prog(r)>1?'继续观看':'立即观看',prog(r)>1?'Resume':'Watch now'),'primary')}${follow(f)}</div></div>
 <div class="dots">${specials.map((a,i)=>btn('feature:'+i,'<i></i>',i===feature?'active':'',name(id(a)))).join('')}</div>`
}
function card(f,mode=''){
 const r=mode==='history'||mode==='likes'?f:resume(f);
 const history=state.watch[r.id],progress=history?.done?100:Math.min(100,prog(r)/r.d*100);
 const detail=mode==='history'?(history.done?tr('已看完','Finished'):tr('已看至 ','At ')+clock(history.at)):meta(f);
 const badge=f.series===95?tr('全2集','2 EP'):f.id===103||f.id===104?tr('新作','NEW'):'';
 return btn('open:'+r.id,`<div class="poster">${photo(f)}${badge?'<i class="badge">'+badge+'</i>':''}<span class="duration">${icon('play',10,true)}${f.series===95?ep(r):clock(f.d)}</span>${progress?'<div class="progress" style="width:'+progress+'%"></div>':''}</div><strong>${esc(name(f))}</strong><small>${detail}</small>`,'card')
}
const grid=(items,mode)=>`<div class="grid">${items.map(f=>card(f,mode)).join('')}</div>`;
const sec=(t,more='')=>`<div class="sectionTop"><h2>${t}</h2>${more}</div>`;
function filterRow(){return `<div class="chips">${['',...genres].map(g=>pill('filter:'+g,g?genre(g):tr('全部','All'),category===g)).join('')}</div>`}
function recommendations(){
 const scope=provider<0?titles:titles.filter(f=>f.ch===provider);
 const source='<div class="sources">'+[tr('全部','All'),...channels].map((v,i)=>btn('source:'+(i-1),v+' <span>'+(i?films.filter(f=>f.ch===i-1).length:films.length)+'</span>',provider===i-1?'picked':'')).join('')+'</div>';
 let items=ranked().filter(f=>scope.includes(f)&&(!category?provider!==-1||f.id!==specials[feature]:f.tags.includes(category)));
 const cut=offset%items.length;items=items.slice(cut).concat(items.slice(0,cut));
 return sec(tr('为你推荐','For you'),items.length>3?btn('shuffle',icon('swap',17)+tr('换一换','Shuffle'),'subtle'):'')+source+filterRow()+(items.length?grid(items.slice(0,6)):'<p class="foot">'+tr('该频道暂无此类作品','No matches on this channel')+'</p>')+
 (!category&&provider<0?`<section class="collections">${sec(tr('精选片单','Collections'))}<div class="pairs">${[['奇幻',75,'异世界来信','Other worlds'],['恋爱',41,'心动时差','Near misses'],['喜剧',42,'笑一下就好','Little laughs']].map(([tag,n,c,e])=>btn('collection:'+tag,photo(id(n))+'<div><strong>'+tr(c,e)+'</strong><small>'+tr('共 '+titles.filter(f=>f.tags.includes(tag)).length+' 部',genre(tag))+'</small></div>'+icon('play',18,true),'pair')).join('')}</div></section>${sec(tr('更多好剧','More to watch'))}${grid(items.slice(6))}`:grid(items.slice(6)))
}
function library(){
 const list=shelf==='history'?historyList():state[shelf].map(id).filter(Boolean);
 return `<div class="inner">${sec(tr('我的追剧','My library'),shelf==='history'&&list.length?btn('clearAsk',icon('trash',18)+tr('清空','Clear'),'subtle'):'')}
 <div class="chips">${[['saved','追剧','Saved'],['likes','喜欢','Liked'],['history','历史','History']].map(([k,c,e])=>pill('shelf:'+k,tr(c,e)+' '+(k==='history'?historyList():state[k]).length,shelf===k)).join('')}</div>
 ${list.length?grid(list,shelf):empty(tr('这里还没有短剧','Nothing here yet'))}</div>`
}
function empty(msg){return '<section class="empty">'+icon('reel',42)+'<h3>'+msg+'</h3>'+btn('home',tr('去剧场看看','Browse shows'),'primary')+'</section>'}
function prefChips(){return genres.map(g=>pill('pref:'+g,(state.prefs.includes(g)?'✓ ':'')+genre(g),state.prefs.includes(g))).join('')}
function profile(){
 const row=(i,x,a)=>btn(a,icon(i)+x+icon('right',18),'row');
 return `<section class="inner profile"><div class="identity"><img src="mark.svg" alt=""><div><h2>${tr('我的空间','My profile')}</h2><small>${tr('偏好与记录保存在本机','Preferences saved on this device')}</small></div></div>
 <div class="stats">${[['saved','追剧','Saved'],['likes','喜欢','Liked'],['history','看过','Watched']].map(([k,c,e])=>btn('shelf:'+k,'<strong>'+(k==='history'?historyList():state[k]).length+'</strong>'+tr(c,e))).join('')}</div>
 ${sec(tr('选剧偏好','My genres'))}<div class="chips prefs">${prefChips()}</div>
 ${sec(tr('创作与设置','Studio & settings'))}<div class="options">
 ${row('sparkle',tr('同款提示词与订阅','Prompt packs & plans'),'plans')}
 ${row('language',tr('界面语言 · 简体中文','Language · English'),'lang')}
 ${row('reel',tr('自动连播','Autoplay next')+'<i class="switch '+(state.auto?'on':'')+'"></i>','auto')}
 <a class="row" href="https://www.youtube.com/@promptkamiAI" target="_blank" rel="noopener">${icon('play')} YouTube · @promptkamiAI${icon('right',18)}</a><a class="row" href="https://www.youtube.com/@promptkami" target="_blank" rel="noopener">${icon('play')} YouTube · @promptkami${icon('right',18)}</a></div>
 <p class="foot">PromptKami · ${tr('AI 虚构短剧 · 预览版','AI fiction · Preview')}</p></section>`
}
function draw(){
 chrome();document.body.dataset.page=page;
 main.innerHTML=page==='home'?'<section id="hero">'+hero()+'</section><div id="discover">'+recommendations()+'</div>':page==='profile'?profile():library();
 if(page==='home')bindHero();
 scrollHeader()
}
function scrollHeader(){head.classList.toggle('solid',page!=='home'||scrollY>35)}
window.addEventListener('scroll',scrollHeader,{passive:true});
function go(p){page=p;draw();window.scrollTo(0,0)}
function changeFeature(i){
 feature=(i+specials.length)%specials.length;
 $('#hero').innerHTML=hero();$('#discover').innerHTML=recommendations()
}
function bindHero(){
 let sx=0,sy=0;
 const h=$('#hero');
 h.ontouchstart=e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY};
 h.ontouchend=e=>{const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;if(Math.abs(dx)>Math.max(38,Math.abs(dy)*1.3))changeFeature(feature+(dx<0?1:-1))}
}
function modal(type,title,body){
 const wasOpen=sheet.open;
 if(!wasOpen&&tube){sheet.dataset.resume=tube.api?.getPlayerState?.()===1?'1':'0';if(tube.ready)tube.api.pauseVideo()}
 if(!wasOpen&&video){sheet.dataset.resume=video.paused?'0':'1';video.pause()}
 document.body.append($('#msg'));dialog=type;
 sheet.innerHTML='<div class="sheetHead"><h2>'+title+'</h2>'+btn('dismiss',icon('close'),'x',tr('关闭','Close'))+'</div>'+body;
 if(!wasOpen)sheet.showModal();sheet.scrollTop=0;document.body.classList.add('locked')
}
function dismiss(restore=true){
 if(!sheet.open)return;
 document.body.append($('#msg'));sheet.close();sheet.replaceChildren();dialog='';if(!player)document.body.classList.remove('locked');
 if(restore&&sheet.dataset.resume==='1'&&!document.hidden){if(video)play();else if(tube?.ready)tube.api.playVideo()}sheet.dataset.resume=''
}
sheet.oncancel=e=>{e.preventDefault();dismiss()};
sheet.onclick=e=>{if(e.target===sheet){let b=sheet.getBoundingClientRect();if(e.clientY<b.top||e.clientX<b.left||e.clientX>b.right||e.clientY>b.bottom)dismiss()}};
function search(){
 modal('search',tr('搜索短剧','Search shows'),`<label class="input">${icon('find',19)}<input type="search" maxlength="50" placeholder="${tr('输入剧名、题材或故事关键词','Title, genre or keyword')}" autocomplete="off"></label><div id="results"></div>`);
 const field=$('#sheet input');
 function update(){const q=field.value.trim().toLowerCase();const results=titles.filter(f=>[f.zh,f.en,f.cn,f.us,f.original,f.yt,channels[f.ch],...f.tags,...f.tags.map(genre)].join(' ').toLowerCase().includes(q));$('#results').innerHTML=results.length?grid(results):'<p class="foot">'+tr('没搜到，试试其他关键词','No results. Try a different keyword.')+'</p>'}
 field.oninput=update;update();field.focus()
}
function plans(){
 const premium=player?.series===95;
 const example=premium?tr('天定相逢 · '+ep(player)+' · '+(player.id===95?40:51)+' 镜英文复刻指南','Fated to Meet Again · '+ep(player)+' · '+(player.id===95?40:51)+'-shot English guide'):tr('短剧免费观看。提示词包供创作者选购。','Watching is free. Prompt packs are optional.');
 modal('plans',tr('同款创作','Create the look'),`<p>${example}</p>
 <div class="plans">${[['免费体验','Free starter','$0','片段练习','Scene exercise'],['标准提示词包','Standard pack','$0.99','单次购买','One time'],['高级提示词包','Premium pack','$4.99','单次购买','One time'],['月度订阅','Monthly subscription','$8.99','每月 · 含标准与高级包','Per month · Both tiers']].map(([c,e,p,a,b])=>'<div><section>'+tr(c,e)+'<small>'+tr(a,b)+'</small></section><strong>'+p+'</strong></div>').join('')}</div>
 <p>${tr('预览版不收款。具体上架内容、原订阅价和下载权益沿用原站。','No checkout in this preview. Existing plans and access remain unchanged.')}</p>
 <a class="primary" href="https://promptkami.com/${premium?'#premium-0'+player.id:'#pack-library'}" target="_blank" rel="noopener">${tr('到原站查看提示词包','View packs on the original site')} ↗</a>`)
}
function commentList(){return (state.comments[player.id]||[]).map((c,i)=>'<article><small>'+tr('我 · 本机','Me · Local')+'</small><p>'+esc(c)+'</p>'+btn('delete:'+i,icon('trash',16),'x',tr('删除','Delete'))+'</article>').join('')||'<p class="foot">'+tr('还没有留言，写下你的第一条短评。','What did you think of this film?')+'</p>'}
function comments(){
 modal('comments',tr('短评','Comments'),`<div id="comments">${commentList()}</div><form class="input" id="note"><input maxlength="180" required autocomplete="off" placeholder="${tr('写短评 · 仅本机可见','Add a comment · Local only')}"><button>${tr('保存','Save')}</button></form>`);
 $('#note').onsubmit=e=>{e.preventDefault();const field=$('#note input'),s=field.value.trim();if(!s)return;(state.comments[player.id]??=[]).unshift(s);store();field.value='';$('#comments').innerHTML=commentList();field.blur()}
}
function options(){
 const related=episodes(player);
 const line=f=>btn('jump:'+f.id,photo(f)+'<div><strong>'+esc(name(f))+'</strong><small>'+ep(f)+' · '+clock(f.d)+'</small></div>'+icon('play',17,true),player.id===f.id?'ep now':'ep');
 modal('playlist',tr('选集与片单','Episodes & queue'),'<div class="chips prefs">'+btn('auto',tr('自动连播','Autoplay next')+'<i class="switch '+(state.auto?'on':'')+'"></i>','option')+'</div>'+related.map(line).join('')+sec(tr('更多短剧','More to watch'))+queue.map(id).filter(f=>f.series!==player.series&&f.id!==96).map(line).join(''))
}
function saveTime(done=false){
 if(!video||!player||(!done&&video.currentTime<.35))return;
 state.watch[player.id]={at:video.currentTime,done:done||video.ended||video.dataset.finished==="1",when:Date.now()};store()
}
function play(){
 if(!video||sheet.open||document.hidden)return;
 const v=video;v.play().catch(err=>{if(v!==video||err.name==='AbortError')return;if(!v.muted&&err.name==='NotAllowedError'){muted=true;v.muted=true;buttons();v.play().catch(()=>view.classList.add('paused'))}else view.classList.add('paused')})
}
function buttons(){
 if(tube)return tubeButtons();
 if(!player)return;
 const f=player,a=liked(f),b=saved(f);
 $('#sound').innerHTML=icon(muted?'mute':'speak');$('#sound').setAttribute('aria-label',muted?tr('打开声音','Sound on'):tr('静音','Mute'));
 $('#speed').textContent=state.rate+'×';
 $('#rail').innerHTML=btn('like',icon('heart',29,a)+tr(a?'已赞':'点赞',a?'Liked':'Like'),a?'red':'')+btn('save:'+f.series,icon('save',27,b)+tr(b?'已追':'追剧',b?'Saved':'Save'),b?'red':'')+btn('comments',icon('comment',27)+tr('评论','Talk'))+btn('share',icon('share',26)+tr('分享','Share'));
 $('#filmInfo').innerHTML='<h2>'+esc(name(f))+'</h2><small>'+meta(f)+' · '+(f.series===95?ep(f)+' / 2':tr('短片','Short'))+' · '+tr('AI 创作','AI fiction')+'</small>';
 $('#menu').innerHTML=btn('playlist',icon('list',19)+tr('选集','Queue'))+btn('plans',icon('sparkle',19)+tr('同款创作','Create'))+btn('clean',icon('full',18)+tr('清屏','Focus'))
}
function openFilm(n,list=ranked().flatMap(x=>episodes(x).map(f=>f.id))){
 if(sheet.open)dismiss(false);
 if(!player){backY=scrollY;history.pushState({watch:true},'',location.pathname+'?watch='+n);document.body.classList.add('watching','locked');view.hidden=false}
 queue=list;showFilm(n)
}
function showFilm(n,dir=0,replay=false){
 stopTube();if(video){saveTime();const old=video;video=null;old.pause();old.removeAttribute('src');old.load()}
 player=id(n);idx=queue.indexOf(player.id);if(idx<0){queue.unshift(player.id);idx=0}
 const f=player;history.replaceState({watch:true},'',location.pathname+'?watch='+f.id);
 if(f.yt)return showTube(f,dir);
 const clean=view.classList.contains('clean');
 view.className='loading paused'+(clean?' clean':'');
 view.innerHTML=`<div class="atmos" style="background-image:url(media/${f.id}.jpg)"></div><div class="stage" style="--enter:${dir*20}%">
 <video playsinline webkit-playsinline preload="auto" poster="media/${f.id}.jpg"></video>
 <button class="screen" data-do="toggle" aria-label="${tr('播放或暂停','Play or pause')}"><span>${icon('play',30,true)}</span></button>
 <div class="topline">${btn('leave',icon('left',25),'back',tr('返回','Back'))}<span>PromptKami</span><button data-do="sound" id="sound"></button><button data-do="speed" id="speed"></button></div>
 <div id="rail"></div><div class="under"><div id="filmInfo"></div><div class="timeline"><span id="now">00:00</span><input id="seek" type="range" min="0" max="${f.d}" value="0" step=".05" aria-label="${tr('进度','Position')}"><span id="end">${clock(f.d)}</span></div><div id="menu"></div></div>
 ${btn('clean',tr('退出清屏','Show controls'),'restore')}
 </div><div class="desk">${btn('previous',icon('left'),'',tr('上一部','Previous'))}${btn('next',icon('right'),'',tr('下一部','Next'))}</div>`;
 buttons();
 let v=video=$('video'),seek=$('#seek'),seeking=false,played=false,last=0;
 v.muted=muted;v.defaultPlaybackRate=v.playbackRate=state.rate;
 const pos=replay?0:prog(f);
 v.onloadedmetadata=()=>{if(video!==v)return;seek.max=v.duration;$('#end').textContent=clock(v.duration);if(pos>1&&pos<v.duration-1.5)v.currentTime=pos;v.playbackRate=state.rate};
 v.onplaying=()=>{if(v===video){view.classList.remove('loading','paused');played=true}};
 v.onwaiting=()=>{if(v===video)view.classList.add('loading')};
 v.onseeked=()=>{if(v!==video)return;view.classList.remove('loading');if(!v.paused&&state.auto&&f.series!==95&&v.duration-v.currentTime<1.85&&idx<queue.length-1&&!sheet.open&&!document.hidden){v.dataset.finished='1';step(1)}};
 v.onpause=()=>{if(v===video){view.classList.add('paused');view.classList.remove('loading');saveTime()}};
 v.onerror=()=>{if(v===video){view.classList.remove('loading');toast(tr('载入失败，点击重试','Load failed. Tap to retry.'))}};
 function bar(t){seek.value=t;seek.style.setProperty('--fill',100*t/Number(seek.max)+'%');$('#now').textContent=clock(t)}
 v.ontimeupdate=()=>{if(video!==v||seeking)return;bar(v.currentTime);
 // The source exports finish with two seconds of branding. Only skip this tail during autoplay.
 if(played&&!v.paused&&!v.seeking&&state.auto&&!sheet.open&&!document.hidden&&idx<queue.length-1&&f.series!==95&&v.duration-v.currentTime<=1.85){v.dataset.finished='1';step(1);return}
 if(played&&Date.now()-last>1400){last=Date.now();saveTime()}};
 seek.oninput=()=>{seeking=true;bar(Number(seek.value))};seek.onchange=()=>{seeking=false;v.currentTime=Number(seek.value)};
 v.onended=()=>{if(v!==video)return;view.classList.remove('loading');saveTime(true);if(state.auto&&!sheet.open&&!document.hidden&&idx<queue.length-1)step(1);else view.classList.add('paused')};
 v.src=[95,96].includes(Number(n))?'https://promptkami.com/videos/premium0'+n+'.mp4':'media/'+n+'.mp4';play();bindSwipe();
 if(dir===0&&!state.tip){toast(tr('上下滑动切换短剧','Swipe up or down for more'));state.tip=1;store()}
}
function step(d){
 if(!player||sheet.open)return;let n=queue[idx+d];
 if(!n)return toast(d<0?tr('已经是第一部','First in queue'):tr('已看至最后一部','End of queue'));
 showFilm(n,d)
}
function exit(){
 if(!player)return;if(sheet.open)dismiss(false);
 stopTube();saveTime();const v=video;video=null;player=null;if(v){v.pause();v.removeAttribute('src');v.load()}
 view.replaceChildren();view.hidden=true;view.className='';document.body.classList.remove('locked','watching');draw();scrollTo(0,backY)
}
window.onpopstate=()=>{if(player)exit();else if(history.state?.watch&&id(new URLSearchParams(location.search).get('watch')))openFilm(+new URLSearchParams(location.search).get('watch'))};
function bindSwipe(screen=$('.screen')){
 const stage=$('.stage');let first,skip=false;
 screen.onpointerdown=e=>{if(!e.isPrimary)return;ignoreTap=0;(e.target.closest('button')||screen).setPointerCapture(e.pointerId);skip=false;first=[e.clientX,e.clientY,performance.now()]};
 screen.onpointermove=e=>{if(!first)return;const dy=e.clientY-first[1];if(Math.abs(dy)>12){skip=true;stage.style.transform='translateY('+dy*.42+'px)'}};
 screen.onpointercancel=()=>{first=null;stage.style.transform=''};
 screen.onpointerup=e=>{if(!first)return;const dy=e.clientY-first[1],dx=e.clientX-first[0],dt=performance.now()-first[2];first=null;stage.style.transform='';
 if(Math.abs(dy)>Math.max(44,Math.abs(dx)*1.2)&& (Math.abs(dy)>74||dt<420)){ignoreTap=Date.now()+330;step(dy>0?-1:1)}else if(skip)ignoreTap=Date.now()+160};
}
let ignoreTap=0,wheel=0;
view.addEventListener('wheel',e=>{if(Math.abs(e.deltaY)>25&&Date.now()-wheel>680){wheel=Date.now();step(Math.sign(e.deltaY))}},{passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&tube?.ready){checkpoint();tube.api.pauseVideo()}if(document.hidden&&video){saveTime();video.pause()}});
window.addEventListener('pagehide',()=>tube?checkpoint():saveTime());
function toggleList(key,n){
 let a=state[key],i=a.indexOf(+n);if(i===-1)a.unshift(+n);else a.splice(i,1);store();return i===-1
}
async function action(raw,fromHero=false){
 if(tube&&Date.now()<ignoreTap&&['like','save','comments','share','plans','playlist'].includes(raw.split(':')[0]))return;
 const [a,b]=raw.split(':');const num=+b;
 switch(a){
 case 'lang':state.lang=tr('en','zh');store();draw();break;
 case 'home':case 'profile':case 'shelf':case 'history':
   if(sheet.open)dismiss();if(a==='home'){category='';provider=-1;offset=0}if(b||a==='history')shelf=b||'history';else if(a==='shelf')shelf='saved';go(a==='history'?'shelf':a);break;
 case 'feed':openFilm(ranked()[0].id);break;
 case 'open':if(page==='home'&&!sheet.open&&(provider>=0||category)&&!fromHero)openFilm(num,ranked().filter(f=>(provider<0||f.ch===provider)&&(!category||f.tags.includes(category))).flatMap(x=>episodes(x).map(z=>z.id)));else openFilm(num);break;
 case 'jump':dismiss(false);showFilm(num);break;
 case 'leave':if(history.state?.watch){exit();history.back()}else exit();break;
 case 'save':{
  const yes=toggleList('saved',num);if(player)buttons();else {draw()}
  toast(yes?tr('已加入追剧','Saved to your library'):tr('已取消追剧','Removed from library'));break}
 case 'like':toggleList('likes',player.id);buttons();break;
 case 'search':search();break;
 case 'feature':changeFeature(num);break;
 case 'collection':{const c=titles.filter(x=>x.tags.includes(b)).flatMap(f=>episodes(f).map(x=>x.id));openFilm(c[0],c);break}
 case 'shuffle':offset+=3;$('#discover').innerHTML=recommendations();break;
 case 'source':provider=num;offset=0;category='';$('#discover').innerHTML=recommendations();break;
 case 'filter':category=b;offset=0;$('#discover').innerHTML=recommendations();$('.chosen').scrollIntoView({block:'nearest',inline:'nearest'});break;
 case 'dismiss':dismiss();break;
 case 'pref':state.prefs=state.prefs.includes(b)?state.prefs.filter(x=>x!==b):state.prefs.concat(b);store();$('.prefs').innerHTML=prefChips();break;
 case 'clearAsk':modal('clear',tr('清空本机观看历史？','Clear history on this device?'),'<p>'+tr('追剧和喜欢会保留。','Saved titles and likes will stay.')+'</p>'+btn('clear',tr('确认清空','Clear history'),'primary'));break;
 case 'clear':state.watch={};store();dismiss();draw();break;
 case 'plans':plans();break;
 case 'comments':comments();break;
 case 'delete':state.comments[player.id].splice(num,1);store();$('#comments').innerHTML=commentList();break;
 case 'auto':state.auto=!state.auto;store();if(player)options();else draw();break;
 case 'playlist':options();break;
 case 'clean':view.classList.toggle('clean');break;
 case 'previous':step(-1);break;
 case 'next':step(1);break;
 case 'sound':if(tube){if(tube.ready){if(tube.api.isMuted())tube.api.unMute();else tube.api.mute()}break}video.muted=muted=!muted;buttons();break;
 case 'speed':modal('speed',tr('播放速度','Playback speed'),'<div class="chips prefs">'+[.75,1,1.25,1.5,2].map(x=>pill('rate:'+x,x+'×',x===state.rate)).join('')+'</div>');break;
 case 'rate':state.rate=num;video.playbackRate=num;store();buttons();dismiss();break;
 case 'toggle':if(tube){if(tube.ready){if(tube.api.getPlayerState()===1)tube.api.pauseVideo();else tube.api.playVideo()}break}if(Date.now()<ignoreTap)return;if(video.error)video.load();if(video.paused)play();else video.pause();break;
 case 'share':{
   const url=location.origin+location.pathname+'?watch='+player.id;
   const label=tr('分享这部短剧','Share this film');
   modal('share',label,'<p class="sharelink">'+url+'</p>'+btn('copy',tr('复制链接','Copy link'),'primary'));break}
 case 'copy':{const el=$('.sharelink');try{await navigator.clipboard.writeText(el.textContent)}catch{const r=document.createRange();r.selectNodeContents(el);getSelection().removeAllRanges();getSelection().addRange(r);if(!document.execCommand('copy'))return toast(tr('请长按链接复制','Long press to copy'))}dismiss();toast(tr('已复制','Copied'));break}
 }
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-do]');if(b)action(b.dataset.do,!!b.closest("#hero"))});
document.addEventListener('keydown',e=>{if(sheet.open||!player||e.target.matches('input,textarea'))return;
 const a={Escape:'leave',ArrowUp:'previous',ArrowDown:'next',' ':'toggle',m:'sound'}[e.key];if(a){e.preventDefault();action(a)}
});
draw();
if(id(query.get('watch'))){const n=+query.get('watch');history.replaceState(null,'',location.pathname);openFilm(n)}
