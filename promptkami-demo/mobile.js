const $=s=>document.querySelector(s),frame=$('iframe'),shell=$('.device');
function layout(){
 const [w,h]=$('.active').dataset.size.split(',').map(Number);
 const z=Math.min((innerWidth-40)/(w+14),(innerHeight-54)/(h+14),1);
 shell.style.transform='scale('+z+')';
 shell.style.width=w+14+'px';shell.style.height=h+14+'px';
 $('.area').style.width=(w+14)*z+'px';$('.area').style.height=(h+14)*z+'px';
 frame.width=w;frame.height=h;
 const css=frame.contentDocument?.documentElement?.style;
 css?.setProperty('--tt','51px');css?.setProperty('--bt','28px')
}
document.querySelectorAll('button').forEach(b=>b.onclick=()=>{$('.active').className='';b.className='active';layout()});
addEventListener('resize',layout);frame.onload=layout;layout();
