'use strict';
const $=q=>document.querySelector(q), root=$('#app'),stage=$('#stage'), screenBox=$('#screen'),panel=$('#panel'),page=$('#page'),sheet=$('#sheet'), tabs=$('#tabs');
const media='https://prompkami-hub.github.io/creative-material-library/promptkami-demo/';
const qp=new URLSearchParams(location.search), key='pk-fusion-1', langs=['zh','en','ja','ko','es'];
const pref={lang:langs.indexOf(navigator.language.slice(0,2)),saved:[],like:[],history:{},auto:true,seen:false};
try{Object.assign(pref,JSON.parse(localStorage.getItem(key)||'{}'))}catch{}
let lang=langs.indexOf(qp.get('lang'));if(lang<0)lang=Math.max(0,pref.lang);
const save=()=>{try{localStorage.setItem(key,JSON.stringify(pref))}catch{}};
const L=(...xs)=>xs[lang]||xs[1]||xs[0], esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const words={
loading:'正在加载…|Loading…|読み込み中…|불러오는 중…|Cargando…',tapPlay:'轻点画面播放|Tap video to play|タップして再生|탭하여 재생|Toca para reproducir',
explore:'剧场|Explore|劇場|극장|Explorar',watch:'刷剧|Watch|視聴|시청|Ver',saved:'追剧|Library|ライブラリ|보관함|Biblioteca',me:'我的|Profile|マイページ|내 정보|Perfil',
all:'推荐|For you|おすすめ|추천|Para ti',love:'爱情|Love|恋愛|로맨스|Amor',revenge:'复仇|Revenge|復讐|복수|Venganza',fantasy:'奇幻|Fantasy|幻想|판타지|Fantasía',fun:'喜剧|Comedy|コメディ|코미디|Comedia',young:'青春|Youth|青春|청춘|Juventud',
episodes:'选集|Episodes|エピソード|회차|Episodios',ep:'集|Ep.|話|화|Ep.',search:'搜索剧名、编号或关键词|Search title, number or keyword|作品名・番号を検索|제목 또는 번호 검색|Buscar título o número',close:'关闭|Close|閉じる|닫기|Cerrar',empty:'这里暂时没有内容|Nothing here yet|まだありません|아직 없어요|Aún no hay nada',
play:'播放|Play|再生|재생|Ver',pause:'暂停|Pause|一時停止|일시 정지|Pausa',sound:'声音|Audio|音声|소리|Audio',next:'下一部|Next|次の作品|다음|Siguiente',prev:'上一部|Previous|前の作品|이전|Anterior',
save:'收藏|Save|保存|저장|Guardar',liked:'喜欢|Likes|いいね|좋아요|Me gusta',later:'已收藏|Saved|保存済み|저장됨|Guardado',history:'观看历史|History|履歴|시청 기록|Historial',resume:'继续观看|Resume|続きを見る|이어보기|Continuar',auto:'自动连播|Autoplay|自動再生|자동 재생|Reproducción automática',language:'界面语言|Language|言語|언어|Idioma',spot:'本期主推|Spotlight|注目作品|주목할 작품|Destacada',more:'更多好剧|Discover|作品一覧|둘러보기|Descubre',
hint:'上下换剧 · 左右换集|Swipe up for dramas · Left for episodes|上下で作品・左右で話を変更|상하로 작품 · 좌우로 회차|Vertical para series · Horizontal para episodios',single:'单集|Standalone|全1話|단편|Único',free:'免费|Free|無料|무료|Gratis',plans:'VIP 与金币|VIP & coins|VIP・コイン|VIP 및 코인|VIP y monedas',unlock:'解锁本集|Unlock episode|この話を解放|회차 잠금 해제|Desbloquear',trial:'测试版不收款，不会扣币|Preview only · No payments or coin use|デモ版・課金なし|데모 · 결제 없음|Demo sin cobros',coins:'金币|coins|コイン|코인|monedas',month:'月|mo|月|월|mes',retry:'重试|Retry|再試行|다시 시도|Reintentar',
lock:'前 2 集免费 · 之后每集 1 币，VIP 畅看|First 2 free · Then 1 coin per episode or VIP|最初の2話無料・以降1話1コインまたはVIP|첫 2화 무료 · 이후 1코인 또는 VIP|2 episodios gratis · Después 1 moneda por episodio o VIP',
vip:'全站畅看 · 下载全部提示词包|Unlimited episodes & all prompt packs|全話見放題・全プロンプト|모든 회차 및 프롬프트|Series y paquetes de prompts ilimitados',
device:'收藏和历史仅保存在此浏览器|Saved on this browser only|このブラウザにのみ保存|이 브라우저에만 저장|Solo en este navegador',
failed:'播放暂不可用|Playback unavailable|再生できません|재생 불가|No se puede reproducir',share:'分享|Share|共有|공유|Compartir',copy:'复制链接|Copy link|リンクをコピー|링크 복사|Copiar enlace',copied:'已复制|Copied|コピー済み|복사됨|Copiado',
original:'原生控制|Player controls|操作|컨트롤|Controles',swipe:'滑动模式|Swipe mode|スワイプ|스와이프|Deslizar',end:'已到本剧边界|No more episodes|ここまでです|다른 회차 없음|No hay más episodios'
};
const t=k=>L(...words[k].split('|')), cats=['love','revenge','fantasy','fun','young'];
Object.assign(paths,{pause:'M8 5v14M16 5v14',lock:'M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5zM12 15v2',up:'m5 15 7-7 7 7',down:'m5 9 7 7 7-7',crown:'M3 6l5 5 4-7 4 7 5-5-2 12H5ZM6 21h12'});
const ico=(k,n=22,on=false)=>'<svg aria-hidden="true" viewBox="0 0 24 24" width="'+n+'" height="'+n+'" stroke="currentColor" stroke-width="'+(k==='pause'?4:1.8)+'" fill="'+(on?'currentColor':'none')+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>';
const b=(a,html,label='',cls='')=>'<button data-a="'+esc(a)+'" class="'+cls+'" '+(label?'aria-label="'+esc(label)+'"':'')+'>'+html+'</button>';
const ib=(a,i,l,c='',on=false)=>b(a,ico(i,22,on),l,c);
const logo='<span class="brand"><img src="mark.svg" alt="">PromptKami</span>';
const series=shows.slice(),byId=k=>series.find(d=>d.k===k),name=d=>esc(L(...d.n)),story=d=>esc(L(...d.s));
const art=d=>d.img||'https://i.ytimg.com/vi/'+d.e[0][0]+'/hqdefault.jpg';
const img=(d,loading='lazy')=>'<img loading="'+loading+'" alt="" src="'+art(d)+'">';
const thumb=(d,i)=>d.img?media+'media/'+d.e[i][2]+'.jpg':'https://i.ytimg.com/vi/'+d.e[i][0]+'/hqdefault.jpg';
const time=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const ep=(d,i)=>d.e.length===1?t('single'):L('第 '+(i+1)+' 集','Ep. '+(i+1),(i+1)+' 話',(i+1)+' 화','Ep. '+(i+1))+' / '+d.e.length;
const chip=(d)=>d.e.length===1?t('single'):L('全 '+d.e.length+' 集',d.e.length+' eps',d.e.length+' 話',d.e.length+' 화',d.e.length+' eps');
const locked=(i,d=active?.d)=>!d?.source&&i>=2;
let indexByBB={},dict={},active,cat=-1,watchList,muted=true,tab='watch',lib='history',prevTab='',filter=-1,autoTimer,hintTimer,toastTimer,apiPromise,returnPlay=false,direct=false;
function build(rows){
 const map=new Map(rows.map(r=>[r[0],r]));
 for(const d of shows)d.e.forEach((p,i)=>{
  let r=map.get(p[2]);if(r){p[0]=r[1];p[1]=['@promptkamiAI','@promptkami'][r[3]];p[3]=r[2];p[4]=[r[5],r[6]];dict[p[2]]=r;indexByBB[p[2]]=[d,i]}
 });
 const known=new Set(shows.flatMap(d=>d.e.map(p=>p[0])));
 for(const r of rows)if(!known.has(r[1])&&!indexByBB[r[0]]){
  const d={k:'bb'+r[0],n:[r[5],r[6]],s:[r[5],r[4]],cat:Math.max(0,['恋爱','复仇','奇幻','喜剧','青春'].findIndex(g=>r[7]?.includes(g))),e:[[r[1],['@promptkamiAI','@promptkami'][r[3]],r[0],r[2]]]};
  indexByBB[r[0]]=[d,0];dict[r[0]]=r;series.push(d)
 }
 for(let f of films.filter(f=>[95,103,74,104].includes(f.id)&&!map.has(f.id))){
  const d={k:'pk'+f.id,n:[f.zh,f.en],s:[f.cn,f.us],cat:f.id===95?0:2,img:media+'media/'+f.id+'.jpg',e:[]};
  for(const a of films.filter(x=>x.series===f.series&&!map.has(x.id))){indexByBB[a.id]=[d,d.e.length];d.e.push(['','PromptKami',a.id,a.d,null,a.id===95||a.id===96?'https://promptkami.com/videos/premium0'+a.id+'.mp4':media+'media/'+a.id+'.mp4'])}
  series.push(d)
 }
 series.push(...channelShows);
 const order=['pk95','coupleB','mbtiLove','pk103','yt_jToXAKe5Igw','yt_Ojt7s4Y0EkE','hiddenHeiress','pk74','rivalCoach','pk104','ancientRomanceAI'];
 const rank=d=>order.includes(d.k)?order.indexOf(d.k):d.k.startsWith('bb')?9:10;
 series.sort((a,b)=>rank(a)-rank(b));watchList=series;
}
const chosen=new Map();
const rec=d=>pref.history[d.k],last=d=>Math.min(chosen.get(d.k)??rec(d)?.ep??0,d.source?d.e.length-1:1,d.e.length-1);
function toast(msg){let el=$('#toast');(sheet.open?sheet:document.body).append(el);el.textContent=msg;el.classList.add('on');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('on'),1800)}
function url(d,i){return location.origin+location.pathname+'?watch='+encodeURIComponent(d.e[i][2]||d.k)+'&ep='+(i+1)+'&lang='+langs[lang]}
function syncURL(){
 if(tab==='explore'&&sourceId)history.replaceState(null,'',sourceURL());
 else if(active)history.replaceState(null,'',url(active.d,active.i))
}
function renderTabs(){
 document.documentElement.lang=langs[lang];
 tabs.innerHTML=['explore','watch','saved','me'].map((k,i)=>b(k,ico(['reel','play','save','user'][i],21,k===tab&&i===1)+'<span>'+t(k)+'</span>',t(k),k===tab?'active':'')).join('')
}
function category(sel,a){return '<div class="chips">'+['all',...cats].map((k,i)=>b(a+':'+(i-1),t(k),'',sel===i-1?'sel':'')).join('')+'</div>'}
function actionRow(){
 const d=active.d,on=pref.saved.includes(d.k),like=pref.like.includes(d.k);
 return ib('like','heart',t('liked'),like?'hot':'',like)+ib('save','save',t(on?'later':'save'),on?'hot':'',on)+ib('share','share',t('share'))
}
function head(){
 const {d,i,item}=active;
 $('#top').innerHTML=category(cat,'cat')+ib('search','find',t('search'));
 const sel=$('#top .sel');if(sel)sel.parentElement.scrollLeft=Math.max(0,sel.offsetLeft-sel.parentElement.clientWidth/2+sel.clientWidth/2);
 const title=item[4]?.[0]?esc(L(...item[4])):'';
 panel.innerHTML='<div class="info">'+b('episodes','<strong>'+name(d)+ico('right',15)+'</strong><small>'+ep(d,i)+(title?' · '+title:'')+'</small>','','title')+'<div class="tools">'+actionRow()+'</div></div>'+
 (item[7]?originalLink(item):locked(i)?b('plans',ico('lock',17)+t('unlock'),'','unlock'):'<div class="ctrl">'+ib('toggle','play',t('play'))+'<input aria-label="Seek" type="range" min="0" max="'+(item[3]||100)+'" step=".05" value="0"><small>0:00</small>'+ib('audio',muted?'mute':'speak',t('sound'))+ib('episodes','list',t('episodes'))+'</div>')+
 '<div id="guide"></div>';
 renderDesk();
}
const desktop=matchMedia('(min-width:900px)'),desk=$('#desk');

