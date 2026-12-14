const $=s=>document.querySelector(s), games=[
['和堂吉诃德一起攻克难关','don','制作人 · 策划 · 美术','https://www.taptap.cn/app/1143445'],
['TROY','troy','角色美术 · 国赛一等奖','https://www.taptap.cn/app/978827'],
['新建文件夹','folder','策划 · 美术 · 参展入选'],
['这里什么都没发生','nothing','策划 · 美术 · 人气第一'],
['兔兔拯救世界','rabbit','独立开发'],
['修复江南：猫猫小镇','jiangnan','主策 · 队长 · 省三等奖'],
['勇者扑街兵工厂','arsenal','美术 · 策划 · 优胜奖'],
['终末逐光','light-title','人物美术']
].map(([title,id,role,link],i)=>({title,id,role,src:i<2?'prototype-'+id+'.webp':'../dist/assets/games/'+id+'.webp',href:link||'../dist/games/'+id.split('-')[0]+'.html'}))
const papers=['#bce1de','#f5ceb6','#ffe0a0','#cfdaed','#e6d4ea','#cedfb2','#f6c1aa','#c1d4e0'],reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
let current=0,timer;
const groups=[[0,1,2,3,4,5,6,7],[0,2,3,4,5,6],[0,1,2,3,6,7],[4]], lists=[groups[0],[0,1,3,5],[2]];
const names=['展示柜','2026','2025'];
$('.rail').innerHTML='<button class="railSurface" title="收起当前抽屉" aria-label="收起当前抽屉"></button>'+['全部作品','策划作品','游戏美术','独立开发'].map((n,i)=>'<button class="filter" aria-pressed="'+(!i)+'">'+n+'</button>').join('');
$('#drawers').innerHTML=names.map((n,i)=>'<div class="drawer"><div class="inside" inert><button class="cord" aria-label="拉绳收起'+n+'"></button><div class="tabs"></div></div><button class="face" aria-expanded="false">'+n+'</button></div>').join('');
const drawers=[...document.querySelectorAll('.drawer')], state=[[0,1,2],[0,1,3],[2]];
const entries=[
 ['为不会跳跃的骑士搭路，轮流跨过错位的故事。','六人团队','制作人 · 策划 · 美术','物理解谜','三教杯 · 最佳演出奖、优胜奖','我规划游戏的整体流程，设计最后一关，写了全部剧情和角色对白。前面关卡的具体设计由关卡策划负责。我也参与了程序与美术制作，负责风格审核、项目排期、版本整合、问题修复和上传。'],
 ['安排战士出手次序，让神力在小队间传递。','团队项目','角色美术 · 动作设计','回合策略','全国大学生数字媒体科技作品及创意竞赛 · 国赛一等奖','我绘制了猎手与护卫、角色动作、半身像和遗物图标，也制作了部分界面和宣传素材。宣传五图的背景与游戏 LOGO 由团队 UI 成员制作。'],
 ['在桌面上躲开鼠标，吞噬软件获得能力。','三人团队','策划 · 美术','桌面潜行','入选 TapTap 年度颁奖典礼参展游戏'],
 ['用家具和胶带藏起异常，赶在房东查房之前。','三人团队','策划 · 美术','物理解谜','GGJ 北京 ACG 站 · 现场人气第一'],
 ['在巨人的世界跳跃、啃咬，寻找回家的路。','个人项目','独立开发','平台跳跃','个人游戏原型'],
 ['采集合成材料，与猫猫一起修复江南古建。','六人团队','主策 · 队长','模拟经营','计算机设计大赛 · 省赛三等奖'],
 ['替魔王经营工厂，用劣质装备拖垮勇者。','四人团队','美术 · 策划','反套路经营','腾讯游戏高校极限开发赛事 · 优胜奖'],
 ['在失去光明的世界里，遇见离灯。','十人以上','人物美术','冒险','Bunana 小队']
];
function populate(i){
 const holder=drawers[i].querySelector('.tabs'),ids=lists[i];
 // 每页预先留出一行简介，开合时固定页位。立牌放在对应纸页的侧面。
 const rows=[[64,19,65,21],[30,78,28,78],[71,22,69,21],[24,78,32,78],[61,16,63,19],[36,80,29,78],[75,22,69,24],[21,70,24,71]];
 const inside=holder.parentElement;
 inside.style.setProperty('--high',(109+(ids.length-1)*74)+'px');
 inside.style.setProperty('--short',(120+(ids.length-1)*85)+'px');
 holder.replaceChildren(...ids.map((id,j)=>{
  const g=games[id],s=document.createElement('div'),[x,at,sx,sa]=rows[j],info=entries[id];
  s.className='sheet '+(sa<50?'onRight':'onLeft');
  for(const [k,v] of Object.entries({depth:j+1,paper:papers[id],center:x+'%',y:24+j*74+'px',at:at+'%',sx:sx+'%',sy:27+j*85+'px',sa:sa+'%'}))s.style.setProperty('--'+k,v);
  s.innerHTML='<button class="tab"><img alt="" src="'+g.src+'"><span>'+g.title+'</span><b aria-hidden="true"></b></button>'+
   '<div class="pocket"><button class="flag off" aria-label="收起'+g.title+'卡片"><img alt="" src="'+g.src+'"><span><em>'+info[3]+'</em>'+info[2]+'<i>'+info[1]+'</i></span></button></div>'+
   '<button class="synopsis" data-game="'+id+'" aria-label="阅读《'+g.title+'》游戏档案">'+info[0]+'</button>';
  const tab=s.querySelector('.tab'),card=s.querySelector('.flag');
  function show(on){
    tab.setAttribute('aria-pressed',on);tab.setAttribute('aria-expanded',on);
    tab.querySelector('b').textContent=on?'−':'＋';
    tab.title=(on?'收起':'抽出')+g.title;
    card.inert=!on;card.classList.toggle('off',!on)
  }
  tab.onclick=()=>show(tab.ariaExpanded!=='true');
  card.onclick=()=>{show(false);tab.focus({preventScroll:true})};
  show(state[i].includes(id));return s
 }))
}
function openDrawer(i){current=i;drawers.forEach((d,j)=>{d.classList.toggle('open',i===j);d.querySelector('.face').setAttribute('aria-expanded',i===j);d.querySelector('.inside').inert=i!==j})}
drawers.forEach((d,i)=>{populate(i);d.querySelector('.face').onclick=()=>{clearTimeout(timer);rail.forEach((el,j)=>el.setAttribute('aria-pressed',groups[j]===lists[0]));openDrawer(current===i?-1:i)};d.querySelector('.cord').onclick=()=>openDrawer(-1)});openDrawer(0)
const rail=[...document.querySelectorAll('.rail .filter')];rail.forEach((b,i)=>b.onclick=()=>{clearTimeout(timer);if(lists[0]===groups[i]&&current===0)return;openDrawer(-1);rail.forEach(x=>x.setAttribute('aria-pressed',x===b));timer=setTimeout(()=>{lists[0]=groups[i];state[0]=lists[0].slice(0,3);populate(0);openDrawer(0)},reduce?0:470)})
const events=[['2026.12','和堂吉诃德一起攻克难关','网易游戏雷火 × 三教杯 · 最佳演出奖、优胜奖'],['2026.10','TROY 上线','绘制猎手、护卫及角色动作。'],['2026 年初','这里什么都没发生','Global Game Jam 北京 ACG 站现场人气投票第一名。'],['2025','新建文件夹','在成都参加聚光灯 48 小时 Game Jam。'],['初中','湖中栖木','开始构思石女的故事。']];
function timeline(full){
 $('ol').innerHTML=events.slice(0,full?events.length:1).map(([y,n,d],i)=>'<li><div><time>'+y+'</time><b>'+n+'</b>'+d+'</div><img alt="" src="'+(i===4?'../dist/assets/authored/hero-painted-v11.webp':games[[0,1,3,2][i]].src)+'"></li>').join('');
 const btn=$('#path button');btn.textContent=full?'收起时间线':'展开完整时间线';btn.setAttribute('aria-expanded',full);btn.onclick=()=>{timeline(!full);if(full)$('#path').scrollIntoView()}
}
timeline(false);

