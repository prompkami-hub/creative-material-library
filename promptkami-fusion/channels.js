'use strict';
// Both screen sizes navigate the same shows, clip IDs and original channel links.
let sourceId='',sourceMode='all',sourceQuery='',sourceScroll=0;
const fromSource=id=>channelShows.filter(d=>d.source===id);
function videoCount(n){return L(n+' 条视频',n+' videos',n+' 本',n+'개 동영상',n+' vídeos')}
function sourceLink(id){
 const c=channelSources[id],ds=fromSource(id);
 return b('source:'+id,img(ds[0])+'<span><strong>'+esc(c.name)+'</strong><small>'+videoCount(ds.reduce((n,d)=>n+d.e.length,0))+'</small></span>'+ico('right',16),'','partner')
}
function channelLinks(){
 return '<div class="partners">'+Object.keys(channelSources).map(sourceLink).join('')+'</div>'
}
function sourceURL(){
 return location.pathname+'?channel='+sourceId+'&lang='+langs[lang]+(sourceMode==='all'?'':'&view='+sourceMode)
}
function showSource(id,mode='all'){
 sourceId=Object.hasOwn(channelSources,id)?id:'';
 sourceMode=['series','shorts','videos'].includes(mode)?mode:'all';
 sourceQuery='';sourceScroll=0;filter=-1;navigate('explore')
}
function channelPage(){
 const c=channelSources[sourceId],ds=fromSource(sourceId);
 const clips=ds.flatMap(d=>d.e);
 const choices=[
  ['all',L('全部','All','すべて','전체','Todo'),clips.length],
  ['series',L('系列','Series','シリーズ','시리즈','Series'),ds.filter(d=>d.e.length>1).length],
  ['shorts','Shorts',clips.filter(p=>p[8]).length],
  ['videos',L('视频','Videos','動画','동영상','Vídeos'),clips.filter(p=>!p[8]).length]
 ];
 const nav=choices.map(([id,label,n])=>b('view:'+id,label+' '+n,'',id===sourceMode?'sel':'')).join('');
 return '<section class="channel"><div class="channel-head">'+ib('source:','left',t('explore'))+
  '<div><h1>'+esc(c.name)+'</h1><small>'+esc(c.handle)+' · '+videoCount(clips.length)+'</small></div>'+
  '<a target="_blank" rel="noopener" href="https://www.youtube.com/channel/'+c.id+'">YouTube ↗</a></div>'+
  '<div class="channel-tools"><div class="chips">'+nav+'</div><input type="search" maxlength="100" aria-label="'+t('search')+'" placeholder="'+t('search')+'" value="'+esc(sourceQuery)+'"></div>'+
  '<div id="channel-grid"></div></section>'
}
function matchesSource(d,q){
 const c=channelSources[d.source];
 return [c.name,c.alias,c.handle,c.id,...d.n].join(' ').toLowerCase().includes(q)
}
function channelContents(){
 const q=sourceQuery.trim().toLowerCase(),cards=[];
 for(const d of fromSource(sourceId)){
  const whole=matchesSource(d,q);
  if(sourceMode==='series'){
   if(d.e.length>1&&(whole||d.e.some(p=>p[4][0].toLowerCase().includes(q))))cards.push(card(d));
   continue
  }
  d.e.forEach((p,i)=>{
   if(sourceMode==='shorts'&&!p[8]||sourceMode==='videos'&&p[8])return;
   if(!whole&&!(p[0]+' '+p[4][0]).toLowerCase().includes(q))return;
   const sub=d.e.length>1?ep(d,i):p[8]?'Shorts':'YouTube';
   const badge=p[7]?sourceStatus(p):p[3]?time(p[3]):p[8]?'Shorts':'YouTube';
   const title=d.e.length>1?name(d)+' · '+(i+1):name(d);
   cards.push(b('open:'+d.k+':'+i,'<span class="tile"><img alt="" loading="lazy" src="'+thumb(d,i)+'"><em>'+badge+'</em></span>'+
    '<strong>'+title+'</strong><small>'+esc(p[4][0])+'</small>',L(...d.n)+' '+sub+' '+p[4][0],'card'))
  })
 }
 $('#channel-grid').innerHTML=cards.length?'<div class="grid">'+cards.join('')+'</div>':'<p class="empty">'+t('empty')+'</p>'
}
function sourceStatus(p){
 if(p[7]==='upcoming')return L('待开播','Upcoming','配信予定','공개 예정','Próximamente');
 if(p[7]==='login')return L('需登录','Sign in','ログイン','로그인','Inicia sesión');
 return 'YouTube ↗'
}
function originalLink(p){
 return '<a class="original-video" href="https://www.youtube.com/watch?v='+p[0]+'" target="_blank" rel="noopener">YouTube ↗</a>'
}
function externalNotice(a){
 a.failed=true;a.wants=false;screenBox.className='failed';
 screenBox.innerHTML='<div><b>'+name(a.d)+'</b><p>'+sourceStatus(a.item)+'</p>'+originalLink(a.item)+b('next',t('next'))+'</div>'
}
