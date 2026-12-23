'use strict';
// All titles and labels are editorial data. Never insert a video title from a feed as markup.
const channels=['@promptkamiAI','@promptkami'];
const poster=f=>f.local?'media/'+f.id+'.jpg':'https://i.ytimg.com/vi/'+f.yt+'/hqdefault.jpg';
films.forEach(f=>f.local=true);
genres.push('创意');genEN.push('Creative');
for(const [n,yt,d,ch,original,zh,en,tags] of streams){
 if(!/^[\w-]{11}$/.test(yt)||!Number.isSafeInteger(n)||!(d>0)||!channels[ch])continue;
 let f=films.find(x=>x.id===n);
 if(!f){
  if(!zh||!en||!tags?.length)continue;
  f={id:n,series:n,zh,en,tags,cn:'',us:'',shape:'tube',pos:.5};
  films.push(f)
 }
 Object.assign(f,{yt,d,ch,original})
}
let tube=null,loadAPI=null;
function loadYouTube(){
 if(window.YT?.Player)return Promise.resolve();
 if(!loadAPI)loadAPI=new Promise((resolve,reject)=>{
  const s=document.createElement('script');
  window.onYouTubeIframeAPIReady=()=>resolve();
  s.src='https://www.youtube.com/iframe_api';
  s.onerror=()=>{loadAPI=null;s.remove();reject(new Error('YouTube'))};
  document.head.append(s)
 });
 return loadAPI
}
function stopTube(){
 if(!tube)return;
 checkpoint();let old=tube;tube=null;
 clearInterval(old.timer);clearTimeout(old.watchdog);old.api?.destroy()
}
function checkpoint(done=false){
 if(!tube?.ready||!player)return;
 const at=tube.api.getCurrentTime?.()||0;
 if(!done&&(at<.35||tube.done))return;
 state.watch[player.id]={at,done,when:Date.now()};store()
}
function tubeButtons(){
 const f=player;
 $('#tubeActions').innerHTML=[
  ['like','heart',liked(f)?'已赞':'点赞',liked(f)?'Liked':'Like',liked(f)],
  ['save:'+f.series,'save',saved(f)?'已追':'追剧',saved(f)?'Saved':'Save',saved(f)],
  ['comments','comment','评论','Talk'],['share','share','分享','Share'],['playlist','list','选集','Queue'],['plans','sparkle','同款','Create']
 ].map(([a,x,c,e,on])=>btn(a,icon(x,21,on)+tr(c,e),on?'red':'')).join('')
}
function showTube(f,dir){
 const t=tube={ready:false,done:false};
 const link='https://www.youtube.com/watch?v='+f.yt;
 view.className='youtube';
 view.innerHTML=`<div class="atmos" style="background-image:url(${poster(f)})"></div>
 <div class="stage"><div class="ytHead">${btn('leave',icon('left',24),'',tr('返回','Back'))}
 <a href="${link}" target="_blank" rel="noopener">YouTube · ${channels[f.ch]} ↗</a>
 ${btn('previous',icon('left',20),'prev',tr('上一部','Previous'))}${btn('next',icon('right',20),'next',tr('下一部','Next'))}</div>
 <div class="movie"><div id="ytFrame"></div></div>
 <div class="swipeZone"><div class="grab"></div><div class="ytTitle"><h2>${esc(name(f))}</h2><small>${tr('在此上下滑动','Swipe here')} ↕</small></div>
 <div id="tubeActions"></div></div></div>`;
 tubeButtons();bindSwipe($('.swipeZone'));
 const box=$('.movie');
 const fail=()=>{
  if(tube!==t||t.failed)return;
  t.failed=true;clearTimeout(t.watchdog);clearInterval(t.timer);
  t.ready=false;t.api?.destroy();t.api=null;
  box.innerHTML=`<div class="ytError"><strong>${tr('暂时无法在站内播放','Playback unavailable here')}</strong>
   <a href="${link}" target="_blank" rel="noopener">${tr('前往 YouTube 观看','Watch on YouTube')} ↗</a>
   ${btn('jump:'+f.id,tr('重试','Retry'))}${btn('next',tr('下一部','Next'))}</div>`
 };
 t.watchdog=setTimeout(fail,16000);
 loadYouTube().then(()=>{
  if(tube!==t||t.failed)return;
  t.api=new YT.Player('ytFrame',{videoId:f.yt,width:'100%',height:'100%',
   playerVars:{playsinline:1,controls:1,autoplay:0,rel:0,origin:location.origin,start:Math.floor(prog(f))},
   events:{
    onError:fail,
    onReady:e=>{
     if(tube!==t||t.failed)return;
     clearTimeout(t.watchdog);t.ready=true;
     const api=e.target;
     api.getIframe().title=name(f);
     if(document.hidden||sheet.open)return;
     if(muted)api.mute();
     api.playVideo()
    },
    onAutoplayBlocked:e=>{if(tube===t&&!t.retried&&!sheet.open&&!document.hidden){t.retried=true;e.target.mute();e.target.playVideo()}},
    onStateChange:e=>{
     if(tube!==t||t.failed)return;
     if(e.data===1){
      if(document.hidden||sheet.open){e.target.pauseVideo();return}
      t.done=false;clearInterval(t.timer);t.timer=setInterval(()=>{if(tube===t)checkpoint()},1800)
     }else{
      clearInterval(t.timer);
      if(e.data===2)checkpoint();
      if(e.data===0&&!t.done){
       t.done=true;checkpoint(true);
       if(state.auto&&!sheet.open&&!document.hidden&&idx<queue.length-1)step(1)
      }
     }
    }
   }})
 }).catch(fail)
}
