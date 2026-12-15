// 每个水层独立铺开。装饰不参与排版，也不改变滚动手势。
(() => {
  const fish = '<path d="M0 6 7 9Q19-1 32 8Q20 17 7 10L0 15Q3 10 0 6Z"/>';
  const school = [[2,39,1],[27,21,.6],[58,40,.78],[81,60,.55],[110,44,.8],[130,28,.4],[108,19,.6],[154,40,.36],[179,29,.28],[40,70,.5],[77,80,.31]];
  const shoal = school.map(([x,y,s])=>`<g transform="translate(${x} ${y}) scale(${s}) rotate(-9)">${fish}</g>`).join('');
  // 泡沫集中在画面边缘，整簇浮动，不拦截鼠标或触摸。
  const foam = [[26,132,16],[54,116,7],[77,92,11],[58,74,4],[43,54,7],[68,24,3],[50,10,2],[19,96,2],[39,160,4],[85,54,2]]
    .map(([x,y,r])=>`<g transform="translate(${x} ${y})">
      <circle class="pearl" r="${r}"/>
      <path class="shine" d="M${-r*.73} ${-r*.14} Q${-r*.56} ${-r*.68} ${-r*.12} ${-r*.74}"/>
      <path d="M${r*.75} ${r*.21}q${-r*.14} ${r*.44} ${-r*.6} ${r*.55}"/>
    </g>`).join('')+'<path class="fleck" d="M22 57q0 9 7 9-7 1-7 9-1-8-7-9 6 0 7-9M76 119q0 6 5 6-5 1-5 6-1-5-5-6 4 0 5-6"/>';
  let seed=612;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  const onScreen=new IntersectionObserver(entries=>{
    for(const entry of entries)entry.target.classList.toggle('inView',entry.isIntersecting);
  },{rootMargin:'100px'});
  for(const section of document.querySelectorAll('#gallery, .folio.notes, #contact')){
    const layer=document.createElement('div');
    layer.className='depthField';
    layer.setAttribute('aria-hidden','true');
    if(section.id==='gallery')layer.innerHTML='<i class="sun"></i>';
    if(section.id!=='contact')for(const side of ['a','b']){
      layer.insertAdjacentHTML('beforeend',`<svg class="shoal-${side}" viewBox="0 0 200 105">${shoal}</svg>`);
    }
    for(let n=0;n<(section.id==='contact'?32:92);n++){
      const speck=document.createElement('i');
      const bubble=n%6===0;
      speck.className=bubble?'drift ring':'drift';
      speck.style.cssText=`left:${random()*99}%;top:${random()*100}%;--r:${bubble?5+random()*16:1+random()*2.5}px;--alpha:${.25+random()*.64};--duration:${7+random()*13}s;--delay:-${random()*15}s`;
      layer.append(speck);
    }
    const edges = section.id==='contact' ? [['left','8%',45],['right','6%',26],['right','20%',62]]
      : [['left','1%',11],['right','0%',37],['left','4%',64],['right','7%',79]];
    edges.forEach(([side,inset,top],i)=>{
      layer.insertAdjacentHTML('beforeend',`<svg viewBox="0 0 104 175" class="foam" style="${side}:${inset};top:${top}%;--phase:-${i*3}s"><g transform="${i%2?'translate(104 0) scale(-1 1)':''}">${foam}</g></svg>`);
    });
    section.append(layer);
    onScreen.observe(layer);
  }
})();
