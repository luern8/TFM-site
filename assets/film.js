(function(){
const c=document.getElementById('ciel'),x=c.getContext('2d'),calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const scenes=[...document.querySelectorAll('.scene')],nav=document.querySelector('.points'),flash=document.getElementById('flash');
const TAU=Math.PI*2,N=3800,R=Math.random,H1=i=>(Math.sin(i*91.7)*4375.5%1+1)%1,H2=i=>(Math.sin(i*47.3)*9631.1%1+1)%1;
let W,H,cur=-1,age=0,last=0,secousse=0,logo=[],nom=[];
// ton logo : on relève ses pixels pour que les braises le dessinent
const img=new Image();img.onload=()=>{const k=document.createElement('canvas');k.width=img.width;k.height=img.height;const g=k.getContext('2d');g.drawImage(img,0,0);const d=g.getImageData(0,0,k.width,k.height).data;
 const A=(px,py)=>d[(py*k.width+px)*4+3]>90,bord=[],plein=[];
 for(let py=2;py<k.height-2;py+=2)for(let px=2;px<k.width-2;px+=2){if(!A(px,py))continue;const pt=[(px/k.width-.5)*2.5,(py/k.height-.5)*2.4];(A(px-2,py)&&A(px+2,py)&&A(px,py-2)&&A(px,py+2)?plein:bord).push(pt)}
 const prendre=(l,n)=>{for(let i=l.length-1;i>0;i--){const j=R()*(i+1)|0;[l[i],l[j]]=[l[j],l[i]]}return l.slice(0,n)};
 const e=prendre(bord,N*.6|0);logo=e.concat(prendre(plein,N-e.length));if(calm)frame(0)};
img.src=window.WICKED;
function globe(i,t){const y=1-2*(i+.5)/N,r=Math.sqrt(1-y*y),a=i*2.39996+t*.00025;return[Math.cos(a)*r,y,Math.sin(a)*r]}
// chaque forme renvoie [x, y, couleur, opacité]
const F={
 t:(i,t)=>{const r=.2+H1(i)*1.8,a=i*2.4+t*.00006/r;return[Math.cos(a)*r*1.3,Math.sin(a)*r*.6,i%6?0:1,.6]},
 terre:(i,t)=>{const[a,b,z]=globe(i,t),terre=Math.sin(a*5+1)+Math.sin(b*7)+Math.sin(z*4)>.3;return[a,b,terre?2:1,.3+(z+1)*.35]},
 conta:(i,t)=>{const[a,b,z]=globe(i,t),d=Math.hypot(a-.6,b+.5,z-.6),pris=d+H1(i)*.35<age*.00042;const g=pris?1+Math.sin(t/200+i)*.03:1;return[a*g,b*g,pris?0:1,pris?.95:.3+(z+1)*.3]},
 boom:(i,t)=>{const[a,b,z]=globe(i,0),m=Math.floor(H1(i%14+3)*14),e=Math.min(1,age/2600),v=1-Math.pow(1-e,3),g=1+v*(.35+H2(i%23)*1.5)+H1(i)*v*.3;return[a*g+Math.cos(m)*v*.2,b*g+Math.sin(m)*v*.2,i%3?0:1,.9-v*.35]},
 logo:(i,t)=>{const p=logo[i%(logo.length||1)]||[0,0],onde=Math.sin(t/450-p[1]*4);return[p[0]*.6+Math.sin(t/900+i)*.002,p[1]*.6-.37+Math.cos(t/800+i)*.002,onde>.75?3:0,i<N*.6?.95:.55]},
 multi:(i,t)=>{const m=i%14,[a,b,z]=globe(i*14%N,t*(m%2?1.6:-1.2)),an=m*TAU/14+t*.000025,loin=m%2?1:.72,r=(.17+H1(m+5)*.07),ex=Math.max(1,Math.min(1.7,W/H));
  const pris=b+a*.5+H1(i)*.4<(age-900-m*330)/1400-1.1;return[Math.cos(an)*1.12*ex*loin+a*r,Math.sin(an)*1.05*loin+b*r,pris?0:TEINTE[m%5],.35+(z+1)*.33]},
 capture:(i,t)=>{const m=i%8,an=m*TAU/8+.4,ex=Math.max(1,Math.min(1.8,W/H)),wx=Math.cos(an)*1.15*ex,wy=Math.sin(an)*.56-.38;
  if(i%5<2){const[a,b,z]=globe(i*8%N,t);return[wx+a*.17,wy+b*.17,TEINTE[m%5],.3+(z+1)*.3]}
  if(i%5===2){const r=.12+H1(i)*.14,an2=H2(i)*TAU+t*.001;return[Math.cos(an2)*r,-.38+Math.sin(an2)*r,3,.7]}
  const f=(H1(i)+t*.00016)%1,q=f*f,courbe=Math.sin(f*Math.PI)*.22;return[wx*(1-q)-Math.sin(an)*courbe,wy*(1-q)-.38*q+Math.cos(an)*courbe,f>.8?3:TEINTE[m%5],Math.min(1,f*3)]},
 breche:(i,t)=>{const f=(H1(i)+t*.00012)%1,r=.12+(1-f)*1.5,a=i%5*TAU/5+f*9+t*.0005;return i%4?[Math.cos(a)*r*.75,Math.sin(a)*r,f>.75?3:0,f]:[Math.cos(i+t*.001)*.5*.75,Math.sin(i+t*.001)*.8,3,.9]},
 outre:(i,t)=>{const k=i%9,a=k*.7+t*.00008,cx=Math.cos(a)*(.5+k%3*.45),cy=Math.sin(a*1.6+k)*.8+Math.sin(t/1400+k)*.07,u=H1(i)-.5,v=H2(i);return[cx+u*.55,cy+v*.3*(1-Math.abs(u)*2),k%3,v<.12?.95:.45]},
 laby:(i,t)=>{const k=1+i%7,n=2+k,dir=k%2?1:-1;let a=H1(i)*TAU;const sec=a*n/TAU%1;if(sec>.78)a-=TAU/n*.3;const r=k*.19+(i%3)*.012;a+=t*.00012*dir;return[Math.cos(a)*r,Math.sin(a)*r,k<3?0:1,.75]},
 serum:(i,t)=>{const part=H2(i)<age/6500&&i%12,r=Math.sqrt(H1(i))*.8,a=i*2.4+t*.0002;if(!part)return[Math.cos(a)*r*(i%12?1:.2),Math.sin(a)*r*(i%12?.85:.2),i%12?1:0,.8];return[Math.cos(a)*r*2.4,Math.sin(a)*r+1.6,1,0]},
 porte:(i,t)=>{const o=Math.min(1,Math.max(0,(age-800)/4500))*.95,s=i%2?1:-1;if(i%9==0)return[(H1(i)-.5)*o*1.1,(H2(i)-.5)*2.2,3,o];const col=H1(i),lig=Math.floor(H2(i)*11);return[s*(o+.02+col*1.1),lig/5.5-1+(i%5?0:H1(i*3)*.18),1,.25+col*.3]},
 fin:(i,t)=>{if(!nom.length||i%7===0)return F.t(i,t);const p=nom[i%nom.length];return[p[0]+Math.sin(t/600+i)*.004,p[1]-.45+Math.cos(t/700+i)*.004,i%5?0:3,.9]}
};
const C=['240,140,45','150,180,235','110,200,150','255,232,190','190,130,240','240,110,140'];
const TEINTE=[1,2,4,5,3];
const P=Array.from({length:N},()=>({x:(R()-.5)*4,y:(R()-.5)*3,v:.02+R()*.05,s:R()*1.7+.7}));
function aller(i){
 if(i===cur)return;cur=i;age=0;const k=scenes[i].dataset.k;
 document.body.className=document.body.className.replace(/\bk-\w+/g,'').trim()+' k-'+k;
 scenes.forEach((s,n)=>s.classList.toggle('on',n===i));[...nav.children].forEach((b,n)=>b.classList.toggle('on',n===i));
 if(k==='boom'&&!calm){secousse=18;flash.animate([{opacity:.5},{opacity:0}],{duration:1100,easing:'ease-out'})}
 impact(i,k);if(calm){age=8000;frame(0)}
}
function frame(t){
 const dt=Math.min(50,t-last)||16;last=t;age+=calm?0:dt;const k=scenes[Math.max(cur,0)].dataset.k;
 x.globalCompositeOperation='source-over';x.fillStyle=calm?'#020308':k==='logo'?'rgba(2,3,8,.6)':'rgba(2,3,8,.34)';x.fillRect(0,0,W,H);x.globalCompositeOperation='lighter';
 const u=Math.min(W*.4,H*.38),dx=(R()-.5)*secousse,dy=(R()-.5)*secousse;secousse*=.94;
 P.forEach((p,i)=>{const[tx,ty,col,o]=F[k](i,t),v=calm?1:k==='logo'?p.v*1.6:p.v;p.x+=(tx-p.x)*v;p.y+=(ty-p.y)*v;x.fillStyle='rgba('+C[col]+','+Math.max(0,o)+')';const q=k==='logo'?Math.min(p.s,1.7):p.s;x.fillRect(W/2+p.x*u+dx,H/2+p.y*u+dy,q,q)});
 if(k==='boom'&&!calm&&age<2400){const e=age/2400;x.strokeStyle='rgba(255,200,130,'+(1-e)*.6+')';x.lineWidth=1+(1-e)*10;x.beginPath();x.arc(W/2,H/2,e*Math.max(W,H)*.75,0,TAU);x.stroke()}
 if(!calm)requestAnimationFrame(frame);
}
const size=()=>{W=c.width=innerWidth;H=c.height=innerHeight;if(calm&&cur>=0)frame(0)};
// ── son généré : nappe grave, impacts ──
let ac,master,muet=false,timer;
const filmOn=()=>document.body.classList.contains('film-on');
function audio(){if(ac)return ac.resume();const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();master=ac.createGain();master.gain.value=0;master.connect(ac.destination);
 const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=340;f.connect(master);[55,55.4,82.4,110.3].forEach(hz=>{const o=ac.createOscillator(),g=ac.createGain();o.type='sawtooth';o.frequency.value=hz;g.gain.value=.07;o.connect(g);g.connect(f);o.start()})}
const volume=v=>master&&master.gain.setTargetAtTime(v,ac.currentTime,.8);
function note(type,f1,f2,vol,duree){const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(f2,t+duree);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+duree);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+duree)}
function grondement(){const t=ac.currentTime,n=ac.sampleRate*4,buf=ac.createBuffer(1,n,ac.sampleRate),d=buf.getChannelData(0);let v=0;
 for(let i=0;i<n;i++){v=(v+.02*(R()*2-1))/1.02;d[i]=v*3}
 const src=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();src.buffer=buf;f.type='lowpass';f.frequency.value=220;
 g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.45,t+.35);g.gain.exponentialRampToValueAtTime(.001,t+3.8);src.connect(f);f.connect(g);g.connect(ac.destination);src.start(t)}
