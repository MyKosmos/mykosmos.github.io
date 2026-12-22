// Hadaya: pohyb scény. Vychází z podkladů „web-scena“, efekty vybral Jan 22. 12. 2026:
// krajina Nájezd, řeka Proud, šestiúhelníky Tři hloubky, ornament Otáčení, síť Protipohyb, logo Dvojitý tep. Bílý obrys loga Jan 22. 12. zrušil.
// Bez knihoven. Text stránky se roluje normálně, scéna je za ním.
{
const $=s=>document.querySelector(s),A=document.currentScript.dataset.assets;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),hladce=t=>t*t*(3-2*t);
const okno=$('#scena'),cF=$('#hx'),cB=$('#hd'),zeme=$('#zeme'),udoli=$('.udoli'),napis=$('.udoli>div'),svety=[...document.querySelectorAll('.svet')];
const hlava=$('.hlava'),s1=$('#s1'),s2=$('#s2'),logo=$('.logo'),K=['#k1','#k2','#k3','#k4'].map($),zem=$('#zem'),O=['#o1','#o2','#o3','#o4'].map($),pr=[...document.querySelectorAll('.pr')];
const omezit=matchMedia('(prefers-reduced-motion: reduce)');
let stop=omezit.matches; // true = nic se nehýbe samo
let HX=[],W=1,H=1,D=1,S=1,L=1,P=1,posun=0,vrch=1e9,delka=1,pata=0,cas=0,y=scrollY,beh=0,posl=-1e4,vidZeme=null;
const nahraj=n=>{const i=new Image();i.onload=()=>krok(0,1);i.src=A+n;return i};
const atlas=nahraj('hexy.webp'),skvrny=['oranzove','tyrkysove','ruzove'].map(n=>nahraj('skvrny-'+n+'.webp'));
// hexy.json: x,y,š,v v atlasu, střed ve výřezu, střed v obraze, barva, rychlost, náhoda
fetch(A+'hexy.json').then(r=>r.json()).then(d=>{
  d.forEach((h,k)=>{const a=(k*.618034)%1,b=(k*.754878)%1,c=(k*.56984)%1;h[11]={p:a*6.283,o:b*6.283,f:.4+.45*c,g:.4+.45*a,a:5+9*h[9]}});
  HX=d;krok(0,1)}).catch(()=>{});

function rozmer(){
  W=okno.clientWidth;H=okno.clientHeight;
  D=Math.min(devicePixelRatio||1,2,Math.sqrt(4e6/(W*H)));
  S=Math.max(H/1240,W/2000);P=Math.max(1540,H/S+340);
  const pul=W/2/S;posun=pul>720?pul-720:-(720-pul)*.55;
  L=Math.max((W/H<.75?.6:.7)*H/886,W/2200); // údolí: dole u okraje, řeka uprostřed
  for(const c of [cF,cB]){c.width=Math.round(W*D);c.height=Math.round(H*D)}
  vrch=udoli.getBoundingClientRect().top+scrollY;delka=udoli.offsetHeight;pata=$('.pata').offsetHeight*.9;
}
function hex(g,h,x,y,m){ // x,y v bodech obrazovky, m měřítko
  const i=h[11],v=Math.max(h[2],h[3])*m;let r=0;
  if(!stop){x+=Math.sin(cas*i.f+i.p)*i.a*m;y+=Math.cos(cas*i.g+i.o)*i.a*m;r=Math.sin(cas*i.g+i.p)*.05}
  if(x<-v||y<-v||x>W+v||y>H+v)return;
  const c=Math.cos(r)*m*D,n=Math.sin(r)*m*D;g.setTransform(c,n,-n,c,x*D,y*D);
  g.drawImage(atlas,h[0],h[1],h[2],h[3],-h[4],-h[5],h[2],h[3]);
}
function nebe(r){
  const g=cF.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.clearRect(0,0,cF.width,cF.height);
  if(!atlas.naturalWidth)return;
  // mezi úvodem a údolím se šestiúhelníky rozestoupí a zesvětlají, aby se text dobře četl
  const ven=hladce(clamp(y/(H*.8)))*(1-hladce(r)),uzky=W<700,bok=ven*(uzky?150:110),d=stop?0:y/S,m=S*D;
  g.globalAlpha=1-ven*(uzky?.35:.1);
  for(let k=0;k<3;k++){
    const o=skvrny[k];
    if(o.naturalWidth)for(const sd of [-1,1])for(const kus of [0,1,2]){ // každý druhý kus je zrcadlově, aby na sebe skvrny navazovaly
      const zx=sd<0?0:720,yy=-((d*[.05,.08,.12][k])%2580)+kus*1290,ot=kus%2;if(yy*S>H||yy<-1290)continue;
      g.setTransform(m,0,0,ot?-m:m,(W/2/S-720+sd*(posun+bok)+zx)*m,(yy+ot*1290)*m);g.drawImage(o,zx,0,720,1290,0,0,720,1290)}
    for(const h of HX){if(h[8]!==k||h[7]>1200)continue;
      const u=h[9],yy=((h[7]+170-d*[.06,.1,.16][k]*(.3+1.4*u))%P+P)%P-170;
      hex(g,h,W/2+(h[6]-720+(h[6]<720?-1:1)*(posun+bok))*S,yy*S,S)}
  }
  g.globalAlpha=1;
}
function krajina(r,f){
  const videt=r>0;if(videt!==vidZeme){vidZeme=videt;zeme.style.visibility=videt?'visible':'hidden'}
  if(!videt)return;
  const z0=hladce(clamp((f-H*.5)/(delka-H*.5))),z=stop?0:z0,n=stop?0:1-r,ty=(1-r)*886*L-z0*pata; // na konci se krajina zvedne nad patičku
  for(const s of svety)s.style.transform=`translate(${W/2-640*L}px,${H-2036*L+ty}px) scale(${L})`;
  const najed=(e,m,py,dy)=>e.style.transform=`translateY(${dy}px) translate(640px,${py}px) scale(${m}) translate(-640px,${-py}px)`;
  K.forEach((e,i)=>najed(e,1+z*(.04+i*.035),1700,-n*(110-i*36)));
  najed(zem,1+z*.3,1790,n*170);
  const q=stop?0:f/H;
  O.forEach((e,i)=>e.style.transform=`rotate(${q*[-21,27,-33,44][i]+cas*[-1.6,2.2,-2.8,3.6][i]}deg)`);
  pr.forEach((e,i)=>e.style.strokeDashoffset=-q*243-cas*(36+i*9));
  const g=cB.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cB.width,cB.height);
  if(atlas.naturalWidth)for(const h of HX)if(h[7]>1200)hex(g,h,W/2+(h[6]-640+h[10]*60*n)*L,H-(2036-h[7]+n*(40+190*h[9]))*L+ty,L);
}
// dvojitý tep: dva údery a pauza, cyklus 0,9 s
const tep=t=>{t%=.915;const s=(a,b,x,z)=>a+(b-a)*(.5-.5*Math.cos(Math.PI*x/z));
  return t<.08?s(0,.012,t,.08):t<.19?s(.012,0,t-.08,.11):t<.265?s(0,.008,t-.19,.075):t<.465?s(.008,0,t-.265,.2):0};
