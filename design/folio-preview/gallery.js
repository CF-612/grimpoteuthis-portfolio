// 沿用正式站的散页构图、换位动效和弧形缩略图轨道。两册分别记住正在看的作品。
(() => {
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const names=['个人插画','游戏美术'];
  const albums=[
    window.portfolioData.arts.map(a=>({...a,stage:'../dist/'+a.stage,thumb:'../dist/'+a.thumb,original:'../dist/'+a.original})),
    ['猎手 · 角色设定','护卫 · 角色设定','猎手 · 半身像线稿','堂吉诃德 · 角色立绘','公主 · 角色立绘','风车 · 立绘'].map((name,i)=>{
      const stage='folio-preview/p'+i+'.webp';
      return {name,stage,thumb:stage,project:i<3?1:0}
    })
  ];
  let category=0;
  const data={arts:albums[0]};
  const make = (tag, className, text) => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text != null) el.textContent = text;
    return el;
  };
  const pendingImages = new IntersectionObserver(entries=>{
    entries.forEach(entry=>{if(entry.isIntersecting){const img=entry.target;if(img.dataset.source){img.src=img.dataset.source;delete img.dataset.source;}pendingImages.unobserve(img);}});
  },{rootMargin:'250px'});
  function setImageSource(img,source){
    if(img.getAttribute('src')===source)return;
    const box=img.getBoundingClientRect();
    if(img.isConnected&&box.top<innerHeight+250&&box.bottom>-250&&getComputedStyle(img).visibility!=='hidden'){img.src=source;delete img.dataset.source;}
    else{img.dataset.source=source;pendingImages.observe(img);}
  }
  const stage=document.querySelector('.gallery-stage');
  const strip=document.querySelector('.gallery-thumbs');
  let thumbPitch=0;
  let thumbFrame=0;
  let inertiaFrame=0;
  function stopThumbMotion(){cancelAnimationFrame(thumbFrame);cancelAnimationFrame(inertiaFrame);}
  const thumbLoop=()=>data.arts.length*thumbPitch;
  function setThumbOffset(value){
    const loop=thumbLoop();if(!loop)return;
    if(data.arts.length<=1){strip.scrollLeft=0;return;}
    while(value<loop*.5)value+=loop;
    while(value>loop*1.5)value-=loop;
    strip.scrollLeft=value;
  }
  const dialog=document.querySelector('#folioModal');
  const nodes=[];const thumbButtons=[];
  let focused=0;let around=[1,2,3,4,5];let orbitQueue=data.arts.map((_,i)=>i).slice(1);let busy=false;
  const slots=[
    {left:2,top:10,width:78,height:75,angle:-4},
    {left:60,top:67,width:40,height:52,angle:9},
    {left:-2,top:0,width:25,height:39,angle:-13},
    {left:80,top:12,width:24,height:45,angle:12},
    {left:19,top:75,width:29,height:39,angle:-11},
    {left:59,top:-13,width:27,height:36,angle:-9}
  ];
  const mobileSlots=[
    {left:4,top:14,width:82,height:75,angle:-4},
    {left:61,top:70,width:38,height:43,angle:8},
    {left:-2,top:0,width:26,height:31,angle:-12},
    {left:82,top:18,width:20,height:31,angle:12},
    {left:13,top:81,width:29,height:30,angle:-9},
    {left:60,top:-8,width:29,height:27,angle:-10}
  ];
  function openArt(i){

    const art=albums[category][i];
    const source=art.project==null?'':'<a class="visit" href="'+games[art.project].href+'">查看《'+games[art.project].title+'》</a>';
    present('<img class="artOriginal" alt="'+art.name+'" src="'+(art.original||art.stage)+'"><p>'+art.name+'</p>'+source);

  }
  function placeCaption(node){
    const img=node.querySelector('img');if(!img.naturalWidth)return;
    const button=node.querySelector('button');
    const availableWidth=button.clientWidth,availableHeight=button.clientHeight;
    const ratio=img.naturalWidth/img.naturalHeight;
    const width=Math.min(availableWidth,availableHeight*ratio);
    const height=width/ratio;
    img.style.width=width+'px';img.style.height=height+'px';
    const caption=node.querySelector('figcaption');
    caption.style.top=((availableHeight-height)/2+height+7)+'px';
    caption.style.maxWidth=Math.min(availableWidth,width+24)+'px';
  }
  function syncThumbs(){
    layoutThumbs();
    strip.classList.toggle('has-overflow',data.arts.length>1);
  }
  function layoutThumbs(){
    if(category)return;
    const orbit=strip.querySelector('.thumb-orbit');
    if(!orbit||!thumbButtons.length)return;
    const width=strip.clientWidth,compact=innerWidth<=700;
    const sag=Math.min(compact?110:155,width*(compact ? .22 : .14));
    const radius=width*width/(8*sag)+sag/2;
    const centerY=12+sag+thumbButtons[0].offsetHeight/2;
    const offset=strip.scrollLeft;
    // Scroll position is distance along one stationary circle, not a translated curve.
    thumbButtons.forEach(button=>{
      const angle=(Number(button.dataset.slot)*thumbPitch-offset)/radius;
      const visible=Math.abs(angle)<Math.PI/2;
      button.style.visibility=visible?'visible':'hidden';
      button.tabIndex=visible?0:-1;
      button.style.left=(visible?offset+width/2+radius*Math.sin(angle):0)+'px';
      button.style.top=(centerY+radius*(Math.cos(angle)-1)-button.offsetHeight/2)+'px';
      button.style.setProperty('--thumb-angle',(-angle*180/Math.PI)+'deg');
    });
    const arc=orbit.querySelector('.thumb-arc');
    const edgeY=centerY+Math.sqrt(radius*radius-width*width/4)-radius;
    arc.setAttribute('viewBox',`0 0 ${width} ${strip.clientHeight}`);
    arc.style.left=offset+'px';arc.style.width=width+'px';arc.style.height=strip.clientHeight+'px';
    arc.querySelector('path').setAttribute('d',`M0 ${edgeY}A${radius} ${radius} 0 0 0 ${width} ${edgeY}`);
    strip.dataset.arcRadius=String(radius);
    strip.dataset.arcCenterY=String(centerY-radius);
  }
  function layout() {
    if(category)return;
    const orbit=strip.querySelector('.thumb-orbit');
    if(orbit){
      const position=thumbPitch?strip.scrollLeft/thumbPitch:(data.arts.length>1?data.arts.length:0);
      thumbPitch=innerWidth<=700?103:innerWidth<=1050?125:145;
      const required=strip.clientWidth+Math.max(0,thumbButtons.length-1)*thumbPitch;
      orbit.style.width=required+'px';orbit.style.minWidth=required+'px';
      strip.style.overflowX='auto';strip.style.overflowY='hidden';
      strip.scrollLeft=position*thumbPitch;
    }
    syncThumbs();
    const nextArt=(focused+1)%nodes.length;around=[nextArt,...orbitQueue.filter(i=>i!==focused&&i!==nextArt).slice(0,4)];
    const positions=innerWidth<=700?mobileSlots:slots;
    nodes.forEach((node,i)=>{
      const slot=i===focused?0:around.indexOf(i)+1;
      const visible=i===focused||around.includes(i);
      const pos=positions[visible?slot:1];
      node.className=i===focused?'focus-art':i===nextArt?'orbit-art next-art':'orbit-art';
      Object.assign(node.style,{left:pos.left+'%',top:pos.top+'%',width:pos.width+'%',height:pos.height+'%',transform:'rotate('+pos.angle+'deg)',zIndex:i===focused?3:i===nextArt?4:2,visibility:visible?'visible':'hidden',pointerEvents:visible?'auto':'none'});
      node.querySelector('figcaption').hidden=i!==focused&&i!==nextArt;node.querySelector('figcaption').firstChild.textContent=data.arts[i].name+' ';
      node.querySelector('button').setAttribute('aria-label',i===focused?'放大'+data.arts[i].name:'聚焦'+data.arts[i].name);
      if(visible&&!node.querySelector('img').getAttribute('src'))setImageSource(node.querySelector('img'),i===focused?data.arts[i].stage:data.arts[i].thumb);
      if(i===focused||i===nextArt)setImageSource(node.querySelector('img'),data.arts[i].stage);
      if(visible)placeCaption(node);
    });
    thumbButtons.forEach(button=>{const active=Number(button.dataset.artIndex)===focused;button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active));});
  }
  async function rearrange(change) {
    if(busy)return;busy=true;
    const before=nodes.map(node=>({rect:node.getBoundingClientRect(),visible:node.style.visibility!=='hidden',transform:node.style.transform}));
    change();layout();
    if(!reduced.matches){
      const motions=[];
      nodes.forEach((node,n)=>{
        const old=before[n];const visible=node.style.visibility!=='hidden';const base=node.style.transform;
        if(visible){
          const next=node.getBoundingClientRect();
          const start=old.visible&&old.rect.width?`translate(${old.rect.left-next.left}px,${old.rect.top-next.top}px) scale(${old.rect.width/next.width},${old.rect.height/next.height}) ${base}`:`translate(${next.left<innerWidth/2?-35:35}px,20px) scale(.78) ${base}`;
          motions.push(node.animate([{transform:start,opacity:old.visible?1:0},{transform:base,opacity:1}],{duration:720,easing:'cubic-bezier(.22,.75,.25,1)',transformOrigin:'0 0'}).finished.catch(()=>{}));
        }else if(old.visible){
          Object.assign(node.style,{left:(old.rect.left-stage.getBoundingClientRect().left)+'px',top:(old.rect.top-stage.getBoundingClientRect().top)+'px',width:old.rect.width+'px',height:old.rect.height+'px',visibility:'visible',transform:old.transform,pointerEvents:'none',zIndex:1});
          motions.push(node.animate([{opacity:1,transform:old.transform},{opacity:0,transform:old.transform+' scale(.86)'}],{duration:380,easing:'ease-in'}).finished.catch(()=>{}).then(()=>{node.style.visibility='hidden';}));
        }
      });
      await Promise.all(motions);
    }
    layout();busy=false;
  }
  function centerThumb(i) {
    stopThumbMotion();
    const start=strip.scrollLeft,loop=thumbLoop();
    if(!loop)return;
    const delta=((i*thumbPitch-start+loop/2)%loop+loop)%loop-loop/2;
    if(reduced.matches){setThumbOffset(start+delta);syncThumbs();return;}
    const began=performance.now();
    function slide(now){
      const p=Math.min(1,(now-began)/480),eased=1-Math.pow(1-p,3);
      setThumbOffset(start+delta*eased);syncThumbs();
      if(p<1)thumbFrame=requestAnimationFrame(slide);
    }
    thumbFrame=requestAnimationFrame(slide);
  }
  async function focus(i,fromThumb=false) {
    if(busy)return;
    centerThumb(i);
    if(i===focused){if(!fromThumb)openArt(i);return;}
    await rearrange(()=>{
      const previous=focused;const slot=around.indexOf(i);
      const visibleRest=around.filter(n=>n!==i);
      const hiddenFirst=orbitQueue.filter(n=>n!==i&&n!==previous&&!visibleRest.includes(n));
      orbitQueue=[...hiddenFirst,...visibleRest.filter(n=>n!==previous)];
      orbitQueue.splice(slot>=0?slot:4,0,previous);
      focused=i;around=orbitQueue.slice(0,5);
    });
  }
  function rotateOrbit(){return rearrange(()=>{orbitQueue.push(...orbitQueue.splice(0,4));around=orbitQueue.slice(0,5);});}

  function loadIllustrations(){
    stage.setAttribute('aria-label',names[0]);
    data.arts.forEach((art,i)=>{
    const figure=make('figure','orbit-art');const button=make('button');button.type='button';
    const img=make('img');img.alt=art.name;img.loading='lazy';img.decoding='async';img.addEventListener('load',()=>placeCaption(figure));button.append(img);button.addEventListener('click',()=>focus(i));
    const caption=make('figcaption','',art.name+' ');caption.append(make('span','',String(i+1).padStart(2,'0')+' / '+String(data.arts.length).padStart(2,'0')));
    figure.style.setProperty('--float-duration',(5.3+i%4*.8)+'s');figure.style.setProperty('--float-delay',(-i*.67)+'s');figure.style.setProperty('--float-y',(7+i%3*3)+'px');figure.style.setProperty('--float-x',(i%2?-5:5)+'px');figure.append(button,caption);nodes.push(figure);
    for(let cycle=0;cycle<(data.arts.length>1?3:1);cycle++){
    const thumb=make('button');thumb.type='button';thumb.setAttribute('aria-label','选择'+art.name);thumb.setAttribute('aria-pressed','false');thumb.dataset.artIndex=String(i);thumb.dataset.slot=String(cycle*data.arts.length+i);
    const small=make('img');small.alt=art.name;small.width=360;small.height=260;small.draggable=false;setImageSource(small,art.thumb);
    thumb.title=art.name;thumb.dataset.number=String(i+1).padStart(2,'0');thumb.style.setProperty('--thumb-x',String(data.arts.length>1?i/(data.arts.length-1):.5));thumb.append(small);thumb.addEventListener('click',()=>focus(i,true));thumbButtons.push(thumb);
    }
  });
  stage.replaceChildren(...nodes);const thumbOrbit=make('div','thumb-orbit');thumbOrbit.innerHTML='<svg class=thumb-arc viewBox="0 0 1200 240" preserveAspectRatio=none aria-hidden=true><path d="M25 20Q600 390 1175 20"/></svg>';thumbOrbit.append(...thumbButtons);strip.replaceChildren(thumbOrbit);

    layout();
    setThumbOffset((data.arts.length+focused)*thumbPitch);
    syncThumbs();
  }
  // 插画保留散页与环形缩略图，设定稿按项目排在同一跨页。
  const flip=document.querySelector('.flipBook');
  const book=make('div','projectBook');
  book.id='projectArt';
  flip.setAttribute('aria-controls','artStage projectArt');
  book.hidden=true;
  stage.before(book);
  const chapters=[
    {name:'TROY',project:1,works:[0,1,2],label:'角色设定与半身像'},
    {name:'堂吉诃德',project:0,works:[3,4,5],label:'角色与场景立绘'}
  ];
  const indexBar=make('div','chapterMarks');
  indexBar.setAttribute('role','group');
  indexBar.setAttribute('aria-label','按游戏翻阅');
  const spread=make('div','artSpread');
  book.append(indexBar,spread);
  chapters.forEach(({name},i)=>{
    const marker=make('button','',name);
    marker.onclick=()=>turnPage(i);
    indexBar.append(marker);
  });
  function turnPage(i){
    const chapter=chapters[i];
    [...indexBar.children].forEach((tab,j)=>tab.setAttribute('aria-pressed',String(i===j)));
    const front=make('div','artLeaf'),back=make('div','artLeaf');
    const head=make('div','leafHead');
    head.append(make('small','', '0'+(i+1)+'   /   '+chapter.label),make('h3','',games[chapter.project].title));
    front.append(head);
    chapter.works.forEach((id,n)=>{
      const art=albums[1][id];
      const plate=make('button','artPlate');
      const img=make('img');
      img.src=art.stage;img.alt=art.name;
      plate.append(img,make('span','',art.name));
      plate.onclick=()=>openArt(id);
      (n?back:front).append(plate);
    });
    const link=make('a','albumLink','查看作品档案');
    link.href=games[chapter.project].href;
    back.append(link);
    spread.dataset.project=chapter.project;
    spread.replaceChildren(front,back);
    if(!reduced.matches && !matchMedia("(max-width: 760px)").matches)back.animate([{transform:'perspective(1000px) rotateY(-30deg)'},{transform:'none'}],{duration:350,easing:'ease-out'});
  }
  turnPage(0);
  function updateCover(){
    const other=1-category;
    flip.lastElementChild.textContent='翻到'+names[other];
    flip.querySelectorAll('img').forEach((img,k)=>img.src=albums[other][(category?[5,0]:[4,3])[k]].thumb);
  }
  updateCover();
  flip.onclick=()=>{
    stopThumbMotion();
    category=1-category;
    const bound=category===1;
    book.hidden=!bound;
    gallery.classList.toggle('bound',bound);
    updateCover();
    if(!bound)layout();
    if(!reduced.matches)(bound?book:stage).animate([{opacity:.45,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:300});
  };
  strip.tabIndex=0;strip.setAttribute('role','group');
  strip.setAttribute('aria-label','拖动画作，或使用左右方向键选择绘画作品');
  let drag=null,suppressClickUntil=0;
  strip.addEventListener('pointerdown',event=>{
    if(event.button!==0||!event.isPrimary)return;
    stopThumbMotion();
    drag={id:event.pointerId,startX:event.clientX,startY:event.clientY,x:event.clientX,time:performance.now(),velocity:0,active:false};
  });
  strip.addEventListener('pointermove',event=>{
    if(drag?.id!==event.pointerId)return;
    const dx=event.clientX-drag.startX,dy=event.clientY-drag.startY;
    if(!drag.active){
      if(Math.max(Math.abs(dx),Math.abs(dy))<6)return;
      // Keep vertical touch gestures available for scrolling the page.
      if(Math.abs(dy)>Math.abs(dx)){drag=null;return;}
      drag.active=true;strip.setPointerCapture(event.pointerId);strip.classList.add('dragging');
    }
    event.preventDefault();
    const now=performance.now(),step=drag.x-event.clientX,elapsed=Math.max(1,now-drag.time);
    drag.velocity=drag.velocity*.35+Math.max(-2.5,Math.min(2.5,step/elapsed))*.65;
    setThumbOffset(strip.scrollLeft+step);syncThumbs();drag.x=event.clientX;drag.time=now;
  });
  function finishDrag(event){
    if(drag?.id!==event.pointerId)return;
    const previous=drag;drag=null;strip.classList.remove('dragging');
    if(strip.hasPointerCapture(event.pointerId))strip.releasePointerCapture(event.pointerId);
    if(!previous.active)return;
    suppressClickUntil=performance.now()+300;
    if(event.type!=='pointerup'||reduced.matches)return;
    let velocity=performance.now()-previous.time<100?previous.velocity:0,last=performance.now();
    function coast(now){
      const elapsed=Math.min(32,now-last);last=now;
      velocity*=Math.exp(-elapsed/180);
      setThumbOffset(strip.scrollLeft+velocity*elapsed);syncThumbs();
      if(Math.abs(velocity)>.02)inertiaFrame=requestAnimationFrame(coast);
    }
    if(Math.abs(velocity)>.02)inertiaFrame=requestAnimationFrame(coast);
  }
  strip.addEventListener('pointerup',finishDrag);strip.addEventListener('pointercancel',finishDrag);
  strip.addEventListener('lostpointercapture',event=>{if(event.target===strip&&drag?.id===event.pointerId&&!strip.hasPointerCapture(event.pointerId)){drag=null;strip.classList.remove('dragging');}});
  strip.addEventListener('click',event=>{if(performance.now()<suppressClickUntil){event.preventDefault();event.stopImmediatePropagation();}},true);
  strip.addEventListener('keydown',event=>{
    const targets={ArrowLeft:(focused-1+data.arts.length)%data.arts.length,ArrowRight:(focused+1)%data.arts.length,Home:0,End:data.arts.length-1};
    if(!(event.key in targets))return;
    event.preventDefault();focus(targets[event.key],true);
  });
  strip.addEventListener('scroll',()=>{setThumbOffset(strip.scrollLeft);syncThumbs();},{passive:true});
  strip.addEventListener('wheel',stopThumbMotion,{passive:true});
  new ResizeObserver(()=>{if(!busy)layout();}).observe(strip);
  document.querySelector('.gallery').classList.add('enhanced');loadIllustrations();
  addEventListener('resize',()=>{if(!busy)layout();});
  const gallery=document.querySelector('.gallery');let galleryVisible=false;

  if(previousView?.chapter){
    flip.click();
    turnPage(Math.max(0,chapters.findIndex(c=>c.name===previousView.chapter)));
  }
  const galleryObserver=new IntersectionObserver(entries=>{galleryVisible=entries[0].isIntersecting;},{threshold:.2});galleryObserver.observe(stage);
  setInterval(()=>{if(!category&&galleryVisible&&!drag&&!busy&&!reduced.matches&&!document.hidden&&!gallery.matches(':hover')&&!gallery.contains(document.activeElement)&&!dialog.open)rotateOrbit();},5600);

})();