function impact(i,k){if(!ac||muet||!filmOn())return;if(k!=='boom')note('sine',110,40,.3,2.2);note('triangle',[220,262,196,175][i%4],[220,262,196,175][i%4],.08,6);if(k==='boom')grondement();}
// ── lecture automatique ──
let prochain=1,pause=false;
function avance(){const b=document.getElementById('avance');b.getAnimations().forEach(a=>a.cancel());if(filmOn())b.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:8000,fill:'forwards'})}
function suivant(i){prochain=i+1;clearTimeout(timer);aller(i);avance();if(i<scenes.length-1)timer=setTimeout(()=>suivant(i+1),8000);else timer=setTimeout(stop,2500)}
function basculer(){if(!filmOn())return;pause=!pause;document.getElementById('pause').textContent=pause?'Reprendre':'Pause';const b=document.getElementById('avance');clearTimeout(timer);if(pause){b.getAnimations().forEach(a=>a.pause());volume(0)}else{volume(muet?0:.5);suivant(prochain)}}
document.getElementById('pause').onclick=basculer;addEventListener('keydown',e=>{if(filmOn()&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){e.preventDefault();pause=false;document.getElementById('pause').textContent='Pause';volume(muet?0:.5);suivant(Math.min(scenes.length-1,Math.max(0,cur+(e.key==='ArrowRight'?1:-1))))}
 if(e.code==='Space'&&filmOn()&&e.target.tagName!=='INPUT'){e.preventDefault();basculer()}});
