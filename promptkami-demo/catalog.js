const genres=['都市','古装','奇幻','喜剧','恋爱','动作'];
const genEN=['Modern','Period','Fantasy','Comedy','Romance','Action'];
// per-film edit titles. Each source remains attached to its original BB asset ID.
const films=[
 [95,'天定相逢','Fated to Meet Again','古装 奇幻 恋爱','她假死逃了凡间的婚，却在天庭撞见了前夫。','She faked her death to escape her marriage. In heaven, the crown prince looks very familiar.',58.002,'',.33],
 [96,'天定相逢','Fated to Meet Again','古装 奇幻 恋爱','新欢、旧爱，还有那位故人，竟在此刻碰了面。','A new suitor catches her just as the old one comes back on his knees.',64.179,'',.35],
 [103,'我的小狗变成人','My Puppy Turned Human','都市 奇幻 喜剧','小狗突然变成了银发少年，偏偏男朋友带着新项圈来敲门。','The puppy is suddenly human. Her boyfriend is at the door with a brand-new collar.',133.77,'',.36],
 [74,'自拍成魔','Through the Mirror','奇幻 动作','镜头前一个手势，日常自拍瞬间切换成暗夜战场。','A single gesture turns a mirror selfie into a dark fantasy.',13.2,'',.39],
 [104,'假装被催眠','Under His Spell','都市 恋爱','他用一块怀表把她推向别人，先心动的却是自己。','He tried to hypnotize her into loving someone else. Why can’t he look away?',140.4,'',.34],
 [77,'长夜入梦','After Dark','古装 恋爱','一杯金樽，半室烛光。宫门深处，有人迟迟未眠。','Candlelight, a golden cup and a sleepless night behind palace doors.',32.1,'wide',.5],
 [41,'陌生的合影','A Familiar Face','都市 恋爱','分手后再见，前任只问了照片里的那个人。','Her ex has one question about a familiar face in her photos.',27,'wide',.5],
 [75,'逆风之翼','Against the Colossus','奇幻 动作','少女破云而下，沉睡的巨像在风暴中苏醒。','She dives into a storm. Something immense is waiting below.',24.57,'wide',.5],
 [44,'孤狼来电','The Lone Wolf Called','都市 喜剧','爸妈吵了一架，爸爸终于决定给自己改个名字。','After an argument with Mom, Dad has picked himself a new name.',12,'wide',.5],
 [73,'末日相遇','The Last Encounter','奇幻 动作','长街尽头，带着刀的少女究竟是敌是友？','At the far end of a deserted street, a stranger draws a blade.',47.77,'wide',.5],
 [42,'购物清单','The Shopping List','都市 喜剧','出门买个菜而已，怎么变成了一场默契大考？','One routine grocery run becomes the ultimate relationship test.',37,'wide',.5],
 [40,'厨房的界线','A Line in the Kitchen','都市 恋爱','厨房里的一次靠近，换来一句明确的拒绝。','An uncomfortable advance in the kitchen meets a firm refusal.',22,'wide',.5]
].map(([id,zh,en,tags,cn,us,d,shape,pos])=>({id,series:id===96?95:id,zh,en,tags:tags.split(' '),cn,us,d,shape,pos}));
const paths={
 home:'M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z',
 reel:'M5 5h14a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3ZM6 2h12M10 10l5 3-5 3Z',
 save:'M5 5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16l-7-4-7 4Z',
 user:'M17 7a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM3.5 21a8.5 7 0 0 1 17 0Z',
 find:'M18.5 10.5a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM16.5 16.5 22 22',
 history:'M3 11a9 9 0 1 1 2 7M3 5v6h5m4-4v5l3.5 2',
 play:'M5.5 4.5Q5.5 2 8 3.5l12 7q2.5 1.5 0 3l-12 7q-2.5 1.5-2.5-1Z',
 heart:'M12 21 4 13C-3 6 6-1 12 6c6-7 15 0 8 7Z',
 plus:'M4 12h16M12 4v16',tick:'m4 12 5 5L20 6',
 close:'m5 5 14 14M5 19 19 5',left:'M15 4 7 12l8 8',right:'m9 5 7 7-7 7',
 swap:'M3 7h3c4 0 7 10 11 10h4m-3-3 3 3-3 3M3 17h3q2 0 4-3m4-5q2-2 3-2h4m-3-3 3 3-3 3',
 speak:'M3 9h4l5-5v16l-5-5H3ZM16 8q3 4 0 8m3-11q6 7 0 14',
 mute:'M3 9h4l5-5v16l-5-5H3Zm13 1 5 5m-5 0 5-5',
 comment:'M21.5 11.5a9.5 8.7 0 0 1-9.5 8.7q-2 0-4-.7L3 21l.9-4.9a9.5 8.7 0 1 1 17.6-4.6ZM8 11.6h.1m4 0h.1m4 0h.1',
 share:'M3 20Q4 8 14 8V3l8 8-8 7v-5Q7 13 3 20Z',
 list:'M3 5h2M3 12h2M3 19h2M9 5h12M9 12h12M9 19h12',
 sparkle:'M10 4q1 9 8 9-7 0-8 9-1-9-8-9 7 0 8-9ZM19 2v6m-3-3h6',
 full:'M3 9V3h6m6 0h6v6m0 6v6h-6M9 21H3v-6',
 language:'M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0ZM2 12h20M12 2q-9 10 0 20 9-10 0-20Z',
 fire:'M13 2c1 6-6 7-5 12-2-1-2-4-2-4-6 7 0 12 6 12s13-7 4-15c0 3-1 4-1 4 2-5-2-9-2-9Z',
 stack:'m2 7 10-5 10 5-10 5Zm0 5 10 5 10-5M2 17l10 5 10-5',
 trash:'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7'
};