// Both layouts use the same episode order, access rules and selection action.
function episodeButtons(d,i,wide=false){
 return d.e.map((_,j)=>{
  const paid=locked(j,d),current=i===j,price=d.source?(d.e[j][7]?sourceStatus(d.e[j]):'YouTube'):paid?ico('lock',13)+' $0.99':t('free');
  if(!wide)return b('ep:'+j,'<b>'+(j+1)+'</b>'+price,ep(d,j),current?'now':'');
  const title=ep(d,j)+' · '+(paid?t('unlock'):price);
  const label=d.e.length<=2?ep(d,j).split(' / ')[0]:j+1;
  return '<button data-a="ep:'+j+'" aria-label="'+esc(title)+'" title="'+esc(title)+'"'+
   (current?' aria-current="step"':'')+'>'+
   (current&&!paid?ico('play',12,true):'')+'<b>'+label+'</b>'+
   (paid?ico('lock',12):'<span>'+price+'</span>')+'</button>'
 }).join('')
}

function revealEpisode(focus=false){
 const current=desk.querySelector('[aria-current]');
 if(!current||!current.offsetWidth)return;
 if(focus)current.focus({preventScroll:true});
 current.scrollIntoView({block:'nearest',inline:'nearest'})
}

function renderDesk(){
 listSize.disconnect();
 if(!desktop.matches||!active){desk.replaceChildren();return}
 const {d,i}=active,oldList=desk.querySelector('.desk-list');
 const same=desk.dataset.id===d.k,offset=same&&oldList?oldList.scrollTop:0;
 const focus=oldList?.contains(document.activeElement);
 const start=watchList.indexOf(d)+1;
 const recommendations=watchList.slice(start).concat(watchList.slice(0,start-1)).slice(0,3);
 desk.dataset.id=d.k;
 desk.innerHTML='<div class="dbtn">'+logo+ib('prev','up',t('prev'))+ib('next','down',t('next'))+'</div>'+
  (d.source?b('source:'+d.source,esc(channelSources[d.source].name)+ico('right',15),'','source-credit'):'')+
  '<h1>'+name(d)+'</h1><p>'+(d.source?esc(d.e[i][4][0]):story(d))+'</p>'+
  '<section class="picker"><h2>'+t('episodes')+' <small>'+chip(d)+'</small></h2>'+
  '<div class="desk-list'+(d.e.length<=2?' short':'')+'" role="group" aria-label="'+t('episodes')+'">'+
  episodeButtons(d,i,true)+'</div>'+(locked(2,d)&&d.e.length>2?'<small class="terms">'+t('lock')+'</small>':'')+'</section>'+
  (recommendations.length?'<section class="related"><h2>'+t('more')+b('explore',t('explore')+ico('right',15))+'</h2>'+
  '<div class="dgrid">'+recommendations.map(x=>card(x)).join('')+'</div></section>':'');
 for(const btn of desk.querySelectorAll('.dbtn button'))btn.title=btn.getAttribute('aria-label');
 if(!same)desk.scrollTop=0;
 const list=desk.querySelector('.desk-list');
 list.scrollTop=offset;
 listSize.observe(list);
 revealEpisode(focus)
}

