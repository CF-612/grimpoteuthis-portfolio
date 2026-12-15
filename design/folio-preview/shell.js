(() => {
  const data = window.portfolioData;
  if (!data) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function syncMotion() {
    document.body.classList.toggle('moving', !reduced.matches && !document.hidden);
  }
  reduced.addEventListener('change', syncMotion);
  document.addEventListener('visibilitychange', syncMotion);
  syncMotion();

  const scene=document.querySelector('.mail-scene');const mailbox=document.querySelector('.mailbox');let timer;let wasOpen=false;
  // Eye-level view matching the reference sketch: horizontal front edges,
  // a foreshortened tube, and a door swinging outward about the left hinge.
  const door=mailbox.querySelector('.mail-door');
  const letter=mailbox.querySelector('.mail-letter');
  const decoration=mailbox.querySelector('.door-decoration');
  const panel=mailbox.querySelector('.door-panel');
  const interior=mailbox.querySelector('.door-interior');
  let mailProgress=0,mailFrame=0;
  function drawMailbox(progress){
    const angle=Math.min(1,progress/.64)*110*Math.PI/180;
    const x=.75*Math.cos(angle)-.72*Math.sin(angle);
    const y=.06*Math.sin(angle);
    door.style.transform=`matrix(${x},${y},0,-1,112,234)`;
    const slide=Math.max(0,Math.min(1,(progress-.48)/.52));
    const depth=120-220*slide;
    // The letter grows gently after it emerges, keeping its center on the exit path.
    const emerge=Math.max(0,Math.min(1,(slide-.35)/.65));
    const scale=1+.6*emerge*emerge*(3-2*emerge);
    letter.style.transform=`matrix(${.75*scale},0,0,${-scale},${112+.72*depth-(scale-1)*.75*61},${234-.06*depth+(scale-1)*60})`;
    // In this turned view the edge-on point is at about 46 degrees, not 90.
    // Choose the visible face using the projected plane orientation.
    const backFacing=x<0;
    decoration.style.visibility=backFacing?'hidden':'visible';
    interior.style.visibility=backFacing?'visible':'hidden';
    panel.setAttribute('fill',backFacing?'#76648f':'url(#doorPearl)');
  }
  function animateMailbox(){
    cancelAnimationFrame(mailFrame);
    const target=scene.classList.contains('open')?1:0;
    const initial=mailProgress,start=performance.now();
    const duration=reduced.matches?0:1100*Math.abs(target-initial);
    function tick(now){
      const t=duration?Math.min(1,(now-start)/duration):1;
      const eased=t*t*(3-2*t);
      mailProgress=initial+(target-initial)*eased;
      drawMailbox(mailProgress);
      if(t<1)mailFrame=requestAnimationFrame(tick);
    }
    mailFrame=requestAnimationFrame(tick);
  }
  drawMailbox(0);
  new MutationObserver(animateMailbox).observe(scene,{attributes:true,attributeFilter:['class']});
  const open=()=>{clearTimeout(timer);scene.classList.add('open');mailbox.setAttribute('aria-expanded','true');};
  const close=()=>{scene.classList.remove('open');mailbox.setAttribute('aria-expanded','false');};
  mailbox.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse')open();});
  scene.addEventListener('pointerleave',event=>{if(event.pointerType==='mouse')timer=setTimeout(close,250);});
  scene.addEventListener('focusin',open);scene.addEventListener('focusout',()=>{if(!scene.contains(document.activeElement))timer=setTimeout(close,250);});
  mailbox.addEventListener('pointerdown',()=>{wasOpen=scene.classList.contains('open');});
  mailbox.addEventListener('click',event=>{if(event.pointerType==='mouse')open();else wasOpen?close():open();});
  document.querySelector('.copy-email').addEventListener('click',async()=>{
    const status=document.querySelector('.copy-status');
    const address='2122457659@qq.com';
    try {
      if(!navigator.clipboard?.writeText)throw new Error('Clipboard API unavailable');
      await navigator.clipboard.writeText(address);
      status.textContent='已复制';
    } catch {
      // HTTP LAN pages lack Clipboard API; use the current button gesture as a fallback.
      const field=document.createElement('textarea');
      field.value=address;field.readOnly=true;field.setAttribute('aria-hidden','true');
      Object.assign(field.style,{position:'fixed',left:'-9999px',top:'0',fontSize:'16px'});
      const previous=document.activeElement;document.body.append(field);field.select();field.setSelectionRange(0,address.length);
      let copied=false;try{copied=document.execCommand('copy');}catch{}
      field.remove();previous?.focus({preventScroll:true});
      status.textContent=copied?'已复制':'自动复制失败，请选中上方邮箱地址复制';
    }
  });
  scene.classList.add('mail-ready');

  function placeMailHint(){
    const svg=document.querySelector('.mail-geometry'),hint=document.querySelector('.mailbox-hint');
    const matrix=svg.getScreenCTM();if(!matrix)return;
    const tip=new DOMPoint(157,88).matrixTransform(matrix);
    const section=document.querySelector('#contact').getBoundingClientRect();
    hint.style.left=(tip.x-section.left-136)+'px';hint.style.top=(tip.y-section.top-110)+'px';
  }
  addEventListener('resize',placeMailHint);placeMailHint();
  const hero=document.querySelector('.hero');
  const foreground=hero.querySelector('.hero-main');
  const cloudBank=document.querySelector('.scroll-clouds');
  let cloudFrame=0,cloudTravel=0,cloudTime=0;
  const cloudStarts=[.06,.14,.24,.32,.40,.48,.55,.62,.68,.74,.80];
  function updateClouds(time){
    cloudFrame=0;
    const box=hero.getBoundingClientRect();
    const target=reduced.matches?0:Math.max(0,Math.min(1.15,-box.top/box.height));
    const dt=cloudTime?Math.min(32,time-cloudTime):16;cloudTime=time;
    cloudTravel+= (target-cloudTravel)*(1-Math.exp(-dt/320));
    if(Math.abs(target-cloudTravel)<.0001)cloudTravel=target;
    const mobile=innerWidth<=700;
    // The first two puffs are smaller; later groups build up over a longer scroll range.
    const positions=mobile?[[.69,.76,.48],[.29,.84,.53],[.02,.84,.88],[.38,.61,.95],[.08,.70,.93],[.72,.54,1],[-.08,.77,.88],[.44,.43,.92],[.12,.55,.87],[.71,.35,.99],[.30,.46,.96]]:
      [[.75,.73,.24],[.53,.83,.27],[.40,.84,.39],[.62,.61,.45],[.43,.75,.42],[.86,.55,.46],[.30,.87,.38],[.57,.43,.46],[.38,.59,.40],[.81,.39,.48],[.47,.51,.44]];
    cloudBank.querySelectorAll('.cloud-piece').forEach((cloud,i)=>{
      const local=Math.max(0,Math.min(1,(cloudTravel-cloudStarts[i])/(i<2?.30:.28)));
      const eased=local*local*(3-2*local);
      const [x,y,w]=positions[i];cloud.style.width=(w*100)+'%';
      cloud.style.opacity=String(eased);cloud.style.transform=`translate(${x*box.width}px,${(1.04+(y-1.04)*eased)*box.height}px) rotate(${[-8,6,-4,9,-6][i%5]}deg)`;
    });
    foreground.style.setProperty('--fall', Math.min(1,cloudTravel)*box.height*.085+'px');
    const conceal=Math.max(0,Math.min(1,(cloudTravel-.77)/.16));
    document.querySelector('.hero-character').style.opacity=String(1-conceal*conceal*(3-2*conceal));
    if(Math.abs(target-cloudTravel)>.0001)requestClouds();else cloudTime=0;
  }
  function requestClouds(){if(!cloudFrame)cloudFrame=requestAnimationFrame(updateClouds);}
  addEventListener('scroll',requestClouds,{passive:true});addEventListener('resize',requestClouds);reduced.addEventListener('change',requestClouds);requestClouds();
  const aboutObserver=new IntersectionObserver(entries=>{
    if(entries.some(entry=>entry.isIntersecting)){document.querySelector('#about').classList.add('about-visible');aboutObserver.disconnect();}
  },{threshold:.18});aboutObserver.observe(document.querySelector('#about'));
  const navLinks=[...document.querySelectorAll('nav a[href^="#"]')];
  const sections=navLinks.map(link=>document.querySelector(link.hash));
  let frame=0, selected;
  function updateSection(){
    frame=0;
    const line=Math.max(document.querySelector('header').getBoundingClientRect().bottom+24,innerHeight*.34);
    let index=sections.findLastIndex(section=>section.getBoundingClientRect().top<=line);
    if(scrollY+innerHeight>=document.documentElement.scrollHeight-2)index=sections.length-1;
    if(index===selected)return;
    selected=index;
    document.querySelector('header').classList.toggle('submerged',index>=sections.indexOf(document.querySelector('#gallery')));
    navLinks.forEach((link,i)=>{
      link.classList.toggle('current',i===index);
      if(i===index)link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
  }
  function scheduleSection(){if(!frame)frame=requestAnimationFrame(updateSection)}
  addEventListener('scroll',scheduleSection,{passive:true});
  addEventListener('resize',scheduleSection);
  new ResizeObserver(scheduleSection).observe(document.body);
  scheduleSection();
})();
