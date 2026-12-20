'use strict';
const $=selector=>document.querySelector(selector);
const all=selector=>[...document.querySelectorAll(selector)];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const pages=all('section');
const features=[
 'Sovereign<br>on-premises AI','No custom<br>agent harness','Reversible<br>stream masking',
 'Policy-guided<br>agent steering','MCP &amp; supply<br>chain checks','Security &amp;<br>productivity ROI'
];
// T2619 Analysis and Requirements Report, section 4.3, tables 10–15.
const streams=[
 ['Scope and analysis','Report','2026-10-05','2026-12-18'],
 ['Gateway and routing','Rust proxy','2026-11-03','2027-01-29'],
 ['Access and Control Center','Team roles','2026-11-09','2027-02-26'],
 ['Agent authorization','MCP lab','2026-12-12','2027-03-26'],
 ['Analytics and adoption','Jira metrics','2026-12-06','2027-04-23'],
 ['Integration and delivery','Planned','2027-02-01','2027-05-21']
];
for(const page of pages){
 if(page.dataset.name)page.insertAdjacentHTML('afterbegin','<div class="kicker"><img src="assets/dost-mark-dark.svg" alt="DOST">'+page.dataset.name+'</div>');
}
// Equal month columns, with day positions proportional to month length.
function position(date){
 const [y,m,d]=date.split('-').map(Number);
 return ((y-2026)*12+m-10+(d-1)/new Date(Date.UTC(y,m,0)).getUTCDate())*12.5;
}
const review=position('2026-12-21');
$('#rows').style.setProperty('--review',review+'%');
$('#rows').innerHTML=streams.map(([name,evidence,start,end],i)=>{
 const x=position(start),len=position(end)-x;
 const past=Math.min(100,Math.max(0,(review-x)/len*100));
 const target=new Date(end).toLocaleString('en-GB',{timeZone:'UTC',day:'numeric',month:'short'});
 return '<div class="track" style="--row:'+i+'"><b><small>WP'+(i+1)+'</small>'+name+'</b><span>'+evidence+'</span><div class="period"><i style="left:'+x+'%;width:'+len+'%;--past:'+past+'%"></i></div><time>'+target+'</time></div>';
}).join('');
let slide=0,beat=0,segment=0,entered=performance.now(),changed=entered,wheelTime=entered;
const builds=[0,2,2,2,0,0,0];
function choose(n){
 segment=n;wheelTime=performance.now();
 all('#wheel button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)));
}
features.forEach((name,i)=>{
 const a=(i-1.5)*Math.PI/3,b=document.createElement('button');
 b.innerHTML=name;b.style.left=Math.cos(a)*443+'px';b.style.top=Math.sin(a)*356+'px';
 b.onfocus=b.onpointerenter=b.onclick=()=>choose(i);
 $('#wheel').append(b)
});
choose(0);
setInterval(()=>{if(!slide&&!reduced.matches&&performance.now()-wheelTime>3700&&!$('#wheel:hover'))choose((segment+1)%6)},250);
function show(i,n=0){
 if(i<0||i>=pages.length||i===slide&&beat===n&&pages[i].dataset.beat!==undefined)return;
 changed=performance.now();
 const reversing=i<slide||i===slide&&n<beat;
 if(i!==slide)entered=changed;
 slide=i;beat=n;
 pages.forEach((page,k)=>{
  page.inert=i!==k;
  page.classList.toggle('active',i===k);
  page.classList.toggle('reverse',i===k&&reversing);
  if(i===k)page.dataset.beat=n;
  else delete page.dataset.beat;
 });
 all('#examples article').forEach((a,j)=>a.hidden=j!==beat);
}
function next(){if(beat<builds[slide])show(slide,beat+1);else show(slide+1)}
function prev(){if(beat)show(slide,beat-1);else if(slide)show(slide-1,builds[slide-1])}
function fit(){$('#stage').style.transform='translate(-50%,-50%) scale('+Math.min(innerWidth/1920,innerHeight/1080)+')'}
fit();show(0);addEventListener('resize',fit);
async function fullscreen(){
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{ /* Browser policy may require native fullscreen. */ }
}
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;
 const k=e.key.toLowerCase();
 const action={arrowright:next,arrowdown:next,pagedown:next,' ':next,arrowleft:prev,arrowup:prev,pageup:prev,home:()=>show(0),end:()=>show(6),f:fullscreen}[k];
 if(action){e.preventDefault();action()}else if(/^[1-7]$/.test(k))show(Number(k)-1)
});
$('#stage').onclick=e=>{
 if(e.target.closest('button'))return;
 if(!slide){
  const r=$('#stage').getBoundingClientRect(),x=(e.clientX-r.left)*1920/r.width-1360,y=(e.clientY-r.top)*1080/r.height-540;
  if(Math.hypot(x,y)<300){choose((Math.round(Math.atan2(x,-y)*3/Math.PI)+6)%6);return}
 }
 next()
};
let touchX;
addEventListener('touchstart',e=>touchX=e.touches[0].clientX,{passive:true});
addEventListener('touchend',e=>{let dx=e.changedTouches[0].clientX-touchX;if(Math.abs(dx)>60){e.preventDefault();dx<0?next():prev()}},{passive:false});