function start(){pause=false;document.getElementById('pause').textContent='Pause';prochain=1;document.body.classList.add('film-on');audio();volume(muet?0:.5);document.documentElement.requestFullscreen?.().catch(()=>{});suivant(0)}
function stop(){if(!filmOn())return;const ici=cur;setTimeout(()=>scenes[ici].scrollIntoView({behavior:'instant'}));clearTimeout(timer);document.body.classList.remove('film-on');avance();volume(0);if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})}
document.querySelector('.play').onclick=start;document.getElementById('stop').onclick=stop;
const son=document.getElementById('son');son.onclick=()=>{muet=!muet;son.textContent='Son : '+(muet?'non':'oui');volume(muet?0:.5)};
addEventListener('keydown',e=>{if(e.key==='Escape')stop()});addEventListener('wheel',stop,{passive:true});addEventListener('touchmove',stop,{passive:true});
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)stop()});
function ecrire(n){const k=document.createElement('canvas');k.width=900;k.height=180;const g=k.getContext('2d');g.font='600 130px Cinzel,Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.fillText(n,450,90,880);
 const d=g.getImageData(0,0,900,180).data,l=[],large=Math.min(2.4,W*.9/Math.min(W*.4,H*.38));for(let y=0;y<180;y+=3)for(let x=0;x<900;x+=3)if(d[(y*900+x)*4+3]>128)l.push([(x/900-.5)*large,(y/180-.5)*large*.2]);
 for(let i=l.length-1;i>0;i--){const j=R()*(i+1)|0;[l[i],l[j]]=[l[j],l[i]]}nom=l;if(calm)frame(0)}
document.getElementById('nom').onsubmit=e=>{e.preventDefault();const n=e.target.querySelector('input').value.trim();if(n)ecrire(n);if(n)document.getElementById('verdict').textContent='Sujet « '+n+' » enregistré. C’est tout ce qu’il te reste.'};
scenes.forEach((s,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Époque '+(i+1));b.onclick=()=>s.scrollIntoView({behavior:'smooth'});nav.appendChild(b);
 new IntersectionObserver(l=>!filmOn()&&l[0].isIntersecting&&aller(i),{threshold:.55}).observe(s)});
addEventListener('resize',size);size();aller(0);if(!calm)requestAnimationFrame(frame);
})();
