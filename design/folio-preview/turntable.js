// 参考 GuLu-Mi/NSVault 的 shelf.js、viewer.js 和 CartridgeModel.swift。
// 交互适配纵向转盘。许可见 NSVault-LICENSE.txt。封面来自本地作品。
(()=>{
const T=THREE,canvas=$('canvas'),scene=new T.Scene(),cam=new T.PerspectiveCamera(24,1,.1,100);
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));cam.position.z=30;
scene.add(new T.HemisphereLight(0xfffaff,0xffeee3,1.8));
const light=new T.DirectionalLight(0xffffff,2);light.position.set(-4,6,5);scene.add(light);
const material=c=>new T.MeshStandardMaterial({color:c,roughness:.62});
const coal=material(0x25242a),red=material(0xd8202b),dark=material(0x131116),gold=material(0xeebc61);
function put(g,geo,m,x=0,y=0,z=0){let o=new T.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o}
function rect(w,h,r){
 const s=new T.Shape(),a=w/2,b=h/2;
 s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);return s
}
const outline=rect(2.08,3.06,.2);

const lines=(a,b)=>new T.LineCurve(new T.Vector2(...a),new T.Vector2(...b));
const corners=[[1.04,-1.33],[1.04,-.96],[.94,-.96],[.94,-.65],[1.04,-.65],[1.04,1.33]];
outline.curves.splice(2,1,...corners.slice(1).map((p,i)=>lines(corners[i],p)));
const shell=new T.ExtrudeGeometry(outline,{depth:.27,bevelThickness:.03,bevelSize:.029,bevelSegments:3});
const groove=new T.BoxGeometry(.68,.065,.015),contact=new T.BoxGeometry(.117,.62,.015);
const clamp=(n,l,h)=>Math.max(l,Math.min(h,n)),N=games.length,mod=n=>(n%N+N)%N;
let position=0,target=0,pointer=null,mode=0,yaw=0,pitch=0,popup=0,zoom=0,width=0,frame,prev=0;
function label(i){
 const c=document.createElement('canvas');c.width=540;c.height=750;
 const ctx=c.getContext('2d'),t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
 const img=new Image();img.onload=()=>{
 ctx.fillStyle='#171722';ctx.fillRect(0,0,540,750);ctx.fillStyle='#d01928';ctx.fillRect(0,0,540,125);
 ctx.textAlign='center';ctx.fillStyle='#fff';ctx.font='bold 46px sans-serif';ctx.fillText('GAME   ARCHIVE',270,80);
 const k=Math.max(540/img.width,530/img.height);ctx.save();ctx.beginPath();ctx.rect(0,125,540,530);ctx.clip();ctx.drawImage(img,270-img.width*k/2,390-img.height*k/2,img.width*k,img.height*k);ctx.restore();
 ctx.font='32px monospace';ctx.fillText('GRIM  •  0'+(i+1)+'  /  DEMO',270,718);t.needsUpdate=true;wake()};
 img.src=coverImages[i];return new T.MeshBasicMaterial({map:t})
}
const objects=games.map((game,i)=>{
 const g=new T.Group(),body=new T.Group(),m=i%3===0?red:coal;g.add(body);scene.add(g);g.userData.idx=i;
 put(body,shell,m,0,0,-.135);
 put(body,new T.BoxGeometry(1.84,2.53,.018),dark,0,-.018,.17);
 put(body,new T.PlaneGeometry(1.79,2.47),label(i),0,-.018,.181);
 put(body,groove,dark,0,1.365,.172);
 const tri=new T.Shape();tri.moveTo(-.14,0);tri.lineTo(.14,0);tri.lineTo(0,-.12);tri.closePath();
 put(body,new T.ShapeGeometry(tri),dark,0,-1.32,.17);
 put(body,new T.BoxGeometry(1.88,.91,.035),dark,0,-1.01,-.172);
 for(let j=0;j<16;j++){let x=(j-7.5)*.111;
 put(body,contact,gold,x,-1.03,-.201).scale.x=.63;
 put(body,new T.BoxGeometry(.035,.93,.05),m,x+.055,-1.05,-.204)}
 for(let j=0;j<3;j++)put(body,groove,dark,0,1.27-.135*j,-.172);
 return g
});

