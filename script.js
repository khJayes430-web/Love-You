(() => {
"use strict";
// Browser recreation of the supplied Python: 380 words fly into a heart.
// A gentle 3D turn is added; the original Python itself does not rotate it.
const N=380, FLIGHT=3, INTRO=.5, THICKNESS=.35, TAU=2*Math.PI;
const PHRASES=["I love you","Te amo","Je t'aime","Ich liebe dich","Ti amo","Eu te amo","我爱你","愛してる","사랑해요","Я тебя люблю","Σ' αγαπώ","Seni seviyorum","Anh yêu em","Jag älskar dig","Ik hou van jou","Kocham cię","Szeretlek","Rakastan sinua","Nakupenda","Is brea liom thu","Te iubesc","Eg elska þig","Mahal kita","मैं तुमसे प्यार करता हूँ","אני אוהב אותך","أحبك","Aku cinta kamu","Jeg elsker deg","Miluji tě","Te quiero","আমি তোমাকে ভালোবাসি"];
const canvas=document.getElementById("heart"),ctx=canvas.getContext("2d"),toggle=document.getElementById("toggle");
let W=0,H=0,D=1,words=[],stars=[],elapsed=0,last=0,paused=false,seed=7;
function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function ease(x){x=clamp(x,0,1);return 1-Math.pow(1-x,3)}
function outline(n=260){let a=[];for(let i=0;i<n;i++){let t=TAU*i/n;a.push({x:16*Math.sin(t)**3,y:13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t)})}let mx=Math.max(...a.map(p=>Math.abs(p.x))),lo=Math.min(...a.map(p=>p.y)),hi=Math.max(...a.map(p=>p.y));return a.map(p=>({x:p.x/mx,y:(p.y-(hi+lo)/2)/mx}))}
const edge=outline();
function inside(x,y){let yes=false;for(let i=0,j=edge.length-1;i<edge.length;j=i++){let a=edge[i],b=edge[j];if(((a.y>y)!=(b.y>y))&&(x<(b.x-a.x)*(y-a.y)/(b.y-a.y)+a.x))yes=!yes}return yes}
function edgeDist(x,y){let best=Infinity;for(let i=0;i<edge.length;i++){let a=edge[i],b=edge[(i+1)%edge.length],dx=b.x-a.x,dy=b.y-a.y,l=dx*dx+dy*dy||1,u=clamp(((x-a.x)*dx+(y-a.y)*dy)/l,0,1);best=Math.min(best,Math.hypot(x-a.x-u*dx,y-a.y-u*dy))}return best}
function build(){words=[];while(words.length<N){let x=rand()*2.2-1.1,y=rand()*2.2-1.1;if(!inside(x,y))continue;let ang=rand()*TAU,r=1.6+rand()*1.6;words.push({x,y,z:THICKNESS*Math.sqrt(clamp(edgeDist(x,y)/.55,0,1)),start:rand()*1.6,sx:Math.cos(ang)*r,sy:Math.sin(ang)*r,rot:(rand()-.5)*.2,size:.8+rand()*.35,phrase:PHRASES[words.length%PHRASES.length],hue:rand()})}stars=Array.from({length:48},()=>({x:rand()*2.5-1.25,y:rand()*2.5-1.25,phase:rand()*TAU,big:rand()>.76,rate:1+Math.floor(rand()*3)}))}
function resize(){let r=canvas.getBoundingClientRect();W=r.width;H=r.height;D=Math.min(devicePixelRatio||1,1.5);canvas.width=W*D;canvas.height=H*D;ctx.setTransform(D,0,0,D,0,0)}
function project(x,y,z,yaw,pitch,s){let cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),rx=x*cy-z*sy,rz=x*sy+z*cy,ry=y*cp-rz*sp,d=y*sp+rz*cp,p=3.6/(3.6-d*.42);return{x:W/2+rx*s*p,y:H*.49-ry*s*p,depth:d,p}}
function drawStars(t,s){for(let q of stars){let b=(.5+.5*Math.sin(TAU*(t*.18*q.rate)+q.phase))**5;if(b<.08)continue;let x=W/2+q.x*s*1.02,y=H*.49-q.y*s*.85;ctx.globalAlpha=b*.65;ctx.fillStyle="#ffe8f2";if(q.big){ctx.fillRect(x-1,y-5,2,10);ctx.fillRect(x-5,y-1,10,2)}else{ctx.beginPath();ctx.arc(x,y,1.1,0,TAU);ctx.fill()}}ctx.globalAlpha=1}
function render(t){ctx.clearRect(0,0,W,H);let s=Math.min(W*.43,H*.4),mt=Math.max(0,t-INTRO),yaw=t*.34,pitch=-.08+Math.sin(t*.23)*.045;
let halo=ctx.createRadialGradient(W/2,H*.49,s*.08,W/2,H*.49,s*1.2);halo.addColorStop(0,"rgba(239,57,130,.13)");halo.addColorStop(1,"rgba(239,57,130,0)");ctx.fillStyle=halo;ctx.fillRect(0,0,W,H);
let list=[];for(let q of words){let a=ease((mt-q.start)/FLIGHT);if(a<=0)continue;let p=project(q.sx+(q.x-q.sx)*a,q.sy+(q.y-q.sy)*a,q.z*a,yaw,pitch,s);list.push({q,p,a})}list.sort((a,b)=>a.p.depth-b.p.depth);
for(let v of list){let q=v.q,p=v.p,a=v.a,face=clamp((p.depth+1)/1.8,.12,1);ctx.save();ctx.translate(p.x,p.y);ctx.rotate(q.rot);ctx.globalAlpha=(.25+.72*face)*clamp(a/.22,0,1);ctx.font=`${clamp(10.5*q.size*p.p,6.5,13)}px Georgia,"Times New Roman",serif`;ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle=q.hue>.5?"#ffe0ed":"#f5b9d2";ctx.shadowColor="#ff91bd";ctx.shadowBlur=2.5;ctx.fillText(q.phrase,0,0);ctx.restore()}drawStars(t,s);ctx.globalAlpha=1}
function frame(now){if(!last)last=now;let dt=Math.min(.04,(now-last)/1000);last=now;if(!paused)elapsed+=dt;render(elapsed);requestAnimationFrame(frame)}
toggle.addEventListener("click",()=>{paused=!paused;toggle.textContent=paused?"Resume the heart":"Pause the heart"});
addEventListener("resize",resize,{passive:true});resize();build();requestAnimationFrame(frame);
})();