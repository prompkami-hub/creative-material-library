(()=>{
 const cards=[
  [160,'梭哈','街头','大脑','内存 2','全押','还舍得留一张吗？','弃掉其余手牌。每弃一张，就随机打击一名敌人，再按实际伤害的一半获得临时护盾。',159.6,'#e4acf9'],
  [240,'递归风暴','先锋','大脑','内存 3','随机连击','只剩一个敌人时，六道雷会落在哪？','连续攻击六次，每次随机选择一名敌人。对手越少，伤害越容易集中。',239.4,'#79d4ff'],
  [300,'剧毒喷涌','辉格','义骸','热力 10','叠毒','第一下打完，毒还留在他身上。','造成一次伤害，再施加四层中毒。盯住敌人头顶的毒素标记，看看下一回合要付多少代价。',299.9,'#a6dd83'],
  [385,'应急回收','森下','义骸','热力 3','回收护盾','护盾留着挡伤害，还是现在就拿来救命？','消耗临时护盾，恢复相当于护盾值 30% 的生命。出牌或回合结束后，这张牌就会消失。',384.6,'#ff9c80'],
  [495,'炽光弹幕·协议','先锋','义骸','热力 27','合光','三张牌换来的这一张，值不值 27 点热力？','这次合光造出一张三连击。每次随机选一名敌人，这场三击都落在了同一个人身上。',490.5,'#78d6ff'],
  [185,'作弊骰','街头','大脑','内存 3','改点数','等不到双六？自己动手。','把两枚骰子都调到 6 点，凑成对子。留意左下角，原来的 6 和 1 变成了两个 6。',185.1,'#e3adf9'],
  [430,'反冲装甲','先锋','义骸','热力 9','攻守兼备','留着一张用，还是拆成两张？','这一张能造成伤害，也能给你四点临时护盾。往后看几秒，分光把进攻和防守拆到了两张牌上。',429.6,'#79d4ff'],
  [500,'血液沸腾','街头','大脑','内存 1','以血换伤','这回合的第一张，先拿自己开刀？','自己受到三点伤害，换来本回合 25% 的伤害加成。越早打出，后面能吃到加成的牌就越多。',500,'#e3adf9'],
  [575,'狂热宣泄','街头','义骸','热力 10','过热追击','本来打三次，过热后还要再打两次。','每次攻击随机选敌人。此刻你只剩 15 点生命，界面却提示打出它要扣 14 点。',575.3,'#e3adf9']
 ]
 const time=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(Math.floor(s%60)).padStart(2,'0')
 const hand=$('#hand')
 let chosen=0
 function select(i){
  chosen=i
  const [id,name,org,type,resource,kind,hook,body,t,tone]=cards[i]
  const box=$('#spotlight')
  box.style.setProperty('--signal',tone)
  $('#cardArt').src='assets/c'+id+'.webp'
  $('#cardArt').alt=name+'完整卡面'
  $('#fullcard').setAttribute('aria-label','放大卡牌「'+name+'」')
  $('#company').textContent=org+'　/　'+type+'　·　'+resource
  $('#cardName').textContent=name
  $('#cardQuestion').textContent=hook
  $('#cardDetails').textContent=body
  $('#cardClip').textContent='看实机片段　'+time(t)+'　▶'
  all('#hand button').forEach((el,k)=>el.setAttribute('aria-pressed',i===k))
 }
 cards.forEach(([id,name,org,type,r,kind,h,d,t,c],i)=>{
  const b=document.createElement('button')
  b.setAttribute('aria-label',name+'，'+kind)
  b.style.setProperty('--signal',c)
  b.innerHTML='<img decoding="async" src="assets/c'+id+'.webp" alt=""><span>'+name+'</span>'
  b.onclick=()=>select(i)
  hand.appendChild(b)
 })
 $('#fullcard').onclick=()=>loadImage($('#cardArt').src,cards[chosen][1]+'　/　'+cards[chosen][2]+' · '+cards[chosen][3])
 $('#cardClip').onclick=e=>{e.preventDefault();go(cards[chosen][8])}
 $('#openStation').onclick=()=>loadImage('assets/station.jpg','旧日学识　/　森下检查站')
 const choices=[
  '花 20 枚金币，追踪降低 2 点。',
  '立即战斗。本场你造成的伤害提高 10%，敌人造成的伤害提高 20%。',
  '追踪降低 4 点。受到森下制裁，本章森下牌的伤害和护盾降低 30%。',
  '这一项在原画面中呈灰色，没有写明后果。'
 ]
 const paths=all('#paths button')
 function option(n){
  paths.forEach((b,i)=>b.setAttribute('aria-pressed',n===i))
  $('#cost').textContent=choices[n]
 }
 paths.forEach((b,i)=>b.onclick=()=>option(i))
 select(0);option(0)
})()