// A shorter desktop window can move the selected episode outside the visible rows.
const listSize=new ResizeObserver(()=>revealEpisode());
desktop.addEventListener('change',()=>{
 if(desktop.matches&&sheet.open&&sheet.querySelector('.eps'))close();
 renderDesk()
});

function updateGuide(){
 let a=active;if(!a)return;
 const el=$('#guide');if(!el)return;
 if(a.status==='tap'){el.innerHTML=b('toggle',ico('play',14,true)+t('tapPlay'),'','tapplay');return}
 if(!pref.seen&&!a.d.source){el.innerHTML=ico('swap',14)+t('hint');clearTimeout(hintTimer);hintTimer=setTimeout(()=>{pref.seen=true;save();updateGuide()},4800);return}
 el.innerHTML=(!a.item[0]||locked(a.i))?'<span>PromptKami · '+t(cats[a.d.cat])+'</span>':'<a href="https://www.youtube.com/watch?v='+a.item[0]+'" target="_blank" rel="noopener">YouTube · '+esc(a.item[1])+' ↗</a>'+(a.d.source?b('source:'+a.d.source,esc(channelSources[a.d.source].name)):'')+(a.item[7]?'':b('direct',t(direct?'swipe':'original')));
}

function getAPI(){
 if(window.YT?.Player)return Promise.resolve();
 if(!apiPromise)apiPromise=new Promise((ok,no)=>{const el=document.createElement('script');el.src='https://www.youtube.com/iframe_api';window.onYouTubeIframeAPIReady=ok;el.onerror=()=>{apiPromise=null;el.remove();no()};document.head.append(el)});
 return apiPromise
}
const matchesVideo=a=>!a?.y||a.y.getVideoData?.()?.video_id===a.item[0];
const pos=a=>a.v?.currentTime||(matchesVideo(a)&&a.y?.getCurrentTime?.())||0;
const running=a=>a?.v?!a.v.paused:matchesVideo(a)&&a?.y?.getPlayerState?.()===1;
function checkpoint(done=false){
 let a=active;if(!a||a.done||locked(a.i)||!a.started)return;
 let at=pos(a);if(!done&&at<.4)return;
 let h=rec(a.d)||{times:{}};h.ep=a.i;h.at=Date.now();h.times[a.i]=done?0:at;h.done=done;pref.history[a.d.k]=h;a.done=done;save()
}
function allowed(a){return a===active&&tab==='watch'&&!sheet.open&&!document.hidden&&!locked(a.i)&&!a.failed}
function status(a,kind=''){
 if(a!==active||a.status===kind)return;
 a.status=kind;
 const ctrl=$('.ctrl');if(!ctrl)return;
 ctrl.dataset.state=kind;
 const btn=ctrl.querySelector('[data-a=toggle]');
 btn.title=kind==='loading'?t('loading'):kind==='tap'?t('tapPlay'):'';
 if(kind==='tap')btn.setAttribute('aria-label',t('tapPlay'));
 updateGuide();
}
function pause(manual=false){
 const a=active;if(!a)return;
 if(manual)a.wants=false;
 clearTimeout(a.check);status(a);a.v?.pause();a.y?.pauseVideo?.()
}
function ensurePlayback(a){
 clearTimeout(a.check);
 if(!allowed(a)||!a.wants||a.done)return;
 if(a.started&&running(a)){status(a);return}
 const state=a.y?.getPlayerState?.();
 if(state===3||!a.ready||a.v&&!a.v.paused){
  if(performance.now()-a.attemptAt>16000)return fail(a);
  a.check=setTimeout(()=>ensurePlayback(a),950);return
 }
 if(!a.retried){
  a.retried=true;
  if(!muted){muted=true;if(a.v)a.v.muted=true;else a.y?.mute?.()}
  requestPlay(a);return
 }
 status(a,'tap')
}
function requestPlay(a){
 if(!allowed(a)||!a.wants)return;
 clearTimeout(a.check);
 a.check=setTimeout(()=>ensurePlayback(a),1350);
 if(a.v){
  a.v.play().catch(err=>{
   if(!allowed(a)||!a.wants||err.name==='AbortError')return;
   if(!a.v.muted){a.v.muted=muted=true;a.retried=true;requestPlay(a)}
   else{a.v.style.opacity=1;clearTimeout(a.check);status(a,'tap')}
  })
 }else if(a.ready)a.y?.playVideo?.()
}
function play(a=active){
 if(!a||!allowed(a))return;
 a.wants=true;a.done=false;a.retried=false;a.attemptAt=performance.now();
 if(!a.started||!running(a))status(a,'loading');
 requestPlay(a)
}
function release(reuse=false){
 if(!active)return;checkpoint();let a=active;active=null;clearTimeout(autoTimer);clearTimeout(a.timeout);clearTimeout(a.check);clearInterval(a.timer);
 if(a.v){a.v.pause();a.v.removeAttribute('src');a.v.load()}
 if(reuse)return a.y;
 a.y?.destroy?.();screenBox.replaceChildren()
}
function refresh(){
 let a=active;if(!a||locked(a.i)||a.failed)return;
 let seek=$('.ctrl input');if(!seek)return;
 let d=a.v?.duration||a.y?.getDuration?.()||a.item[3]||0,p=pos(a);
 if(!a.seeking&&d){seek.max=d;seek.value=p;seek.style.setProperty('--p',100*p/d+'%');$('.ctrl small').textContent=time(p)}
 let isPlaying=running(a);
 if(isPlaying!==a.playing){a.playing=isPlaying;let btn=$('[data-a=toggle]');btn.innerHTML=ico(isPlaying?'pause':'play',18,true);btn.setAttribute('aria-label',t(isPlaying?'pause':'play'))}
 if(a.wasMuted!==muted){a.wasMuted=muted;$('[data-a=audio]').innerHTML=ico(muted?'mute':'speak',21)}
}
function finish(a){
 if(!allowed(a)||a.done)return;checkpoint(true);a.wants=false;clearTimeout(a.check);status(a);
 if(pref.auto)autoTimer=setTimeout(()=>{if(allowed(a)&&a.done)go(a.i+1<a.d.e.length?'x':'y',1)},320)
}
function fail(a){
 if(a!==active||a.failed)return;status(a);a.failed=true;a.wants=false;clearTimeout(a.check);clearInterval(a.timer);a.v?.pause();direct=false;clearTimeout(a.timeout);a.y?.destroy?.();a.y=null;screenBox.className='failed';
 screenBox.innerHTML='<div>'+t('failed')+'<br>'+(a.d.source?originalLink(a.item):'')+b('retry',t('retry'))+b('next',t('next'))+'</div>'
}
function started(a){
 if(active!==a||a.failed)return;
 if(!allowed(a)||!a.wants){pause();return}
 clearTimeout(a.timeout);clearTimeout(a.check);a.started=true;a.done=false;status(a);refresh()
}
function onPlayerReady(e){
 let a=active;if(!a||a.y!==e.target)return;
 a.ready=true;e.target.getIframe().title=L(...a.d.n);
 if(muted)e.target.mute();else e.target.unMute();
 if(allowed(a)&&a.wants)play(a);else pause()
}
function onPlayerChange(e){
 const a=active;
 if(!a||a.y!==e.target||!matchesVideo(a)||e.data!==e.target.getPlayerState())return;
 if(e.data===1){if(direct&&allowed(a))a.wants=true;started(a)}
 if(e.data===0&&a.started)finish(a);
 if(e.data===2){
  checkpoint();
  if(direct&&a.started&&allowed(a))a.wants=false;
 }
 refresh()
}
function onBlocked(e){
 const a=active;if(!a||a.y!==e.target||!allowed(a)||!a.wants||running(a))return;
 if(a.retried){clearTimeout(a.check);status(a,'tap');return}
 a.retried=true;a.y.mute();muted=true;requestPlay(a)
}
function loadPlayer(a,player){
 const p=a.item,at=rec(a.d)?.times[a.i]||0;
 a.wants=true;a.attemptAt=performance.now();status(a,'loading');
 a.timeout=setTimeout(()=>{if(!a.ready)fail(a)},16000);
 if(p[5]){
  const v=a.v=document.createElement('video');v.style.opacity=0;v.addEventListener('playing',()=>v.style.opacity=1);v.playsInline=true;v.setAttribute('webkit-playsinline','');v.defaultMuted=v.muted=muted;
  v.poster=thumb(a.d,a.i);v.preload='auto';screenBox.append(v);
  v.onloadedmetadata=()=>{a.ready=true;if(at&&at<v.duration-1)v.currentTime=at};
  v.onplaying=()=>started(a);v.onended=()=>finish(a);v.onerror=()=>{if(v.hasAttribute('src'))fail(a)};
  v.src=p[5];play(a)
 }else if(player){
  // Keep the initialized player in the gesture handler for consecutive YouTube clips.
  a.y=player;a.ready=true;player.getIframe().title=L(...a.d.n);
  if(muted)player.mute();else player.unMute();
  player.loadVideoById({videoId:p[0],startSeconds:at});
  a.check=setTimeout(()=>ensurePlayback(a),1350)
 }else{
  screenBox.innerHTML='<div id="movie"></div>';
  getAPI().then(()=>{
   if(active!==a||a.failed)return;
   a.y=new YT.Player('movie',{width:'100%',height:'100%',videoId:p[0],playerVars:{origin:location.origin,playsinline:1,controls:direct?1:0,rel:0,start:Math.floor(at),mute:muted?1:0,autoplay:muted&&allowed(a)?1:0},events:{
    onReady:onPlayerReady,onStateChange:onPlayerChange,onAutoplayBlocked:onBlocked,
    onError:e=>{if(active?.y===e.target)fail(active)}
   }})
  }).catch(()=>fail(a))
 }
 let n=0;a.timer=setInterval(()=>{if(active!==a)return;refresh();if(++n%8===0)checkpoint()},250)
}
function show(d,i=last(d),keep=false){
 clearDrag();
 if(!d||!d.e[i])return;
 if(!locked(i,d))chosen.set(d.k,i);
 const reuse=!keep&&!direct&&!locked(i,d)&&!d.e[i][7]&&d.e[i][0]&&active?.ready&&active.y&&!active.failed&&allowed(active)&&active.item[0]!==d.e[i][0];
 const player=release(reuse);if(!keep)direct=false;
 if(!watchList.includes(d)){watchList=series;cat=-1}
 const item=d.e[i],a=active={d,i,item};
 stage.dataset.show=d.k;stage.dataset.episode=i+1;
 screenBox.className=(item[5]?'native':'youtube')+(direct?' direct':'');
 screenBox.style.backgroundImage='url("'+thumb(d,i)+'")';
 $('#wash').style.backgroundImage='url("'+thumb(d,i)+'")';
 syncURL();head();updateGuide();
 if(item[7])externalNotice(a);
 else if(locked(i,d)){
  screenBox.className='locked';screenBox.innerHTML='<div class="gate">'+ico('lock',26)+'<h2>'+name(d)+'</h2><b>'+ep(d,i)+'</b><p>'+t('lock')+'</p><small>'+t('hint')+'</small></div>'
 }else loadPlayer(a,player);
 const pre=new Image();pre.src=art(watchList[(watchList.indexOf(d)+1)%watchList.length])
}
function target(axis,step){
 const {d,i}=active;
 if(axis==='x')return d.e[i+step]?[d,i+step]:null;
 const next=watchList[(watchList.indexOf(d)+step+watchList.length)%watchList.length];return [next,last(next)]
}
function go(axis,step){
 const to=target(axis,step);if(!to)return toast(t('end'));
 pref.seen=true;save();show(...to);
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)screenBox.animate([{transform:'translate'+axis.toUpperCase()+'('+step*18+'%)',opacity:.4},{transform:'none',opacity:1}],{duration:205,easing:'ease-out'})
}
function toggle(){if(active?.failed)return show(active.d,active.i);if(running(active)&&active.started){checkpoint();pause(true)}else play()}
// A short tap immediately following a fast flick may not synthesize a click on mobile.
for(const bar of [panel,$('#top'),tabs]){
let tapStart;
bar.addEventListener('touchstart',e=>{
 const btn=e.target.closest('button');const pt=e.touches[0];
 tapStart=btn&&e.touches.length===1?{btn,x:pt.clientX,y:pt.clientY,when:Date.now()}:null
},{passive:true});
bar.addEventListener('touchcancel',()=>tapStart=null);
bar.addEventListener('touchend',e=>{
 const s=tapStart;tapStart=null;if(!s||!e.cancelable||!s.btn.isConnected)return;
 const pt=e.changedTouches[0];
 if(Math.hypot(pt.clientX-s.x,pt.clientY-s.y)>12||Date.now()-s.when>550)return;
 e.preventDefault();s.btn.click()
},{passive:false});
}
let drag,guard=0;
const zone=$('#viewport'),peek=$('#peek');
function clearDrag(){drag=null;screenBox.style.transform='';peek.style.display='none'}
zone.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0||e.target.closest('button,a,input')||direct||sheet.open)return;
 clearDrag();drag={x:e.clientX,y:e.clientY,start:performance.now(),id:e.pointerId,a:active};
 zone.setPointerCapture(e.pointerId)
};
zone.onpointermove=e=>{
 const g=drag;if(!g||e.pointerId!==g.id||g.a!==active)return;
 const x=e.clientX-g.x,y=e.clientY-g.y;
 if(!g.axis&&Math.max(Math.abs(x),Math.abs(y))>14)g.axis=Math.abs(y)>=Math.abs(x)*.88?'y':'x';
 if(!g.axis)return;
 const vert=g.axis==='y',delta=vert?y:x,step=delta>0?-1:1;
 const to=target(g.axis,step),size=vert?zone.clientHeight:zone.clientWidth;
 const off=Math.max(-size,Math.min(size,to?delta:delta*.17)),move=v=>'translate'+g.axis.toUpperCase()+'('+v+'px)';
 screenBox.style.transform=move(off);
 if(!to){peek.style.display='none';return}
 if(step!==g.step){g.step=step;peek.style.backgroundImage='url("'+thumb(...to)+'")';peek.innerHTML='<span>'+name(to[0])+' · '+ep(...to)+'</span>'}
 peek.style.display='grid';peek.style.transform=move(off+step*size)
};
zone.onpointerup=e=>{
 const g=drag;if(!g||e.pointerId!==g.id)return;
 const dx=e.clientX-g.x,dy=e.clientY-g.y,dist=Math.max(Math.abs(dx),Math.abs(dy)),dt=performance.now()-g.start;
 clearDrag();if(g.a!==active)return;
 if(dist<9&&!g.axis){if(!locked(active.i)&&dt<500)toggle();return}
 const axis=g.axis||(Math.abs(dx)>Math.abs(dy)?'x':'y'),dd=axis==='x'?dx:dy;
 if(Math.abs(dd)>=(dt<280?28:54))go(axis,dd<0?1:-1)
};
zone.onpointercancel=zone.onlostpointercapture=clearDrag;
zone.onwheel=e=>{if(direct||sheet.open||e.ctrlKey)return;e.preventDefault();const h=Math.abs(e.deltaX)>Math.abs(e.deltaY),delta=h?e.deltaX:e.deltaY;if(Math.abs(delta)<7||Date.now()<guard)return;guard=Date.now()+520;go(h?'x':'y',delta>0?1:-1)};
panel.oninput=e=>{if(e.target.type==='range'){active.seeking=true;e.target.style.setProperty('--p',100*e.target.value/e.target.max+'%');$('.ctrl small').textContent=time(+e.target.value)}};
panel.onchange=e=>{if(e.target.type==='range'){const p=+e.target.value;if(active.v)active.v.currentTime=p;else active.y?.seekTo?.(p,true);active.seeking=false;refresh()}};
function card(d,hist=false){
 let i=last(d),h=rec(d),p=h?.times[i]||0;
 return b('open:'+d.k,'<span class="tile">'+img(d)+'<em>'+(hist?time(p):chip(d))+'</em></span><strong>'+name(d)+'</strong><small>'+t(cats[d.cat])+(h?' · '+ep(d,i):'')+'</small>','','card')
}
function grid(ds,hist=false){return ds.length?'<div class="grid">'+ds.map(d=>card(d,hist)).join('')+'</div>':'<p class="empty">'+t('empty')+'</p>'}
function mast(){return '<div class="mast">'+logo+ib('search','find',t('search'))+ib('history','history',t('history'))+b('language',['中','EN','日','한','ES'][lang])+'</div>'}
function renderPage(){
 const hist=series.filter(rec).sort((a,b)=>rec(b).at-rec(a).at);
 let html=mast();
 if(tab==='explore'&&sourceId){html+=channelPage()}
 else if(tab==='explore'){
  const d=series[0];html+='<div class="hero">'+img(d,'eager')+'<div><small>✦　'+t('spot')+'</small><h1>'+name(d)+'</h1><p>'+story(d)+'</p>'+b('open:'+d.k,ico('play',16,true)+t(rec(d)?'resume':'play'),'','cta')+'</div></div>'+channelLinks()+category(filter,'filter')+grid(series.filter(x=>filter<0||x.cat===filter))
 }else if(tab==='saved'){
  const ids=lib==='history'?hist:pref[lib==='liked'?'like':'saved'].map(byId).filter(Boolean);
  html+='<h2>'+t('saved')+'</h2><div class="chips">'+['history','later','liked'].map(k=>b('lib:'+k,t(k),'',lib===k?'sel':'')).join('')+'</div>'+grid(ids,lib==='history')
 }else{
  html+='<h2>'+t('me')+'</h2><div class="vip">'+ico('crown',29)+'<h2>'+t('plans')+'</h2><p>'+t('vip')+'</p>'+b('plans','VIP · $8.99 / '+t('month')+ico('right',17),'','cta')+'</div>';
  for(const [k,i,val] of [['history','history',hist.length],['saved','save',pref.saved.length],['language','language',langs[lang].toUpperCase()],['auto','reel',pref.auto?'● ON':'○ OFF']])html+=b(k,ico(i)+t(k)+'<span>'+val+'</span>'+ico('right',16),'','row');
  html+='<p class="empty">'+t('device')+'<br>'+t('trial')+'</p>'
 }
 page.innerHTML=html;
 if(tab==='explore'&&sourceId){
  channelContents();
  $('.channel-tools input').oninput=e=>{sourceQuery=e.target.value;channelContents()};
  syncURL()
 }
}
function navigate(k,d,i){
 if(tab==='explore'&&sourceId&&k!=='explore')sourceScroll=page.scrollTop;
 if(sheet.open)close(false);if(tab==='watch'){checkpoint();pause()}
 tab=k;page.hidden=k==='watch';$('#watch').hidden=!page.hidden;renderTabs();
 if(page.hidden){if(d)show(d,i);else if(!active)show(series[0]);else{syncURL();play();revealEpisode()}}
 else{renderPage();page.scrollTop=k==='explore'&&sourceId?sourceScroll:0;
  if(k==='explore'&&!sourceId)history.replaceState(null,'',location.pathname+'?lang='+langs[lang])
 }
}
function modal(title,html){
 if(!sheet.open){returnPlay=!!active?.wants;checkpoint();pause()}
 document.body.append($('#toast'));sheet.innerHTML='<div class="cap"><h2>'+title+'</h2>'+ib('close','close',t('close'))+'</div>'+html;if(!sheet.open)sheet.showModal();sheet.scrollTop=0
}
function close(resume=true){document.body.append($('#toast'));sheet.close();if(resume&&returnPlay)play()}
function episodes(){
 if(desktop.matches)return revealEpisode(true);
 let {d,i}=active;
 modal(name(d),'<p>'+story(d)+'</p><div class="eps">'+episodeButtons(d,i)+'</div>'+(locked(2,d)&&d.e.length>2?'<p>'+t('lock')+'</p>':'')+'<h3>'+t('more')+'</h3>'+grid(watchList.filter(x=>x!==d).slice(0,6)))
}
function plans(){
 modal(t('plans'),'<p>'+t('lock')+'</p><div class="vip">'+ico('crown',24)+'<h2>VIP · $8.99 / '+t('month')+'</h2><p>'+t('vip')+'</p></div><div class="row">1 '+L('金币','coin','コイン','코인','moneda')+'<span>$0.99</span></div><div class="row">8 '+t('coins')+'<span>$4.99</span></div><p>'+t('trial')+'</p><a class="site" target="_blank" rel="noopener" href="https://promptkami.com/">PromptKami.com ↗</a>')
}
function search(){
 modal(t('explore'),'<input type="search" placeholder="'+t('search')+'" maxlength="100"><div id="hits"></div>');
 const field=sheet.querySelector('input[type=search]');
 field.oninput=()=>{
  const q=field.value.toLowerCase().trim(),out=$('#hits');
  if(!q){out.innerHTML=grid(series);return}
  const result=[];
  for(let d of series){
   if(d.source){
    const whole=matchesSource(d,q);
    d.e.forEach((p,i)=>{
     if(!whole&&!(p[0]+' '+p[4][0]).toLowerCase().includes(q))return;
     result.push(b('open:'+d.k+':'+i,'<img loading="lazy" alt="" src="'+thumb(d,i)+'"><span><b>'+name(d)+' · '+ep(d,i)+'</b><small>'+esc(channelSources[d.source].name)+' · '+esc(p[4][0])+'</small></span>'+ico('play',17),'','result'))
    });continue
   }
   const n=d.e.findIndex(p=>p[2]&&(String(p[2])===q.replace(/^#?0*/,'')||dict[p[2]]?.slice(4,7).join(' ').toLowerCase().includes(q)));
   if(n<0&&![...d.n,...d.s,t(cats[d.cat]),...d.e.map(p=>p[1])].join(' ').toLowerCase().includes(q))continue;
   const i=n>=0?n:last(d),p=d.e[i],label=n>=0&&dict[p[2]]?esc(L(...dict[p[2]].slice(5,7))):name(d);
   result.push(b('open:'+d.k+':'+i,'<img loading="lazy" alt="" src="'+thumb(d,i)+'">'+'<span><b>'+label+'</b><small>'+(n>=0?name(d)+' · ':'')+ep(d,i)+'</small></span>'+ico(locked(i)?'lock':'play',17),'','result'))
  }
  out.innerHTML=result.join('')||'<p class="empty">'+t('empty')+'</p>'
 };field.oninput();field.focus()
}

sheet.oncancel=e=>{e.preventDefault();close()};
document.addEventListener('click',async e=>{
 if(e.target===sheet&&e.clientY<sheet.getBoundingClientRect().top)return close();
 let el=e.target.closest('[data-a]');if(!el)return;
 const [k,v,j]=el.dataset.a.split(':'),a=active,d=a?.d;
 switch(k){
 case 'watch':case 'explore':case 'saved':case 'me':if(k==='saved')lib='later';navigate(k);break;
 case 'history':lib='history';navigate('saved');break;
 case 'lib':lib=v;renderPage();break;
 case 'filter':filter=+v;renderPage();break;
 case 'search':search();break;
 case 'source':showSource(v);break;
 case 'view':sourceMode=v;sourceScroll=0;renderPage();page.scrollTop=0;break;
 case 'open':{
  const pick=byId(v);
  if(tab==='explore'&&sourceId&&pick.source===sourceId){cat=-1;watchList=fromSource(sourceId)}
  else if(tab==='explore'&&filter>=0&&pick.cat===filter){cat=filter;watchList=series.filter(x=>x.cat===cat)}
  else if(tab==='explore'){cat=-1;watchList=series}
  navigate('watch',pick,j==null?undefined:+j);break
 }
 case 'cat':cat=+v;watchList=series.filter(x=>cat<0||x.cat===cat);if(!watchList.includes(d))show(watchList[0]);else{head();a.playing=a.wasMuted=undefined;refresh();updateGuide()}$('#top .sel').scrollIntoView({block:'nearest',inline:'nearest'});break;
 case 'episodes':episodes();break;
 case 'ep':
  if(sheet.open)close(false);
  else if(+v===a.i)return;
  show(d,+v);break;
 
 case 'toggle':toggle();break;
 case 'retry':show(d,a.i);break;
 case 'direct':direct=!direct;show(d,a.i,true);break;
 case 'prev':case 'next':go('y',k==='next'?1:-1);break;
 case 'audio':muted=!muted;if(a.v)a.v.muted=muted;else if(muted)a.y?.mute?.();else a.y?.unMute?.();if(!muted)play();refresh();break;
 case 'like':case 'save':{
  const list=pref[k==='like'?'like':'saved'],idx=list.indexOf(d.k);
  if(idx<0)list.unshift(d.k);else list.splice(idx,1);save();$('.tools').innerHTML=actionRow();break
 }
 case 'share':{
  try{if(navigator.share)return await navigator.share({title:L(...d.n),url:url(d,a.i)})}catch(err){if(err.name==='AbortError')break}
  modal(t('share'),'<p>'+esc(url(d,a.i))+'</p>'+b('copy',t('copy'),'','cta'));break
 }
 case 'copy':try{await navigator.clipboard.writeText(url(d,a.i));toast(t('copied'))}catch{}break;
 case 'plans':plans();break;
 case 'language':modal(t('language'),['简体中文','English','日本語','한국어','Español'].map((n,i)=>b('lang:'+i,n+(lang===i?ico('tick'):''),'','row')).join(''));break;
 case 'lang':lang=pref.lang=+v;save();close(false);renderPage();renderTabs();syncURL();if(active){head();active.playing=active.wasMuted=undefined;refresh();updateGuide()}break;
 case 'auto':pref.auto=!pref.auto;save();renderPage();break;
 case 'close':close();break
 }
});
document.addEventListener('keydown',e=>{
 if(sheet.open||tab!=='watch'||e.target.matches('input,textarea')||!active)return;
 const k=e.key;
 if(e.target.closest('.desk-list')&&k.startsWith('Arrow')){
  e.preventDefault();
  const list=e.target.parentElement,cols=getComputedStyle(list).gridTemplateColumns.split(' ').length;
  const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-cols,ArrowDown:cols}[k];
  list.children[Array.from(list.children).indexOf(e.target)+delta]?.focus();return
 }
 if(k.startsWith('Arrow')){e.preventDefault();go(['ArrowDown','ArrowUp'].includes(k)?'y':'x',['ArrowUp','ArrowLeft'].includes(k)?-1:1)}
 if(k===' '&&!e.target.matches('button')){e.preventDefault();toggle()}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden){checkpoint();pause();clearDrag()}else if(active?.wants)play()});
window.addEventListener('pagehide',()=>{checkpoint();pause()});
window.addEventListener('pageshow',e=>{if(e.persisted&&active?.wants)play()});
async function init(){
 getAPI().catch(()=>{});let rows=streams;
 try{
  let res=await fetch(media+'library.js',{cache:'no-cache',signal:AbortSignal.timeout(1400)});
  let content=(await res.text()).trim();
  if(res.ok&&content.startsWith('const streams=')&&content.endsWith(';')){
   let r=JSON.parse(content.slice(14,-1));
   if(Array.isArray(r)&&r.length>=60&&r.every(p=>Array.isArray(p)&&Number.isSafeInteger(p[0])&&/^[-\w]{11}$/.test(p[1])&&Number.isFinite(p[2])&&[0,1].includes(p[3])))rows=r
  }
 }catch{}
 build(rows);
 if(Object.hasOwn(channelSources,qp.get('channel')))return showSource(qp.get('channel'),qp.get('view'));
 let w=qp.get('watch'),ref=indexByBB[Number(w)],d=ref?.[0]||byId(w)||series[0];
 let i=ref?.[1]??(+qp.get('ep')-1);if(!d.e[i])i=last(d);
 navigate('watch',d,i);
}
init()
