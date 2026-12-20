'use strict';
/* A single perspective camera follows the same six-sided mesh through the talk.
   Coordinates are in 1080p design units. Front and back faces share a vertex ring. */
(()=>{
let c=$('#scene').getContext('2d',{alpha:false}),tau=2*Math.PI,{sin,cos,abs,pow}=Math;
const mark=document.createElement("canvas");mark.width=mark.height=384;const source=new Image();source.onload=()=>mark.getContext("2d").drawImage(source,0,0,384,384);source.src='assets/dost-mark-dark.svg';
const ink='#05070c',ice='#8ab0ff',blue='#5b8cff',red='#ff5479';
const mint='#50e3bb',amber='#ffc067';
const key=[
 [1360,540,206,.29,-.34,0,1],
 [1107,632,104,.3,-.36,.05,1],
 [960,620,155,.43,-.57,.08,1],
 [1300,720,70,.8,-.4,0,0],
 [1610,204,70,.8,-.3,0,0],
 [960,372,145,.28,-.4,0,1],
 [1440,512,292,.21,-.53,-.12,1]
];
let current=key[0].slice(),from=current,mode=0,since=0,last=0,px=0,py=0,mx=0,my=0;
addEventListener('pointermove',e=>{px=e.clientX/innerWidth-.5;py=e.clientY/innerHeight-.5});
function path(pts,stroke,width=1,fill,loop=false){
 c.beginPath();for(let i=0;i<pts.length;i++){let p=pts[i];if(!i)c.moveTo(...p);else c.lineTo(...p)}
 if(loop)c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
}
function dot(x,y,r,color){c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=color;c.fill()}
function glow(x,y,r,color){
 let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
}
function spark(x,y,col,r=4){glow(x,y,r*5,col+'90');dot(x,y,r,col);dot(x,y,r*.55,'#fff')}
function arc(x,y,r,start,end,col,w){c.beginPath();c.arc(x,y,r,start,end);c.lineWidth=w;c.strokeStyle=col;c.stroke()}
function gradient(a,b,stops){let g=c.createLinearGradient(...a,...b);stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g}
const backdrop=document.createElement('canvas');backdrop.width=1920;backdrop.height=1080;
const bg=backdrop.getContext('2d');bg.fillStyle=ink;bg.fillRect(0,0,1920,1080);
let sky=bg.createLinearGradient(0,0,1920,1080);sky.addColorStop(0,'#0a112000');sky.addColorStop(1,'#0d172c96');bg.fillStyle=sky;bg.fillRect(0,0,1920,1080);
for(let x=0;x<1920;x+=48)for(let y=0;y<1080;y+=48){bg.fillStyle='#87b1ff22';bg.fillRect(x,y,1.4,1.4)}
const background=document.createElement('canvas');
background.width=1920;background.height=1080;
const smooth=v=>v*v*(3-2*v);
let lighting=-1,litAt=0,lights=[],outgoing=[],cached=false;
function lightStage(now,x,y){
 // Both chart slides share a light. Keep it steady between them.
 const target=mode===4?3:mode;
 if(lighting!==target){
  // Start from the visible lights even if a second keypress interrupts the move.
  outgoing=lights;
  litAt=lighting<0?now-1450:now;
  lighting=target;cached=false;
 }
 if(cached){c.drawImage(background,0,0);return}
 const elapsed=reduced.matches?1450:now-litAt;
 const fade=1-smooth(clamp(elapsed/820)),spread=smooth(clamp(elapsed/1450));
 const intensity=smooth(clamp(elapsed/920)),r=key[mode][2];
 lights=outgoing.map(([a,b,size,color,alpha])=>[a,b,size,color,alpha*fade])
                .filter(light=>light[4]>.001);
 function radiate(a,b,size,color){
  lights.push([a,b,size*(.18+.82*spread),color,intensity])
 }
 if(target===1)radiate(650,632,390,'#235ad08f');
 else if(target===2)radiate(960,680,469,'#1649b990');
 else if(target===3)radiate(1520,280,760,'#17388552');
 else{
  radiate(x,y,r*3.2,'#1149ae9c');radiate(x,y,r*1.52,'#3674fabe')
 }
 // Cache the very same gradient at full radius, after the camera settles.
 cached=spread===1;
 const ctx=c;
 if(cached)c=background.getContext('2d',{alpha:false});
 c.drawImage(backdrop,0,0);
 for(const [a,b,size,color,alpha] of lights){c.globalAlpha=alpha;glow(a,b,size,color)}
 c.globalAlpha=1;
 if(cached){c=ctx;c.drawImage(background,0,0);outgoing=[]}
}
function wheel(t){
 for(let j=0;j<6;j++){
  let ang=j*tau/6-tau/4,a=ang-.493,b=ang+.493,lit=j===segment;
  arc(1360,540,262,a,b,lit?'#8ab0ff':'#395386',lit?6:2);
  arc(1360,540,252,a,b,lit?'#537dc9':'#1d335a',1);
  if(lit){let x=1360+262*cos(ang),y=540+262*sin(ang);spark(x,y,ice,6)}
 }
 for(let i=0;i<120;i++){let a=i*tau/120,r=i%5===0?279:272;path([[1360+266*cos(a),540+266*sin(a)],[1360+r*cos(a),540+r*sin(a)]],'#6798e590',1.3)}
 for(let i=0;i<3;i++){let a=t*.23+i*tau/3;spark(1360+252*cos(a),540+252*sin(a),ice,2.4)}
}
function core(t,alpha){
 let [x,y,r,ax,ay,az,op]=current;
 ax+=.078*sin(t*.66)+my*.21;ay+=.17*sin(t*.49)+mx*.28;az+=.098*sin(t*.39);
 const sa=sin(ax),ca=cos(ax),sb=sin(ay),cb=cos(ay),sc=sin(az),cc=cos(az);
 function project(u,v,w){
  let a=u*cc-v*sc,b=u*sc+v*cc,h=b*ca-w*sa,z=b*sa+w*ca,d=1550/(1550+r*(a*sb-z*cb));
  return [x+r*(a*cb+z*sb)*d,y+r*h*d]
 }
 function hex(radius,z,turn=0){return Array.from({length:6},(_,i)=>{let a=tau*i/6-tau/4+turn;return project(cos(a)*radius,sin(a)*radius,z)})}
 c.save();c.globalAlpha=op;
 let depth=slide===5?.80:.56;
 depth=.56+(depth-.56)*alpha;
 let layers=7;
 for(let j=0;j<layers;j++){
  let w=depth*(j/(layers-1)-.5)+.016*sin(t+j*.8),angle=sin(t*.32+j*.12)*.07,
      radius=1-.018*abs(j-3),a=hex(radius,w,angle),b=hex(radius,w-.049,angle);
  path(b,'#4a7acb',1,j===0?'#0a255b':null,true);
  for(let m=0;m<6;m++){
   const k=(m+1)%6;
   if((a[k][0]-a[m][0])*(b[m][1]-a[m][1])-(a[k][1]-a[m][1])*(b[m][0]-a[m][0])>=0)continue;
   let g=gradient(a[m],a[k],['#87bbff','#244d9a','#102350','#3979ed','#a3dcff']);
   path([a[m],a[k],b[k],b[m]],'#89bbff70',.8,g,true)
  }
  const lid=j===layers-1;
  let g=gradient([x-r*.9,y-r*.6],[x+r,y+r*.65],lid?['#739cff','#143b87','#0c2353','#0a1833','#376cc9']:['#3269c0','#123372','#272d97']);
  path(a,lid?'#cde6ff':'#76a9ff',lid?2.3:1.4,lid?g:'#173776',true);
  path(hex(radius-.038,w,angle),'#80b5ff99',1,null,true);
  if(j===2||j===4||lid){for(let k=0;k<6;k++)spark(...a[k],ice,Math.max(1.35,r*.012))}
  if(!lid)continue;
  c.save();const mesh=new Path2D(),highlights=new Path2D();
  for(let q=-9;q<=9;q++)for(let l=-9;l<=9;l++){
   let u=(q+.5*(l%2))*.114,v=l*.098;
   if(u*u+v*v>1.04||u*u+v*v<.155)continue;
   const hx=u*cos(angle)+v*sin(angle),hy=-u*sin(angle)+v*cos(angle);
   if(Math.max(abs(hx),abs(hx)*.5+abs(hy)*.866)>.866*radius-.041)continue;
   const pts=[];for(let m=0;m<6;m++){let h=m*tau/6-tau/4;pts.push(project(u+.062*cos(h),v+.062*sin(h),w+.001))}
   let shine=sin(4*u+v*2-t*.85);
   mesh.moveTo(...pts[0]);for(let m=1;m<6;m++)mesh.lineTo(...pts[m]);mesh.closePath();
   if(shine>.88){highlights.moveTo(...pts[0]);for(let m=1;m<6;m++)highlights.lineTo(...pts[m]);highlights.closePath()}
  }
  c.fillStyle='#70aaff19';c.fill(highlights);
  c.lineWidth=.8;c.strokeStyle='#92caff38';c.stroke(mesh);
  for(let k=0;k<6;k++){
   const q=k*tau/6+angle-tau/4;
   path([.51,.85].map(rad=>project(rad*cos(q),rad*sin(q),w+.01)),'#84baffad',1.25);
   spark(...project(.85*cos(q),.85*sin(q),w+.01),ice,r*.009)
  }
  path(hex(.53,w+.02,angle),'#75a9ff',1.5,'#071735ee',true);
  path(hex(.49,w+.02,angle),'#284574',1,null,true);
  if(source.naturalWidth){
   const o=project(0,0,w+.03),u=project(.38,0,w+.03),v=project(0,.38,w+.03);
   c.save();c.transform((u[0]-o[0])/100,(u[1]-o[1])/100,(v[0]-o[0])/100,(v[1]-o[1])/100,...o);
   c.drawImage(mark,-100,-100,200,200);c.restore()
  }
  const k=x+r*(3*sin(t*.5));if(abs(k-x)<r*1.7){path(a,null,0,gradient([k-r*.4,y],[k+r*.4,y+r*.4],['transparent','#aedcff2c','transparent']),true)}c.restore()
 }
 c.restore()
}
// Ease a travelling pulse along a 3D bundle of parallel strands.
const clamp=v=>Math.max(0,Math.min(v,1));
function bundle(t,points,tone,amount,width=15,lanes=14,rate=.41){
 if(amount<=0)return;
 const [a,b,d,e]=points;
 function at(u,i){
  const v=1-u,theta=i*2.4+u*5+t*.5,
   w=width*(.25+.75*sin(Math.PI*u))*(1-.5*(i%3)/3),
   z=cos(theta)*w;
  return [a[0]*v**3+3*b[0]*u*v*v+3*d[0]*u*u*v+e[0]*u**3+z*.3,
          a[1]*v**3+3*b[1]*u*v*v+3*d[1]*u*u*v+e[1]*u**3+w*sin(theta)]
 }
 for(let i=0;i<lanes;i++){
  const pts=[],steps=Math.ceil(56*amount);
  for(let j=0;j<=steps;j++)pts.push(at(j/steps*amount,i));
  path(pts,tone+(i%5?'42':'87'),i%5?1:1.8);
  if(!(i%4)){
   let p=(t*rate+i*.18)%1;
   if(p<amount){path([at(Math.max(0,p-.048),i),at(p,i)],tone+'b0',2);spark(...at(p,i),tone,3.2)}
  }
 }
 if(amount<1)spark(...at(amount,1),tone,6)
}
function ellipse(x,y,rx,ry,angle,tone,weight=1){
 c.beginPath();c.ellipse(x,y,rx,ry,angle,0,tau);c.lineWidth=weight;c.strokeStyle=tone;c.stroke()
}
function orbit(t,x,y,r){
 for(let j=0;j<4;j++){
  const a=j*.43+t*.047-.7;
  ellipse(x,y,r*(1.18+.05*j),r*.95,a,'#77afff23');
  const h=t*.21+j*1.9;
  spark(x+r*((1.18+.05*j)*cos(h)*cos(a)-.95*sin(h)*sin(a)),y+r*((1.18+.05*j)*cos(h)*sin(a)+.95*sin(h)*cos(a)),ice,2.6)
 }
}
// Fibonacci distribution on the agent sphere, with a slow yaw and light falloff.
function agent(t){
 const x=650,y=632,far=new Path2D(),near=new Path2D();
 for(let i=0;i<720;i++){
  let v=1-2*i/720,a=i*2.399963+t*.42,h=Math.sqrt(1-v*v),u=h*cos(a),z=h*sin(a),
   f=122*(1+.039*sin(4*a+v*6+t))*(1+z*.07);
  const layer=z<0?far:near,r=1.5+z*.75;
  layer.moveTo(x+u*f+r,y+v*f);layer.arc(x+u*f,y+v*f,r,0,tau)
 }
 c.fillStyle='#669bff63';c.fill(far);
 c.fillStyle='#c3e0ff';c.fill(near);
 for(let j=0;j<5;j++)ellipse(x,y,134,52+8*j,t*.15+.62*j,'#95caff6c');
 glow(x,y,88,'#3478ffd9');spark(x,y,ice,13)
}
function risk(t,age,step){
 const turn=beat===2?clamp((step-1.25)/.55):0;
 bundle(t,[[283,632],[371,632],[419,632],[535,632]],ice,clamp((age-.52)*2.4),18);
 agent(t);
 const route=[[765,632],[879,632],[967,632],[1107,632]];
 bundle(t,route,red,clamp((age-.9)*2.4)*(1-turn),14);
 if(age>1.2&&turn<1){
  const hit=smooth(clamp((age-1.2)/.38));
  c.save();c.globalAlpha*=(1-turn)*hit;
  glow(1107,632,35+88*hit,'#ff446a71');
  for(let i=0;i<3;i++)arc(1107,632,47+i*10,0,tau,'#ff5b8060',1);
  c.translate(1107,632);c.scale(1.68,1.68);circleCross(0,0,red);c.restore()
 }
 // Rewind the entire bypass before the blocked node becomes the steering point.
 const retry=beat===1?clamp(step/1.16):beat===2?1-clamp(step/1.18):0;
 if(retry>0){
  c.save();c.globalAlpha*=beat===2?retry:1;
  glow(1574,440,253*smooth(retry),'#a01b433e');
  bundle(t,[[709,531],[859,332],[1272,439],[1510,440]],red,retry,19,19,.28);
  c.restore()
 }
 if(turn>0){
  c.save();c.globalAlpha*=turn;
  glow(1107,632,123+89*smooth(turn),'#e792264d');
  bundle(t,route,amber,1,18);
  bundle(t,[[1169,632],[1285,632],[1400,632],[1510,632]],mint,clamp((step-2.03)/.96),18);
  c.restore()
 }
}
function circleCross(x,y,tone){
 dot(x,y,19,'#230f1d');arc(x,y,20,0,tau,tone,2.2);
 path([[x-7,y-7],[x+7,y+7]],tone,3);path([[x+7,y-7],[x-7,y+7]],tone,3)
}
// A white prompt becomes a masked token at the Wall, then returns as local text.
function wall(t){
 const tone=[ice,red,mint][beat],y=620;
 for(const side of [-1,1]){
  if(beat===1&&side===1)continue;
  const base=960+side*393;
  for(let i=0;i<4;i++)ellipse(base+side*i*6,y,15,48+i*6,0,i?'#90b5fb4b':'#97c6ffb8',1.6);
  for(let i=0;i<21;i++){
   const pts=[];
   for(let j=0;j<=41;j++){
    const f=j/41,a=i*2.4+f*4+t*.63;
    pts.push([base-side*f*321,y+sin(a)*(26+10*sin(f*Math.PI))+cos(i*.32+t)*6])
   }
   path(pts,(side===1?tone:ice)+(i%4?'37':'72'),i%4?1:1.6)
  }
 }
}
function packet(step){
 const blocked=beat===1,masked=beat===0;
 const duration=blocked?3.85:5.3;
 const time=reduced.matches?(blocked?1.6:2.1):Math.max(0,step-.24)%duration;
 const travel=blocked?clamp(time/1.12):1-abs(2*clamp(time/4.88)-1);
 const x=567+travel*(blocked?263:786),y=620;
 const token=blocked&&travel>=1?red:x>960?(masked?'#6fa4ff':mint):'#f3f6fb';
 const direction=time<2.44?1:-1;
 const halo=clamp(time*4)*clamp((duration-time)*3);
 c.save();c.globalAlpha*=reduced.matches?1:halo;
 if(blocked&&travel>=1){
  glow(x,y,108,red+'7d');circleCross(x,y,red);
  const pulse=((time-1.12)%1.15)/1.15;
  c.globalAlpha*=1-pulse;
  arc(x,y,22+55*pulse,0,tau,red,2)
 }else{
  const tail=x-direction*Math.min(89,Math.max(0,direction>0?x-567:1353-x));
  if(tail!==x)path([[tail,y],[x,y]],gradient([tail,y],[x,y],[token+'00',token]),5);
  glow(x,y,62,token+'c0');arc(x,y,17,0,tau,token,1.4);
  dot(x,y,12,token);dot(x-3,y-4,4,'#fff')
 }
 c.restore()
}
function ribbon(t,y,x0,x1,height,count,tilt){
 for(let i=0;i<count;i++){
  const k=i/count,pts=[];
  const point=u=>{
   let a=6.4*u+t*.31+1.8*k,z=cos(a)*height;
   return [x0+u*(x1-x0),y+(sin(a)*.79+sin(4*u-t*.24)*.2+(k-.5)*.65)*height*(1+.3*cos(a))*(slide===4||slide===3?clamp(u*5):1)+tilt*(u-.5)+z*.05]
  };
  for(let n=0;n<=90;n++)pts.push(point(n/90));
  path(pts,i%7?'#619aff3d':'#92c5ff85',i%7?.9:1.4);
  if(i%4===0)spark(...point((t*.052+i*.341)%1),ice,2.35)
 }
}
function dust(t,x,y,r){
 for(let i=0;i<355;i++){
  let a=i*2.4+t*(.012+(i%6)*.004),z=sin(5*i+t*.1),
      d=r*(.87+(i*7.77%1)*1.17+z*.11);
  dot(x+cos(a)*d,y+sin(a)*d,.88+z*.49,i%6?'#7dabec57':'#dcedffd9')
 }
}
function draw(now){
 requestAnimationFrame(draw);
 if(mode!==slide){from=current.slice();mode=slide;since=now}
 if(reduced.matches&&now-last<100&&since!==now)return;
 last=now;
 const t=reduced.matches?1:now*.001,u=reduced.matches||!since?1:clamp((now-since)/1080),s=smooth(u),
  age=reduced.matches?9:(now-entered)/1000,step=reduced.matches?9:(now-changed)/1000;
 mx+=((reduced.matches?0:px)-mx)*.04;my+=((reduced.matches?0:py)-my)*.04;
 current=from.map((v,i)=>v+(key[mode][i]-v)*s);
 const phase=mode===1&&pages[1].classList.contains('reverse')?9:step;
 if(mode===1)current[6]=beat===2?clamp((phase-1.36)*2.2):0;
 current[2]*=1+.2*sin(u*Math.PI);current[5]+=sin(u*Math.PI)*.58;
 let [x,y,r]=current;lightStage(now,x,y);
 c.save();c.globalAlpha=s;
 if(slide===0){dust(t,1360,540,300);orbit(t,1360,540,270);wheel(t)}
 if(slide===1)risk(t,age,phase);
 if(slide===2)wall(t);
 if(slide===3)ribbon(t,268,1050,2080,59,28,-80);
 if(slide===4)ribbon(t,140,1270,2160,61,25,-80);
 if(slide===5){
  dust(t,x,y,256);orbit(t,x,y,178);
  ribbon(t,892,-10,1930,96,45,12);
  ribbon(t+8,897,-10,1930,94,32,-78)
 }
 if(slide===6){
  dust(t,x,y,352);orbit(t,x,y,341);
  for(let i=0;i<10;i++)ellipse(x,y+368+i*3,r*(.8+.056*i),r*.16+i*1.15,0,i===2?'#85b5ffb0':'#6297ff38',1.5)
 }
 c.restore();if(current[6]>.005)core(t,s);
 if(slide===2)packet(step)
}
requestAnimationFrame(draw)
})();
