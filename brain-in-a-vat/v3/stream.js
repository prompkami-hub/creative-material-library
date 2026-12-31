function mountGameplay(video,time,onError){
 const playlist='assets/stream/gameplay.m3u8'
 let engine=null
 if(video.canPlayType('application/vnd.apple.mpegurl')){
  video.src=playlist
  video.load()
 }else if(window.Hls&&Hls.isSupported()){
  engine=new Hls({enableWorker:false,startPosition:time,backBufferLength:30,maxBufferLength:24})
  engine.on(Hls.Events.ERROR,(_,err)=>{if(err.fatal)onError()})
  engine.loadSource(playlist)
  engine.attachMedia(video)
 }else{
  video.src=playlist
 }
 return ()=>{
  if(engine)engine.destroy()
  video.removeAttribute('src')
  video.load()
 }
}
