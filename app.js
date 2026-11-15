/* Yusuf's navigation and interactive portrait. */
(() => {
 const toggle=document.querySelector('.menu-toggle'),nav=document.querySelector('header nav');
 function close(){toggle.setAttribute('aria-expanded','false');nav.classList.remove('open');}
 toggle.addEventListener('click',()=>{const open=toggle.getAttribute('aria-expanded')!=='true';toggle.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open);});
 nav.addEventListener('click',e=>{if(e.target.closest('a'))close();});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')close();});
 // Slow 3D cube roll: the next word is visible on the adjoining face.
 const word=document.getElementById('rotating-word');
 if(word){
  const words=['SYSTEM','MODEL','INTERFACE','EXPECTED'];
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const windowEl=word.parentElement,rotor=document.createElement('span');
  rotor.className='word-cube';windowEl.append(rotor);rotor.append(word);
  const next=document.createElement('em');next.className='cube-next';rotor.append(next);
  let index=0,busy=false;
  setInterval(async()=>{
   if(document.hidden||motion.matches||busy)return;
   busy=true;
   const depth=windowEl.clientHeight/2;
   word.style.transform=`translateZ(${depth}px)`;
   next.style.transform=`rotateX(-90deg) translateZ(${depth}px)`;
   next.textContent=words[(index+1)%words.length];
   rotor.style.transform=`translateZ(-${depth}px) rotateX(0deg)`;
   const turn=rotor.animate([
    {transform:`translateZ(-${depth}px) rotateX(0deg)`},
    {transform:`translateZ(-${depth}px) rotateX(90deg)`}
   ],{duration:1600,easing:'cubic-bezier(.65,0,.25,1)',fill:'forwards'});
   try{
    await turn.finished;
    index=(index+1)%words.length;word.textContent=words[index];
   }finally{
    turn.cancel();rotor.style.transform=`translateZ(-${depth}px) rotateX(0deg)`;
    next.textContent='';busy=false;
   }
  },5600);
 }
 const canvas=document.getElementById('portrait');if(!canvas)return;
 const ctx=canvas.getContext('2d'),image=new Image(),reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let points=[],width=0,height=0,frame=0,visible=false;const mouse={x:-1000,y:-1000};
 function draw(){frame=0;if(!visible)return;ctx.clearRect(0,0,width,height);let moving=false;
  for(const p of points){const dx=p.ox-mouse.x,dy=p.oy-mouse.y,d=Math.hypot(dx,dy),f=!reduce.matches&&d<300?(1-d/300)**2*64:0,tx=p.ox+dx/(d||1)*f,ty=p.oy+dy/(d||1)*f;p.x+=(tx-p.x)*.2;p.y+=(ty-p.y)*.2;if(Math.abs(tx-p.x)+Math.abs(ty-p.y)>.1)moving=true;ctx.globalAlpha=p.alpha;ctx.fillStyle='#fff';if(p.size<=1){const size=Math.max(1,p.size);ctx.fillRect(p.x-size/2,p.y-size/2,size,size);}else{ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,Math.PI*2);ctx.fill();}}ctx.globalAlpha=1;if(moving)frame=requestAnimationFrame(draw);
 }
 function requestDraw(){if(!frame&&visible)frame=requestAnimationFrame(draw);}
 function rebuild(){if(!image.naturalWidth)return;const r=canvas.getBoundingClientRect();width=Math.max(1,Math.floor(canvas.clientWidth||r.width));height=Math.max(1,Math.floor(canvas.clientHeight||r.height));const dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
  const off=document.createElement('canvas');off.width=width;off.height=height;const sample=off.getContext('2d',{willReadFrequently:true}),scale=Math.max(width/image.naturalWidth,height/image.naturalHeight),iw=image.naturalWidth*scale,ih=image.naturalHeight*scale,left=(width-iw)/2;sample.drawImage(image,left,0,iw,ih);const data=sample.getImageData(0,0,width,height).data;points=[];
  for(let y=0;y<height;y+=3)for(let x=0;x<width;x+=3){const i=(y*width+x)*4;let light=(data[i]+data[i+1]+data[i+2])/765;light=window.OMNIRA_PORTRAIT_TONE(light,(x-left)/iw,y/ih,data,width,x,y);light=Math.max(0,Math.min(1,(light-.5)*2+.5));if(light<.32)continue;const strength=(light-.32)/.68,noise=Math.sin(x*12.9898+y*78.233)*43758.5453,variation=1+(noise-Math.floor(noise)-.5)*.02;points.push({ox:x,oy:y,x,y,size:strength**.72*Math.max(.2,variation),alpha:strength});}requestDraw();
 }
 canvas.addEventListener('pointermove',e=>{const r=canvas.getBoundingClientRect();mouse.x=(e.clientX-r.left)*width/r.width;mouse.y=(e.clientY-r.top)*height/r.height;requestDraw();});canvas.addEventListener('pointerleave',()=>{mouse.x=mouse.y=-1000;requestDraw();});
 new ResizeObserver(rebuild).observe(canvas);new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)requestDraw();else{cancelAnimationFrame(frame);frame=0;}},{threshold:.01}).observe(canvas);image.onload=rebuild;image.src='/assets/hero-photo.jpg';
})();