function uvod(){
  if(y>H*1.3)return;
  const a=stop?0:y/H*20;s1.style.transform=`rotate(${a+cas*.7}deg)`;s2.style.transform=`rotate(${-a-cas*.9}deg)`;
  logo.style.transform=`scale(${1+tep(cas)*beh})`;
}
function krok(dt,hned,dl=dt){ // dl = skutečná délka snímku, aby scéna dohnala rolování i na pomalém telefonu
  const cil=scrollY;y=hned||stop?cil:y+(cil-y)*(1-Math.exp(-dl*9));if(Math.abs(cil-y)<.3)y=cil;
  if(!stop){cas+=dt;const v=performance.now()-posl<260;beh+=((v?1:0)-beh)*(1-Math.exp(-dt*(v?12:4)))}
  const f=y+H-vrch,r=clamp(f/H);
  nebe(r);krajina(r,f);uvod();napis.style.opacity=clamp((r-.55)/.35);
}
let t0=0,id=0;
const smycka=t=>{const dl=Math.max(0,(t-t0)/1000),dt=Math.min(.06,dl);t0=t;krok(dt,0,dl);id=requestAnimationFrame(smycka)};
const spust=()=>{cancelAnimationFrame(id);if(stop)krok(0,1);else{t0=performance.now();id=requestAnimationFrame(smycka)}};
const podklad=()=>hlava.classList.toggle('dole',scrollY>H*.2);
addEventListener('scroll',()=>{podklad();posl=performance.now();if(stop)krok(0,1)},{passive:true});
let w0=0,h0=0;
new ResizeObserver(()=>{if(innerWidth!==w0||document.body.offsetHeight!==h0){w0=innerWidth;h0=document.body.offsetHeight;rozmer();krok(0,1)}}).observe(document.body);
addEventListener('resize',()=>{rozmer();krok(0,1)});

const klid=$('.klid');klid.hidden=false;
const popis=()=>{klid.setAttribute('aria-label',stop?klid.dataset.play:klid.dataset.pause);klid.title=klid.getAttribute('aria-label');klid.querySelector('path').setAttribute('d',stop?'M5 3l12 7-12 7z':'M5 3h3.5v14H5zM11.5 3H15v14h-3.5z')};
klid.onclick=()=>{stop=!stop;popis();spust()};
omezit.addEventListener('change',()=>{stop=omezit.matches;popis();spust()});
const menu=$('.menu');
menu.querySelectorAll('nav a').forEach(a=>a.addEventListener('click',()=>menu.open=false));
addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){menu.open=false;menu.firstElementChild.focus()}});
addEventListener('click',e=>{if(!menu.contains(e.target))menu.open=false});
rozmer();podklad();popis();spust();
}
