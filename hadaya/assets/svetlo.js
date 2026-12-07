// Svitici had (motiv z moodboardu v5): vine se strankou a kresli se pri scrollovani.
(function(){
  var NS='http://www.w3.org/2000/svg', main=document.querySelector('main'), svg=document.getElementById('had');
  if(!main||!svg) return;
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches, len=0, body, head, maskPath;
  function el(n,a){var e=document.createElementNS(NS,n);for(var k in a)e.setAttribute(k,a[k]);return e;}
  function build(){
    var W=main.clientWidth, H=main.scrollHeight, secs=main.querySelectorAll('section.blok,.dve');
    svg.setAttribute('viewBox','0 0 '+W+' '+H); svg.style.height=H+'px'; svg.innerHTML='';
    var m=Math.max(26,(W-860)/4), xs=[m, W-m], side=0, y=0, d='M'+(W/2)+',0';
    var x=W/2, gaps=[];
    secs.forEach(function(s){gaps.push(s.offsetTop+s.offsetHeight);});
    gaps.push(H-10);
    var cur=xs[0]; d='M'+(W/2)+',0 C'+(W/2)+',80 '+cur+',40 '+cur+',160'; y=160;
    gaps.forEach(function(gy){
      var stop=Math.max(y+40,gy-120), steps=Math.max(1,Math.round((stop-y)/220)), sy=(stop-y)/steps;
      for(var k=0;k<steps;k++){ var w=(k%2?1:-1)*m*0.35, y1=y+sy*(k+1);
        d+=' C'+(cur+w)+','+(y+sy*(k+0.35))+' '+(cur-w)+','+(y+sy*(k+0.65))+' '+cur+','+y1; }
      side=1-side; var nx=xs[side], ny=Math.min(H-5,gy+60);
      d+=' C'+cur+','+(stop+90)+' '+nx+','+(ny-90)+' '+nx+','+ny;
      cur=nx; y=ny;
    });
    var defs=el('defs',{}), mask=el('mask',{id:'hadMaska',maskUnits:'userSpaceOnUse',x:0,y:0,width:W,height:H});
    maskPath=el('path',{d:d,stroke:'#fff','stroke-width':40,fill:'none','stroke-linecap':'round'});
    mask.appendChild(maskPath); defs.appendChild(mask); svg.appendChild(defs);
    var g=el('g',{mask:'url(#hadMaska)',opacity:W<1100?0.45:0.8});
    g.appendChild(el('path',{d:d,stroke:'#c4f03a','stroke-width':W<760?5:9,style:'filter:drop-shadow(0 0 10px #c4f03a) drop-shadow(0 0 24px #a46bf5)'}));
    g.appendChild(el('path',{d:d,stroke:'#f4ffd6','stroke-width':1.5,'stroke-dasharray':'8 8'}));
    svg.appendChild(g);
    head=el('g',{opacity:W<1100?0.6:1});
    head.appendChild(el('ellipse',{cx:0,cy:0,rx:W<760?7:12,ry:W<760?5:8,fill:'#c4f03a',style:'filter:drop-shadow(0 0 10px #c4f03a)'}));
    head.appendChild(el('circle',{cx:W<760?3:5,cy:W<760?-2:-3,r:W<760?1.2:1.9,fill:'#fff'}));
    head.appendChild(el('circle',{cx:W<760?3:5,cy:W<760?2:3,r:W<760?1.2:1.9,fill:'#fff'}));
    svg.appendChild(head);
    len=maskPath.getTotalLength();
    maskPath.setAttribute('stroke-dasharray',len); update();
  }
  function update(){
    if(!len) return;
    var r=main.getBoundingClientRect(), p=reduce?1:Math.min(1,Math.max(0.02,(innerHeight*0.75-r.top)/r.height));
    maskPath.setAttribute('stroke-dashoffset',len*(1-p));
    var L=len*p, a=maskPath.getPointAtLength(L), b=maskPath.getPointAtLength(Math.max(0,L-2));
    var ang=Math.atan2(a.y-b.y,a.x-b.x)*180/Math.PI;
    head.setAttribute('transform','translate('+a.x+','+a.y+') rotate('+ang+')');
  }
  var t=false; addEventListener('scroll',function(){if(!t){t=true;requestAnimationFrame(function(){t=false;update();});}},{passive:true});
  var rt; addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(build,200);});
  addEventListener('load',build); build();
  var io=new IntersectionObserver(function(es){es.forEach(function(e){e.target.classList.toggle('svit',e.isIntersecting);});},{rootMargin:'-30% 0px -30% 0px'});
  document.querySelectorAll('section.blok,.karta,.dve').forEach(function(x){io.observe(x);});
})();