$('.railSurface').onclick=()=>{
 clearTimeout(timer);rail.forEach((el,j)=>el.setAttribute('aria-pressed',groups[j]===lists[0]));
 openDrawer(current<0?0:-1)
};
new MutationObserver(()=>{
 const label=current<0?'打开展示柜':'收起当前抽屉';
 $('.railSurface').title=label;$('.railSurface').setAttribute('aria-label',label)
}).observe($('#drawers'),{subtree:true,attributes:true,attributeFilter:['aria-expanded']});
// 以下数据仅用于界面原型，不代表账号数据或作者本人评价。
const samples=[
 [26,4,4,'第一次把桥拆掉，把刚才用过的木板拿去搭下一段路时，我才明白为什么骑士可以随时停下来。'],
 [37,6,5,'我最喜欢留着神力等队友接手的回合。换一下出手顺序，原本撑不过去的那一轮突然就有了解法。'],
 [9,1,4,'明明只是在整理桌面，换到文件夹的视角后，连鼠标经过都让我有点紧张。'],
 [8,2,4,'最有趣的是换个角度才发现，刚刚藏好的东西又露出了一截。'],
 [12,0,4,'同样的桌椅缩放到兔兔的视角，就成了需要重新观察的地形。'],
 [43,3,5,'喜欢修好一栋建筑后再回头看小镇。猫猫讲起的细节也比单独放一页说明更容易记住。'],
 [14,0,4,'平时玩经营游戏总想把装备做好，这次竟然得认真琢磨怎样才能让它更差。'],
 [6,1,4,'最先记住了离灯的轮廓。周围越暗，视线越容易落在角色身上。']
];
window.showLog=i=>{
 const [all,recent,stars,text]=samples[i],d=$('.diary');
 d.querySelector('h3').textContent=games[i].title;
 d.querySelector('.platform').textContent=entries[i][3]+'　·　PC';
 d.querySelectorAll('dd').forEach((el,j)=>el.innerHTML=(j?recent:all)+' <i>小时</i>');
 d.querySelector('.rating').textContent='个人评分　'+'★'.repeat(stars)+'☆'.repeat(5-stars);
 d.querySelector('.review').textContent=text;
 if(!reduce)d.animate([{opacity:.65,translate:'0 3px'},{opacity:1,translate:'0 0'}],{duration:190})
};
showLog(0);

