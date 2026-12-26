const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const calm=matchMedia("(prefers-reduced-motion: reduce)").matches,secs=all("section");
let cur=0,sel=0,mx=0,my=0;
const go=i=>secs[Math.max(0,Math.min(5,i))].scrollIntoView({behavior:calm?"auto":"smooth"});

/* cards, navigation */
CAST.forEach((c,i)=>{
 const b=document.createElement("button");b.className="card";
 b.innerHTML=portrait(c)+`<span>0${i+1}<br>${c[0]}</span>`;b.onclick=()=>open(i);
 $(i<3?"#boys":"#girls").append(b);
 const o=document.createElement("button");o.textContent=i+1;o.ariaLabel=c[0];o.style.animationDelay=-i*.4+"s";o.onclick=()=>open(i);$("#seven").append(o);
 $("#stars").append(document.createElement("i"));
 b.onpointermove=e=>{const r=b.getBoundingClientRect();if(window.gsap&&!calm)gsap.to(b,{rotationY:(e.clientX-r.left-r.width/2)/6,rotationX:-(e.clientY-r.top-r.height/2)/10,transformPerspective:700,duration:.3})};
 b.onpointerleave=()=>window.gsap&&gsap.to(b,{rotationX:0,rotationY:0});
});
secs.forEach((s,i)=>{const b=document.createElement("button");b.textContent=s.dataset.n;b.onclick=()=>go(i);$("#nav").append(b)});
all("[data-go]").forEach(b=>b.onclick=()=>go(+b.dataset.go));
$("#prev").onclick=()=>go(cur-1);$("#next").onclick=()=>go(cur+1);

/* profile popup with pinch and wheel zoom */
const pop=$("#pop"),zoom=$("#zoom");let scale=1,pts=new Map(),dist=0;
const setZoom=v=>{scale=Math.max(1,Math.min(3,v));zoom.firstElementChild.style.transform=`scale(${scale})`};
function open(i){sel=(i+7)%7;const c=CAST[sel];zoom.innerHTML=portrait(c);scale=1;$("#name").textContent=c[0];$("#num").textContent=`Member ${sel+1} of 7`;
 if(!pop.open)pop.showModal();if(window.gsap&&!calm)gsap.fromTo(pop,{opacity:0,scale:.85},{opacity:1,scale:1,duration:.45,ease:"back.out"})}
$("#close").onclick=()=>pop.close();$("#pp").onclick=()=>open(sel-1);$("#pn").onclick=()=>open(sel+1);
zoom.onwheel=e=>{e.preventDefault();setZoom(scale-e.deltaY/400)};
zoom.onpointerdown=e=>pts.set(e.pointerId,e);
zoom.onpointermove=e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,e);if(pts.size==2){const[a,b]=[...pts.values()],d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);if(dist)setZoom(scale*d/dist);dist=d}};
addEventListener("pointerup",e=>{pts.delete(e.pointerId);dist=0});addEventListener("pointercancel",e=>{pts.delete(e.pointerId);dist=0});

/* draggable memories */
all("figure").forEach(f=>{let s,x=0,y=0;f.onpointerdown=e=>{s=[e.clientX-x,e.clientY-y];f.setPointerCapture(e.pointerId)};
 f.onpointermove=e=>{if(s){x=e.clientX-s[0];y=e.clientY-s[1];f.style.translate=`${x}px ${y}px`}};f.onpointerup=f.onpointercancel=()=>s=null});

/* keys and swipe */
addEventListener("keydown",e=>{if(pop.open){if(e.key=="ArrowRight")open(sel+1);if(e.key=="ArrowLeft")open(sel-1);return}if(e.key=="ArrowRight")go(cur+1);if(e.key=="ArrowLeft")go(cur-1)});
let tx,ty,orb;addEventListener("touchstart",e=>{orb=!!held;tx=e.touches[0].clientX;ty=e.touches[0].clientY},{passive:true});
addEventListener("touchend",e=>{const dx=e.changedTouches[0].clientX-tx,dy=e.changedTouches[0].clientY-ty;if(!pop.open&&!orb&&!e.target.closest("figure")&&Math.abs(dx)>70&&Math.abs(dx)>2*Math.abs(dy))go(cur-Math.sign(dx))},{passive:true});

/* synthesized sound, off until requested */

/* background music controls */
const music = $("#music");
const musicPlay = $("#musicPlay");
const musicMute = $("#musicMute");
const musicVolume = $("#musicVolume");

music.volume = 0.5;

musicPlay.onclick = async () => {
  if (music.paused) {
    try {
      await music.play();
      musicPlay.textContent = "Pause Music";
    } catch (error) {
      musicPlay.textContent = "Play Music";
      console.error("Music playback failed:", error);
    }
  } else {
    music.pause();
    musicPlay.textContent = "Play Music";
  }
};

musicMute.onclick = () => {
  music.muted = !music.muted;
  musicMute.textContent = music.muted ? "Sound Off" : "Sound On";
};

musicVolume.oninput = () => {
  music.volume = Number(musicVolume.value);
};

