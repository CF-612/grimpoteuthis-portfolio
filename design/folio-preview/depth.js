// 每个水层独立铺开。装饰不参与排版，也不改变滚动手势。
(() => {
  const fish = '<path d="M0 6 7 9Q19-1 32 8Q20 17 7 10L0 15Q3 10 0 6Z"/>';
  const school = [[2,39,1],[27,21,.6],[58,40,.78],[81,60,.55],[110,44,.8],[130,28,.4],[108,19,.6],[154,40,.36],[179,29,.28],[40,70,.5],[77,80,.31]];
  const shoal = school.map(([x,y,s])=>`<g transform="translate(${x} ${y}) scale(${s}) rotate(-9)">${fish}</g>`).join('');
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
    section.append(layer);
    onScreen.observe(layer);
  }
})();