const modal=$('#folioModal'),paper=modal.querySelector('.paper');
function present(html){
 paper.innerHTML=html;modal.showModal();modal.scrollTop=0;document.documentElement.classList.add('reading')
}
modal.onclose=()=>{paper.replaceChildren();document.documentElement.classList.remove('reading')};
modal.querySelector('.dismiss').onclick=()=>modal.close();
modal.onclick=e=>{if(e.target===modal&& (e.clientX<modal.getBoundingClientRect().left||e.clientX>modal.getBoundingClientRect().right||e.clientY<modal.getBoundingClientRect().top||e.clientY>modal.getBoundingClientRect().bottom))modal.close()};
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-game]');if(!el)return;
 const id=Number(el.dataset.game);
 if(id===8){
 present('<small>个人原创企划　 /　A PERCH IN THE SEA</small><h2>湖中栖木</h2><p>我从初中开始构思这个故事。首页里坠落的石女，正随着黄金之神体内倾泻而出的海水，再次落向深海。</p><h3>阿瓦隆 · 两次回到原路</h3><p>第一次来到悬崖，石女只能落到低处绕路。学会二段跳后，她就能从对岸跳回来。再过一段时间，泥地里的灌木长成巨树，通往上层雨林的路才会出现。</p><a href="folio-preview/p7.webp" target="_blank"><img alt="阿瓦隆地图规划" src="folio-preview/p7.webp"></a><h3>概念动态分镜 · 初剪</h3><p>个人概念策划，尚未制作成可玩游戏。部分概念图和分镜画面使用 AI 辅助制作。</p><video controls playsinline preload="none" poster="folio-preview/p6.webp" src="folio-preview/c2.mp4"></video>');
 return
 }
 const g=games[id],info=entries[id];
 const media=id<2?'<video controls playsinline preload="metadata" poster="'+g.src+'" src="folio-preview/c'+id+'.mp4"></video>':'<img src="'+g.src+'" alt="'+g.title+'">';
 present('<small>GAME FILE　/　0'+(id+1)+'</small><h2>'+g.title+'</h2><p>'+info[2]+'　·　'+info[1]+'　·　'+info[3]+'</p><strong>'+info[4]+'</strong><p>'+info[0]+'</p>'+media+(info[5]?'<h3>我的工作</h3><p>'+info[5]+'</p>':'')+'<a class="visit" target="_blank" rel="noopener" href="'+g.href+'">'+(id<2?'在 TapTap 查看作品':'阅读完整游戏档案')+'</a>')
});
const artworks=window.portfolioData.arts.map(a=>({name:a.name,img:'../dist/'+a.stage,thumb:'../dist/'+a.thumb,full:'../dist/'+a.original}));
const sketches=['猎手 · 角色设定','护卫 · 角色设定','猎手 · 半身像线稿','堂吉诃德 · 角色立绘','公主 · 角色立绘','风车 · 立绘'].map((name,i)=>({name,img:'folio-preview/p'+i+'.webp',project:i<3?1:0}));
let category=0,selected=[0,0];
function display(){
 const list=category?sketches:artworks,index=selected[category],item=list[index];
 $('.print img').src=item.img;$('.print img').alt=item.name;
 $('.print').onclick=()=>present('<img alt="'+item.name+'" src="'+(item.full||item.img)+'"><p>'+item.name+'</p>');
 $('.caption h3').textContent=item.name;$('.caption small').textContent=String(index+1).padStart(2,'0')+'　/　'+list.length;
 const rel=$('.related');rel.hidden=!category;
 if(category){rel.textContent='所属项目 · '+games[item.project].title;rel.dataset.game=item.project}
 document.querySelectorAll('.choices button').forEach((b,i)=>{b.ariaPressed=String(category===i);b.onclick=()=>{category=i;display()}});
 $('.proofs').replaceChildren(...list.map((a,j)=>{
  const b=document.createElement('button');b.ariaPressed=String(index===j);b.title=a.name;b.innerHTML='<img loading="lazy" alt="'+a.name+'" src="'+(a.thumb||a.img)+'">';
  b.onclick=()=>{selected[category]=j;display();$('.proofs').children[j].focus({preventScroll:true})};return b
 }))
}
display();
const octo=document.createElement('button');octo.className='littleFriend';octo.ariaLabel='和小章鱼打招呼';octo.innerHTML='<img src="../dist/assets/octopus.png" alt="">';
$('#path').append(octo);
octo.onclick=()=>{if(!reduce)octo.animate([{transform:'rotate(0)'},{transform:'translate(-38px,-45px) rotate(-30deg)'},{transform:'rotate(12deg)'},{transform:'rotate(0)'}],{duration:850})};