music.onplay = () => musicPlay.textContent = "Pause Music";
music.onpause = () => musicPlay.textContent = "Play Music";


function chapter(){const i=Math.round(scrollY/secs[0].offsetHeight);$("#bar").style.width=(scrollY/(document.body.scrollHeight-innerHeight)*100||0)+"%";
 all("#nav button").forEach((b,n)=>b.classList.toggle("on",n==i));
 if(i!=cur){cur=i;beep(220);if(window.gsap&&!calm){gsap.from(secs[i].children,{opacity:0,y:30,stagger:.08,clearProps:"all"});if(i==1){const n={v:0};gsap.to(n,{v:7,duration:1.2,onUpdate:()=>$("#count").textContent=Math.round(n.v)})}}}}
addEventListener("scroll",chapter,{passive:true});chapter();

/* 3D showroom: one continuous world, camera flies room to room */
let held=null;
try{
const R=new THREE.WebGLRenderer({canvas:$("#gl"),antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,1.5));
const S=new THREE.Scene();S.background=new THREE.Color(0x090909);S.fog=new THREE.Fog(0x090909,12,34);
const cam=new THREE.PerspectiveCamera(55,1,.1,80);
S.add(new THREE.HemisphereLight(0x8c6a55,0x090909,.7));
const lamp=new THREE.PointLight(0xff9d00,1.6,18);S.add(lamp);
const M=c=>new THREE.MeshStandardMaterial({color:c,roughness:.6});
const add=(g,m,x,y,z)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);S.add(o);return o};
const dark=M(0x26201e),GAP=18,tone=[0xff9d00,0x35d8f2,0xff5a1f,0xff4f91,0x8c52ff,0xff7a2f],orbs=[],suns=[];
tone.forEach((c,i)=>{const z=-i*GAP;
 suns.push(add(new THREE.CircleGeometry(3.2,48),new THREE.MeshBasicMaterial({color:c}),0,1.2,z-7));
 for(let k=-2;k<=2;k++)add(new THREE.BoxGeometry(.18,8,.2),dark,k*1.3,1,z-6.8);
 [-5.5,5.5].forEach(x=>{add(new THREE.BoxGeometry(1,7,1),dark,x,.5,z-3);add(new THREE.TorusGeometry(1.6,.25,8,32,Math.PI),dark,x,2,z-5)});
 for(let k=0;k<3;k++)add(new THREE.CylinderGeometry(4.6-k*.6,4.6-k*.6,.3,48),dark,0,-3+k*.3,z-4);
 for(let k=0;k<5;k++){const o=add(new THREE.SphereGeometry(.18+Math.random()*.22,20,20),new THREE.MeshBasicMaterial({color:k%2?c:0xffb020}),(Math.random()<.5?-1:1)*(2+Math.random()*3),Math.random()*4-2,z-Math.random()*5);o.home=o.position.clone();o.v=new THREE.Vector3();orbs.push(o)}
});
const ray=new THREE.Raycaster(),m=new THREE.Vector2();
const hit=(e,list)=>{m.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);ray.setFromCamera(m,cam);return ray.intersectObjects(list)[0]?.object};
const ui=e=>e.target.closest("button,figure,dialog");
let last,downSun;
addEventListener("pointerdown",e=>{if(ui(e))return;held=hit(e,orbs)||null;downSun=hit(e,suns);last=e;if(held)beep(880)});
addEventListener("touchmove",e=>held&&e.preventDefault(),{passive:false});
addEventListener("pointermove",e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5;if(held){const k=(cam.position.z-held.position.z)*1.04/innerHeight;held.v.set((e.clientX-last.clientX)*k,(last.clientY-e.clientY)*k,0);held.position.add(held.v);last=e}});
const drop=()=>held=null;addEventListener("pointercancel",drop);
addEventListener("pointerup",e=>{drop();if(downSun&&!ui(e)&&hit(e,[downSun])){downSun.material.color.setHex(tone[Math.random()*6|0]);beep(1200,.2)}downSun=null});
const size=()=>{R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?75:55;cam.updateProjectionMatrix()};addEventListener("resize",size);size();
let p=0;(function loop(t=0){requestAnimationFrame(loop);const want=scrollY/secs[0].offsetHeight;p+=(want-p)*(calm?1:.06);
 cam.position.set(Math.sin(p*Math.PI)*1.5+mx*1.2,.5-my*.8,6-p*GAP);cam.lookAt(0,0,-p*GAP-5);lamp.position.set(mx*8,2-my*5,cam.position.z-5);lamp.color.setHex(tone[Math.round(p)]||tone[0]);
 orbs.forEach((o,i)=>{if(o!==held){o.v.addScaledVector(o.home.clone().sub(o.position),.008).multiplyScalar(.95);o.position.add(o.v);if(!calm)o.position.y+=Math.sin(t/900+i)*.003}});R.render(S,cam)})();
}catch(e){$("#gl").style.background="radial-gradient(circle at 50% 40%,#FF5A1F55,#090909 60%)"}
