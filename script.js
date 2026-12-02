'use strict';
// Replace image: '' with a local path such as 'images/pumpkin.jpg'.
const works = [
 {title:'Infinity Nets',year:'1959 onward',style:'net',image:'',description:'Repeated loops and marks form expansive painted surfaces, challenging the distinction between figure and ground.'},
 {title:'Pumpkin',year:'1994',style:'pumpkin',image:'',description:'The pumpkin is a recurring motif in Kusama’s practice, combining organic volume with carefully repeated dots.'},
 {title:'Infinity Mirror Room – Phalli’s Field',year:'1965',style:'field',image:'',description:'Mirrors multiply a field of soft, spotted sculptures, extending the installation beyond its physical boundaries.'},
 {title:'The Obliteration Room',year:'2002 onward',style:'room-art',image:'',description:'Visitors add colorful stickers to a white domestic environment, gradually transforming its surfaces through collective participation.'},
 {title:'Infinity Mirrored Room – The Souls of Millions of Light Years Away',year:'2013',style:'mirror',image:'',description:'Points of light and reflective surfaces evoke a seemingly boundless celestial space.'},
 {title:'Love Is Calling',year:'2013',style:'love',image:'',description:'A mirrored environment filled with illuminated, spotted sculptural forms brings together color, sound and repetition.'}
];
const $ = id => document.getElementById(id);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
// Accessible artwork gallery and native modal dialog.
function visual(el,work){
 el.className='art-visual '+work.style;el.replaceChildren();
 const label=document.createElement('span');label.textContent='Graphic placeholder';el.append(label);
 if(work.image){const img=new Image();img.alt=work.title;img.loading='lazy';img.addEventListener('load',()=>{label.textContent='Artwork image';});img.addEventListener('error',()=>img.remove());img.src=work.image;el.append(img);}
}
const dialog=$('art-dialog');
works.forEach((work,i)=>{const button=document.createElement('button');button.type='button';button.className='art-card';button.setAttribute('aria-haspopup','dialog');const pic=document.createElement('div');visual(pic,work);pic.setAttribute('aria-hidden','true');const info=document.createElement('div');info.className='art-info';const title=document.createElement('span');title.textContent=work.title;const year=document.createElement('small');year.textContent=work.year+' ↗';info.append(title,year);button.append(pic,info);button.addEventListener('click',()=>{visual($('dialog-visual'),work);$('dialog-title').textContent=work.title;$('dialog-year').textContent=work.year;$('dialog-description').textContent=work.description;dialog.showModal();});$('gallery').append(button);});
$('close-dialog').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
// Scroll-based parallax, limited to a single update per animation frame.
let scrollQueued=false;function parallax(){if(scrollQueued)return;scrollQueued=true;requestAnimationFrame(()=>{document.querySelector('.hero-pattern').style.setProperty('--shift',reduced.matches?'0px':Math.min(window.scrollY*.16,110)+'px');scrollQueued=false;});}window.addEventListener('scroll',parallax,{passive:true});
// A lightweight, procedural infinity tunnel; no external assets required.
const canvas=$('stars'),stage=$('infinity-stage'),ctx=canvas.getContext('2d');let w=0,h=0,phase=0,frame=0,last=0,visible=true,paused=reduced.matches;
const lights=['#fff5b4','#ff3349','#fbd830','#5cd9ff','#a995ff'];
const points=Array.from({length:42},(_,i)=>({angle:i*2.399963,offset:(i*0.618033)%1,color:lights[i%lights.length]}));
function draw(){if(!ctx)return;ctx.clearRect(0,0,w,h);ctx.fillStyle='#050505';ctx.fillRect(0,0,w,h);const cx=w/2,cy=h/2;for(let ring=0;ring<9;ring++){for(const p of points){const z=((ring+p.offset+phase)%9)/9;const radius=Math.pow(z,2.4)*Math.hypot(w,h)*.69;const a=p.angle+ring*.23;const x=cx+Math.cos(a)*radius,y=cy+Math.sin(a)*radius*.83;const size=.55+z*3.1;ctx.globalAlpha=.35+z*.65;ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(x,y,size,0,Math.PI*2);ctx.fill();}}ctx.globalAlpha=1;}
function resize(){const r=stage.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);w=r.width;h=r.height;canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);if(ctx)ctx.setTransform(dpr,0,0,dpr,0,0);draw();}
function tick(t){frame=0;if(paused||!visible)return;phase=(phase+Math.min(last?t-last:16,40)*.00065)%9;last=t;draw();frame=requestAnimationFrame(tick);}
function sync(){if(frame)cancelAnimationFrame(frame);frame=0;last=0;$('motion').textContent=paused?'Play motion':'Pause motion';$('motion').setAttribute('aria-pressed',String(paused));if(!paused&&visible)frame=requestAnimationFrame(tick);else draw();}
new ResizeObserver(resize).observe(stage);new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync();}).observe(stage);$('motion').addEventListener('click',()=>{paused=!paused;sync();});reduced.addEventListener('change',()=>{paused=reduced.matches;sync();parallax();});resize();sync();
// Interactive dot canvas. Percentage coordinates preserve composition on resize.
const room=$('room'),cursor=$('cursor'),dots=[];let selected='#e51e29',position={x:50,y:50};const colors=[['Red','#e51e29'],['Yellow','#f9da28'],['Blue','#2358c6'],['Green','#1d9a64'],['Pink','#f280bd'],['Black','#151515']];
colors.forEach(([name,color])=>{const b=document.createElement('button');b.type='button';b.className='swatch';b.style.setProperty('--swatch',color);b.setAttribute('aria-label',name);b.setAttribute('aria-pressed',String(color===selected));b.addEventListener('click',()=>{selected=color;document.querySelectorAll('.swatch').forEach(el=>el.setAttribute('aria-pressed',String(el===b)));});$('palette').append(b);});
function update(){const n=dots.length;$('count').textContent=n+' '+(n===1?'dot':'dots');$('undo').disabled=!n;$('reset').disabled=!n;}
function move(x,y){position={x:Math.max(0,Math.min(100,x)),y:Math.max(0,Math.min(100,y))};cursor.style.left=position.x+'%';cursor.style.top=position.y+'%';}
function place(){const dot=document.createElement('span'),size=Number($('dot-size').value);dot.className='placed-dot';dot.setAttribute('aria-hidden','true');Object.assign(dot.style,{left:position.x+'%',top:position.y+'%',width:size+'px',height:size+'px',background:selected});room.append(dot);dots.push(dot);update();}
room.addEventListener('click',e=>{const r=room.getBoundingClientRect();move((e.clientX-r.left)/r.width*100,(e.clientY-r.top)/r.height*100);place();});room.addEventListener('keydown',e=>{const steps={ArrowLeft:[-3,0],ArrowRight:[3,0],ArrowUp:[0,-3],ArrowDown:[0,3]};if(steps[e.key]){e.preventDefault();move(position.x+steps[e.key][0],position.y+steps[e.key][1]);}else if(e.key===' '||e.key==='Enter'){e.preventDefault();place();}});$('undo').addEventListener('click',()=>{dots.pop()?.remove();update();});$('reset').addEventListener('click',()=>{dots.forEach(dot=>dot.remove());dots.length=0;update();});move(50,50);update();
