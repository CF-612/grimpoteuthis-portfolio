const $=s=>document.querySelector(s), games=[
['和堂吉诃德一起攻克难关','don','制作人 · 策划 · 美术'],
['TROY','troy','角色美术 · 国赛一等奖'],
['新建文件夹','folder','策划 · 美术 · 参展入选'],
['这里什么都没发生','nothing','策划 · 美术 · 人气第一'],
['兔兔拯救世界','rabbit','独立开发'],
['修复江南：猫猫小镇','jiangnan','主策 · 队长 · 省三等奖'],
['勇者扑街兵工厂','arsenal','美术 · 策划 · 优胜奖'],
['终末逐光','light-title','人物美术']
].map(([title,id,role],i)=>({title,id,role,src:i<2?'prototype-'+id+'.webp':'../dist/assets/games/'+id+'.webp',href:'games/'+id.split('-')[0]+'.html?from=portfolio'}))
const underprints=['folio-preview/p3.webp','folio-preview/p0.webp',...[
 'screens/folder-tap-2.webp','screens/nothing-tap-2.webp','screens/rabbit-gameplay.jpg',
 'evidence/jiangnan-plan-22.webp','evidence/arsenal-good-ending-v35.webp','screens/light-tap-2.webp'
].map(path=>'../dist/assets/games/'+path)];
const papers=['#bce1de','#f5ceb6','#ffe0a0','#cfdaed','#e6d4ea','#cedfb2','#f6c1aa','#c1d4e0'],reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
let current=0;
const groups=[[0,1,2,3,4,5,6,7],[0,2,3,4,5,6],[0,1,2,3,6,7],[4]], lists=[groups[0],[0,1,3,5],[2]];
const names=['展示柜','2026','2025'];
$('.rail').innerHTML='<button class="railSurface" title="收起当前抽屉" aria-label="收起当前抽屉"></button>'+['全部作品','策划作品','游戏美术','独立开发'].map((n,i)=>'<button class="filter" aria-pressed="'+(!i)+'">'+n+'</button>').join('');
$('#drawers').innerHTML=names.map((n,i)=>'<div class="drawer"><div class="inside" inert><button class="cord"></button><div class="tabs"></div></div><button class="face" aria-expanded="false">'+n+'</button></div>').join('');
const drawers=[...document.querySelectorAll('.drawer')];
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
const originalFiles=window.portfolioData.games;
// 页签在各自纸面内独立定位，不随抽卡、筛选或排序左右翻转。
const fileLayout=[[9,51],[65,3],[93,14],[77,6],[23,54],[6,53],[92,18],[70,3]];
const awards=['最佳演出奖 · 优胜奖','国赛一等奖','TapTap 年度参展入选','GGJ 现场人气第一','','省赛三等奖','优胜奖',''];
// 每个项目在文件夹上留一幅单色边饰，沿纸边裁切。
const etchings=[
 // 风车
 'M0 67Q85 18 163 50T329 37M60 73Q163 22 330 62M185 63l7-42 12-11 14 13 6 43M192 23h26M201 60V46q4-6 8 0v14M203 26l-42-29-6 9 48 20 38-33 6 9-44 24 41 28 6-9-47-19-38 31-7-8zM93 27q6-5 12 1 4-7 11-5M127 16q5-4 10 1 5-6 9-4',
 // 石柱与山
 'M0 66l71-24 15 4 40-22 65 42M66 69l81-39 49 19 48-27 86 43M142 65h123m-114-5h104m-94-5h84M154 23h98l-49-19zM174 19h57l-28-9zM161 27h85m-82 3h14l-3 4v21h-8V34zm30 0h14l-3 4v21h-8V34zm30 0h14l-3 4v21h-8V34z',
 // 桌面文件
 'M26 57h43v-9h34v-9h24M122 47h12v10h-12zM149 18h28l6 6h31v34h-65zM149 58l7-28h66l-8 28M200 15V7m10 10 6-8m2 13 10-3M234 22l6 34 7-9 8 13 7-5-9-13 12-2zM100 24h9v9h-9zM274 14h12v12h-12z',
 // 客厅
 'M14 65h310M121 62h21m-10 0V28m-15 0h30l-8-20h-14zM162 39V27q0-8 9-8h51q9 0 9 8v12M196 20v23m-34-3q-12-9-10 3l4 15h80l4-15q1-12-10-3l-3 5h-62zM161 58v6m70-6v6M249 56h25m-21 0v8m17-8v8m-15-19h12l-3 11h-6zM261 45q-14-11-10-15 9 0 10 15 2-20 12-18 2 7-12 18',
 // 兔子
 'M0 68Q100 16 191 61M57 69q47-32 91-14m58 5q60-33 124-24M176 60q-20-21 5-28-8-25 0-26 5 0 8 25h4q2-25 9-24 6 4-1 26 17 10 3 27zM183 44v2m13-2v2m-9 4 3 2 3-2M140 12v16m-8-8h16M228 23v12m-6-6h12M275 3a19 19 0 1 0 20 24q-25 1-20-24z',
 // 拱桥
 'M0 56h134a34 34 0 0 1 68 0h127M80 55q86-90 173 0M110 30v-9m19-1V10m19 4V5m20 7V2m19 12V5m20 15V10m19 21v-9M99 28Q168-21 237 29M76 62h54m10 0h35m28 0h49M232 36l35-21 34 21h-69m10 0v20m48 0V36m-36 20V42h13v14',
 // 齿轮
 'M0 66l74-32 20 12 19-7 40 26M124 69V38h20V25l28 13V25l23 12M178 64h111m-77-24a21 21 0 1 0 42 0 21 21 0 1 0-42 0m13 0a8 8 0 1 0 16 0 8 8 0 1 0-16 0M229 19V9h8v10m17 17h10v8h-10m-42-8h-10v8h10m33-21 7-8 6 6-8 7m-34 0-8-7 6-6 7 8M132 47h8v8h-8z',
 // 山与日光
 'M0 67l93-16 33-17 19 11 29-18 19 24 46-16 91 33M72 68l69-14 45 2 46-11 23 4 28-6 47 16M185 41a24 24 0 1 1 46-4M205 5V0m-28 16-9-8m30 20 7-1 3-11 3 11 8 1-8 2-3 11-3-11zM242 22l12-9m-109 9v-9m-5 5h10'
];
function populate(i){
 let steps=0;
 const holder=drawers[i].querySelector('.tabs'),ids=lists[i];
 holder.parentElement.style.setProperty('--rows',ids.length);
 holder.replaceChildren(...ids.map((id,j)=>{
  const g=games[id],s=document.createElement('div'),info=entries[id];
  const old=originalFiles.find(item=>item.link===g.href.split('?')[0]);
  const platform=old?.platform||'TapTap';
  const genre=old?.tags.join(' · ')||info[3];
  const role=old?.role||info[2];
  const summary=old?.summary||info[0];
  const [place,x]=fileLayout[j===0?0:id];
  s.dataset.wing=x<35?'left':'right';
  if(x<35)steps++;
  s.style.setProperty('--steps',steps);
  const credits=old?.recognition?.map(a=>a.text) || (id===0?['网易游戏雷火 × 三教杯 · 优胜奖、最佳演出奖']:id===1?[info[4]]:[]);
  const key='project-card-'+i+'-'+id;
  // 纸页和页签按项目定位。卡片在各自的袋口独立升起。
  s.className='sheet';
  s.style.setProperty('--lean',[-.35,.25,-.4,.16,.45,-.23,.34,-.19][id]+'deg');
  s.style.setProperty('--card-x',x+'%');

  s.style.setProperty('--drift',[0,3,-2,5,0,-4,4,0][j]+'px');
  s.style.setProperty('--tilt',[-1.6,1.2,-.7,1.8,-1.3,.75,-1.8,1.3][id]+'deg');
  s.style.setProperty('--row',j);
  s.style.setProperty('--paper',papers[id]);
  s.style.setProperty('--place',place+'%');
  s.innerHTML=`
    <div class="folderFace">
      <svg class="etching" aria-hidden="true" viewBox="0 0 330 74" preserveAspectRatio="xMaxYMin meet"><path d="${etchings[id]}"/></svg>
      <div class="edge">
        <button class="tab" aria-controls="${key}"><img alt="" src="${g.src}"><span>${g.title}</span><b aria-hidden="true"></b></button>
        <div class="slips"><span>${genre}</span><span>${info[1]}</span><span>${platform}</span></div>
      </div>
      <div class="fileFacts">
        <div class="byline">${role}<small>${info[1]} · ${platform}</small></div>
        <div class="honors" title="${credits.join(' · ')}">${awards[id]}</div>
      </div>
    </div>
    <div class="pocket">
      <div class="flag off" id="${key}" role="group" aria-label="${g.title}项目卡">
        ${awards[id] && id !== 2 ? `<svg class="medal" role="img" aria-label="${awards[id]}" viewBox="0 0 40 49" stroke="#623849" stroke-width="2.3" stroke-linejoin="round"><path fill="#87bada" d="M10 24 4 45l9-4 4 6 4-16 6 16 3-7 8 3-8-20Z"/><circle cx="20" cy="18" r="16" fill="#ffb565"/><path fill="#fff6bd" d="m20 6 3.8 7.5 8.2 1.3-6 5.6 1.4 8-7.4-4-7.4 4 1.4-8-6-5.6 8.2-1.3Z" stroke-width="1.7"/></svg>` : ""}
        <a class="coverArt" href="${g.href}" aria-label="打开《${g.title}》作品档案"><span class="photoPair"><img class="underprint" alt="" loading="lazy" src="${underprints[id]}"><img class="print" alt="${g.title}封面" src="${g.src}"></span></a>
        <div class="fileInfo"><a class="fileTitle" href="${g.href}">${g.title}</a><p>${summary}</p></div>
        <button class="putBack" title="收起卡片" aria-label="收起《${g.title}》卡片"></button>
      </div>
    </div>`;
  const tab=s.querySelector('.tab'),card=s.querySelector('.flag');
  function show(on){
    tab.setAttribute('aria-expanded',on);
    tab.querySelector('b').textContent=on?'−':'＋';
    tab.title=(on?'收起':'抽出')+g.title+'卡片';
    card.inert=!on;
    card.classList.toggle('off',!on);
    if(s.isConnected)refreshCord(drawers[i]);
  }
  tab.onclick=()=>show(tab.ariaExpanded!=='true');
  card.querySelector('.putBack').onclick=()=>{show(false);tab.focus({preventScroll:true})};
  show(false);return s
 }));
 holder.parentElement.style.setProperty('--steps',steps);
 refreshCord(drawers[i]);
}
function refreshCord(drawer){
 const cord=drawer.querySelector('.cord');
 const hasCards=drawer.querySelector('.tab[aria-expanded="true"]');
 cord.dataset.action=hasCards?'收卡':'出卡';
 cord.title=hasCards?'收起全部卡片':'抽出全部卡片';
 cord.setAttribute('aria-label',cord.title);
}
function bindCord(drawer){
 const cord=drawer.querySelector('.cord');
 let start,dragged=false;
 function toggle(){
  if(switching||!drawer.classList.contains('open'))return;
  if(drawer.querySelector('.tab[aria-expanded="true"]'))retract(drawer);
  else drawer.querySelectorAll('.tab').forEach(tab=>tab.click());
 }
 cord.onclick=e=>{if(!dragged||e.detail===0)toggle()};
 cord.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  dragged=false;
  start=e.clientY;
  cord.setPointerCapture(e.pointerId);
 };
 cord.onpointermove=e=>{
  if(!cord.hasPointerCapture(e.pointerId))return;
  const dy=e.clientY-start;
  if(Math.abs(dy)>6)dragged=true;
  cord.style.setProperty('--pull',Math.min(56,Math.max(0,dy))+'px');
 };
 cord.onpointerup=e=>{
  if(!cord.hasPointerCapture(e.pointerId))return;
  if(e.clientY-start>=14){dragged=true;toggle()}
 };
 cord.onlostpointercapture=()=>cord.style.removeProperty('--pull');
}
function openDrawer(i){current=i;drawers.forEach((d,j)=>{d.classList.toggle('open',i===j);d.querySelector('.face').setAttribute('aria-expanded',i===j);d.querySelector('.inside').inert=i!==j})}
const rail=[...document.querySelectorAll('.rail .filter')];
let switching=false;
function retract(drawer){
 drawer.querySelectorAll('.tab[aria-expanded="true"]').forEach(tab=>tab.click());
}
function settled(nodes,property){
 return Promise.allSettled([...nodes].flatMap(node=>node.getAnimations()
  .filter(a=>a.transitionProperty===property).map(a=>a.finished)));
}
async function switchDrawer(next,group=lists[0]){
 if(switching || (current===next && group===lists[0]))return;
 switching=true;
 try{
  if(current>=0){
   const drawer=drawers[current],inside=drawer.querySelector('.inside');
   retract(drawer);
   inside.inert=true;
   await settled(drawer.querySelectorAll('.flag'),'transform');
   openDrawer(-1);
   await settled([inside],'height');
  }
  if(group!==lists[0]){
   lists[0]=group;
   populate(0);
   rail.forEach((el,j)=>el.setAttribute('aria-pressed',groups[j]===group));
  }
  if(next>=0)openDrawer(next);
 }finally{switching=false}
}
drawers.forEach((d,i)=>{
 populate(i);
 d.querySelector('.face').onclick=()=>switchDrawer(current===i?-1:i);
 bindCord(d);
});
openDrawer(0);
rail.forEach((b,i)=>b.onclick=()=>switchDrawer(0,groups[i]));
// 只恢复当前历史记录的浏览位置，普通刷新仍从默认展示柜开始。
const previousView=window.PortfolioBoot.gameReturn && history.state?.archiveView;
if(previousView){
 const {group,drawer,selected}=previousView;
 lists[0]=groups[group];
 populate(0);
 rail.forEach((button,j)=>button.setAttribute('aria-pressed',j===group));
 openDrawer(drawer);
 selected.forEach(id=>document.querySelector('.open .tab[aria-controls="'+id+'"]')?.click());
}
document.addEventListener('click',event=>{
 const link=event.target.closest('a[href^="games/"]');
 if(!link||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
 const archiveView={
  group:groups.indexOf(lists[0]),drawer:current,
  selected:[...document.querySelectorAll('.open .tab[aria-expanded=true]')].map(tab=>tab.getAttribute('aria-controls')),
  chapter:document.querySelector('#gallery.bound .chapterMarks [aria-pressed=true]')?.textContent
 };
 history.replaceState({...history.state,archiveView},'');
});
const events=[['2026.12','和堂吉诃德一起攻克难关','网易游戏雷火 × 三教杯 · 最佳演出奖、优胜奖'],['2026.10','TROY 上线','绘制猎手、护卫及角色动作。'],['2026 年初','这里什么都没发生','Global Game Jam 北京 ACG 站现场人气投票第一名。'],['2025','新建文件夹','在成都参加聚光灯 48 小时 Game Jam。'],['初中','湖中栖木','开始构思石女的故事。']];
function timeline(full){
 $('ol').innerHTML=events.slice(0,full?events.length:1).map(([y,n,d],i)=>'<li><div><time>'+y+'</time><b>'+n+'</b>'+d+'</div><img alt="" src="'+(i===4?'../dist/assets/authored/hero-painted-v11.webp':games[[0,1,3,2][i]].src)+'"></li>').join('');
 const btn=$('#path button');btn.textContent=full?'收起时间线':'展开完整时间线';btn.setAttribute('aria-expanded',full);btn.onclick=()=>{timeline(!full);if(full)$('#path').scrollIntoView()}
}
timeline(false);

$('.railSurface').onclick=()=>switchDrawer(current<0?0:-1);
new MutationObserver(()=>{
 const label=current<0?'打开展示柜':'收起当前抽屉';
 $('.railSurface').title=label;$('.railSurface').setAttribute('aria-label',label)
}).observe($('#drawers'),{subtree:true,attributes:true,attributeFilter:['aria-expanded']});
// 以下数据仅用于界面原型，不代表账号数据或作者本人评价。
const samples=[
 [26,4,'关卡引导','骑士不能跳，玩家要先替他搭路。让骑士停在断口前，就能看清下一块木板该放在哪里。'],
 [37,6,'回合顺序','神力在队员间传递，排在前面的人会改变后手的选择。把资源流向和行动顺序放在一起看，才容易判断该让谁先出手。'],
 [9,1,'操作与视角','平时用来管理文件的鼠标，在文件夹的视角里成了追逐者。玩家凭借桌面操作经验就能预判危险。'],
 [8,2,'空间解谜','同一件家具，从正面看遮住了异常，换个角度就会露出破绽。验收时的视角决定了玩家要检查哪些盲区。'],
 [12,0,'场景尺度','缩小角色后，桌椅之间的距离成了平台跳跃的难度。用熟悉的家具做参照，还能帮玩家估计跳跃距离。'],
 [43,3,'长期反馈','修复建筑会改变小镇的外观。每次回到同一片场景，玩家都能从变化里看出采集和合成的成果。'],
 [14,0,'目标设计','替魔王做劣质装备，颠倒了常见的经营目标。关键是让玩家看见装备的缺陷怎样影响勇者下一次冒险。'],
 [6,1,'视觉引导','暗场里的亮部会先吸引视线。角色和可通行区域同时出现时，需要靠轮廓把两者区分开。']
];
window.showLog=i=>{
 const [all,recent,topic,text]=samples[i],d=$('.diary');
 d.querySelector('h3').textContent=games[i].title;
 d.querySelector('.platform').textContent=entries[i][3]+'　·　PC';
 d.querySelectorAll('dd').forEach((el,j)=>el.innerHTML=(j?recent:all)+' <i>小时</i>');
 d.querySelector('h4').textContent='设计观察 · '+topic;
 d.querySelector('.review').textContent=text;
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
 if(el.dataset.game==="8"){
 present('<small>个人原创企划　 /　A PERCH IN THE SEA</small><h2>湖中栖木</h2><p>我从初中开始构思这个故事。首页里坠落的石女，正随着黄金之神体内倾泻而出的海水，再次落向深海。</p><h3>阿瓦隆 · 两次回到原路</h3><p>第一次来到悬崖，石女只能落到低处绕路。学会二段跳后，她就能从对岸跳回来。再过一段时间，泥地里的灌木长成巨树，通往上层雨林的路才会出现。</p><a href="folio-preview/p7.webp" target="_blank"><img alt="阿瓦隆地图规划" src="folio-preview/p7.webp"></a><h3>概念动态分镜 · 初剪</h3><p>个人概念策划，尚未制作成可玩游戏。部分概念图和分镜画面使用 AI 辅助制作。</p><video controls playsinline preload="none" poster="folio-preview/perch-dive.webp" src="folio-preview/c2.mp4"></video>');
 }
});
const octo=document.createElement('button');octo.className='littleFriend';octo.ariaLabel='和小章鱼打招呼';octo.innerHTML='<img src="../dist/assets/octopus.png" alt="">';
$('#path').append(octo);
octo.onclick=()=>{if(!reduce)octo.animate([{transform:'rotate(0)'},{transform:'translate(-38px,-45px) rotate(-30deg)'},{transform:'rotate(12deg)'},{transform:'rotate(0)'}],{duration:850})};