// 径向插槽共用同一圆心。透视相机从上方看向近侧，深度全部交给几何体。
const count=N,dist=23,view=2*dist*Math.tan(Math.PI/15);
let lastTap=0,raised=-1,shown=-1,logged=0;
const readout=$('#readout'),hint=$('.hint');
readout.innerHTML='<button aria-label="上一张">‹</button><span></span><span></span><button aria-label="下一张">›</button>';
const [back,forward]=readout.querySelectorAll('button');
function size(){
 const w=canvas.clientWidth,h=canvas.clientHeight;
 width=w/h*view;
 cam.aspect=w/h;cam.updateProjectionMatrix();
 renderer.setSize(w,h,false);wake()
}
function wake(){if(!frame)frame=requestAnimationFrame(render)}
function render(now){
 frame=null;
 const dt=clamp((now-prev)/1000,.008,.045);prev=now;
 const ease=(a,b,s)=>reduce||Math.abs(a-b)<.001?b:b+(a-b)*Math.exp(-dt*s);
 const desired=mod(target);
 // 抽出中的卡带始终保留自身身份，完全退回后才让下一张升起。
 const retract=raised>=0&&(raised!==desired||!mode);
 zoom=ease(zoom,mode===2&&!retract&&raised===desired?1:0,15);
 if(retract&&zoom===0){
   popup=ease(popup,0,22);
   if(!popup)raised=-1
 }
 if(!pointer)position=ease(position,target,14);
 if(mode&&raised<0&&position===target)raised=desired;
 if(raised>=0&&!retract)popup=ease(popup,1,17);
 const angle=.42*(1-zoom);
 cam.position.set(0,dist*Math.sin(angle),dist*Math.cos(angle));cam.lookAt(0,0,0);
 const radius=Math.max(7.4,width*.61),left=-width*.13;
 objects.forEach((g,i)=>{
   const theta=(i-position)*2*Math.PI/count;
   const n=Math.atan2(Math.sin(theta),Math.cos(theta))*count/(2*Math.PI);
   // 在画面右侧以外跨过循环接缝，正面各槽位等角排列。
   const a=slotAngle(n);
   const c=Math.cos(a),s=Math.sin(a);
   const focus=i===raised,p=focus?popup:0,z=focus?zoom:0;
   g.visible=focus||zoom<.997;
   // 卡带沿半径排布，前后相邻卡的外壳不会交叉。检视时只把选中的卡提到镜头前。
   g.position.set((left+radius*(1-c)-p*.10)*(1-z),(.2+p*1.35)*(1-z),-radius*s*(1-z)+z*3);
   g.rotation.x=-.09*(1-z)+pitch*z;
   g.children[0].rotation.y=-a*(1-z)+yaw*z;
   const base=Math.min(1.08,width*.132);
   g.scale.setScalar(focus?base+(Math.min(1.91,width*.32)-base)*z:base*(1-zoom))
 });
 renderer.render(scene,cam);
 const selected=mod(Math.round(position));
 if(shown!==selected){
   shown=selected;
   readout.children[1].textContent=games[shown].title;
   readout.children[2].textContent=(shown+1)+' / '+N;

 }
 // 停稳后才翻动右页。经过其他插槽只更新转盘下方的索引。
 if(!pointer && !retract && position===target && logged!==selected){
   logged=selected;
   window.showLog(selected);
 }
 if(retract||(!pointer&&(position!==target||popup!==(mode?1:0)||zoom!==(mode===2?1:0))))wake()
}
function setMode(next){
 mode=next;
 if(mode!==2){pitch=0;yaw=0;lastTap=0}
 hint.textContent=['上下拨动 · 停稳选中','上下拨动 · 点选中的卡带检视','拖动旋转 · 双击回正'][mode];
 $('#inspect').textContent=mode===2?'返回转盘':'360° 检视';
 back.disabled=forward.disabled=mode===2;
 wake()
}
function step(d){if(mode!==2&&!pointer){target+=d;setMode(1)}}
back.onclick=()=>step(-1);forward.onclick=()=>step(1);
function slotAngle(n){
 const a=(n<0?n*.49-.205*Math.sin(Math.min(1,-n)*Math.PI/2)*Math.min(1,4+n):n*.49)+Math.sign(n)*Math.max(0,Math.abs(n)-2.7)**2*((Math.PI-1.96)/1.69);
 return a
}
// 从中心卡在屏幕上的投影反算转盘位置，补偿近端与远端的透视速度差。
function follow(dy){
 const sign=Math.sign(dy),radius=Math.max(7.4,width*.61);
 const screenY=f=>{
   const z=-radius*Math.sin(slotAngle(-sign*f));
   return new T.Vector3(0,.2,z).project(cam).y
 };
 const origin=screenY(0);
 const pixels=f=>Math.abs(screenY(f)-origin)*canvas.clientHeight/2;
 const span=pixels(1),distance=Math.abs(dy);
 if(span<8)return dy/(canvas.clientHeight*.205);
 if(distance>=span)return sign*(1+(distance-span)/(canvas.clientHeight*.205));
 let lo=0,hi=1;
 for(let i=0;i<11;i++){
   const mid=(lo+hi)/2;
   if(pixels(mid)<distance)lo=mid;else hi=mid
 }
 return sign*(lo+hi)/2
}
function pick(e){
 const b=canvas.getBoundingClientRect(),ray=new T.Raycaster();
 ray.setFromCamera({x:2*(e.clientX-b.x)/b.width-1,y:1-2*(e.clientY-b.y)/b.height},cam);
 let hit=ray.intersectObjects(objects.filter(g=>g.visible),true)[0]?.object;
 while(hit&&hit.userData.idx===undefined)hit=hit.parent;
 return hit?.userData.idx
}
canvas.onpointerdown=e=>{
 if(pointer||e.button!==0)return;
 canvas.setPointerCapture(e.pointerId);
 pointer={id:e.pointerId,x:e.clientX,y:e.clientY,start:position,idx:pick(e),speed:0,t:e.timeStamp,drag:false,yaw,pitch}
};
canvas.onpointermove=e=>{
 const p=pointer;if(!p||p.id!==e.pointerId)return;
 const dx=e.clientX-p.x,dy=e.clientY-p.y;
 if(!p.drag&&(mode===2?Math.hypot(dx,dy):Math.abs(dy))<5)return;
 if(!p.drag&&mode!==2)setMode(0);
 p.drag=true;
 if(mode===2){
   const unit=Math.PI/(Math.min(canvas.clientWidth,canvas.clientHeight)*.62);
   yaw=p.yaw+dx*unit;pitch=clamp(p.pitch+dy*unit*.62,-1.32,1.32)
 }else{
   const t=Math.max(4,e.timeStamp-p.t),next=p.start+follow(dy);
   const speed=clamp((next-position)*1000/t,-10,10);
   if(speed*p.speed<0)p.speed=0;
   p.speed+=(speed-p.speed)*(1-Math.exp(-t/42));p.t=e.timeStamp;
   position=next;target=Math.round(position)
 }
 wake()
};
canvas.onpointerup=e=>{
 const p=pointer;if(!p||e.pointerId!==p.id)return;pointer=null;
 if(mode===2){
   if(!p.drag){
     if(lastTap&&e.timeStamp-lastTap<340){pitch=yaw=0;lastTap=0}
     else lastTap=e.timeStamp
   }else lastTap=0;
   wake();return
 }
 if(p.drag){
   const v=reduce?0:p.speed*Math.exp(-Math.max(0,e.timeStamp-p.t-20)/42);
   const distance=position-p.start;
   target=Math.round(position+clamp(v*.067,-.49,.49));
   if(Math.abs(distance)>.32&&target===Math.round(p.start))target+=Math.sign(distance);
   setMode(1)
 }else if(p.idx===undefined)setMode(0);
 else{
   const same=mode===1&&raised===p.idx&&mod(target)===p.idx;
   target=p.idx+N*Math.round((position-p.idx)/N);
   setMode(same?2:1)
 }
};
canvas.onlostpointercapture=canvas.onpointercancel=e=>{
 if(pointer?.id!==e.pointerId)return;
 pointer=null;target=Math.round(position);setMode(mode===2?2:1)
};
canvas.ondblclick=()=>{pitch=yaw=0;wake()};
$('#inspect').onclick=()=>setMode(mode===2?1:2);
canvas.onkeydown=e=>{
 if(e.key==='Escape')setMode(mode===2?1:0);
 if(e.key==='Enter')setMode(mode===1?2:1);
 if(e.key.startsWith('Arrow')){
   e.preventDefault();let d=['ArrowDown','ArrowRight'].includes(e.key)?1:-1;
   if(mode!==2)step(d);
   else{if(['ArrowLeft','ArrowRight'].includes(e.key))yaw+=d*.35;else pitch=clamp(pitch+d*.2,-1.32,1.32);wake()}
 }
};
new ResizeObserver(size).observe(canvas);size();setMode(1)
})();
