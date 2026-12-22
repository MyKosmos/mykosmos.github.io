// Hadaya: pohyb scény. Vychází z podkladů „web-scena“, efekty vybral Jan 22. 12. 2026:
// krajina Nájezd, řeka Hemžení plynulé, šestiúhelníky Tři hloubky, ornament Otáčení, síť Protipohyb, logo Dvojitý tep. Bílý obrys loga Jan 22. 12. zrušil.
// Bez knihoven. Text stránky se roluje normálně, scéna je za ním.
{
const $=s=>document.querySelector(s),A=document.currentScript.dataset.assets;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),hladce=t=>t*t*(3-2*t);
const okno=$('#scena'),cF=$('#hx'),cB=$('#hd'),cN=$('#blizko'),znak=$('.logo-konec'),udoli=$('.udoli'),napis=$('.udoli>div');
const obraz=$('.obraz'),vrchni=$('.vrch'),spodni=$('.pod'),s1=$('#s1'),s2=$('#s2'),logo=$('.logo');
let stop=false; // true = nic se nehýbe samo. Pohyb běží hned na každém zařízení, i když má zapnuté „Omezit pohyb“ (Jan 22. 12.); zastaví ho tlačítko v liště
let HX=[],W=1,H=1,D=1,S=1,L=1,P=1,posun=0,vrch=1e9,delka=1,cas=0,y=scrollY,beh=0,posl=-1e4,maxY=1,lichy=0,kz=0; // kz = krytí závěrečného loga
// složení obrazu na obrazovce v úvodu a v závěru: C měřítko, d kolik obrazu je vidět pod pramenem řeky, spodek, zn = poloha a měřítko loga, měřítko obrazu, horní okraj sítě
let uv={C:1,d:246,spodek:1,zn:[0,0,1,1,0]},za={C:1,d:246,spodek:1,zn:[0,0,1,1,0]}
// Denní a noční režim (Jan 22. 12.). Noc má vlastní obrázky ve složce noc/ a tyto hodnoty:
// kopce = barva v seznamu kopců, hory = krytí hor (ve dne 70 % jako v předloze), zare = světlo nad údolím, orn = krytí ornamentu (na tmě bílá svítí víc),
// reka = barvy tahů řeky: V tělo, O vložené tahy, C tenké linky a břehy (noc: Jan vybral č. 9 z nocni-navrhy/barvy-reky)
const DEN={kopce:0,hory:.7,zare:[721,1507,290,190,'255,250,240',.36,.31],orn:.7,reka:{V:'#62d3d6',O:'#ff9160',C:'#eee0d8'}},NOC={kopce:1,hory:.92,zare:[630,1530,430,300,'255,226,170',.8,.3],orn:.4,reka:{V:'#1b4f5a',O:'#c67a3d',C:'#46a3a3'}};
const koren=document.documentElement;let noc=koren.classList.contains('noc'),R=noc?NOC:DEN,podDole=0; // podDole = spodní okraj data v úvodu
const cesta=(n,v)=>A+(v?'noc/'+n.replace('.avif','.webp').replace('tmave','svetle'):n);
// AVIF je menší; kde ho prohlížeč neumí, načte se stejný obrázek ve WebP
const nahraj=(n,v)=>{const i=new Image();i.hotov=new Promise(ok=>{i.onload=()=>{ok();krok(0,1)};i.onerror=()=>{i.onerror=ok;i.src=cesta(n,v).replace('.avif','.webp')}});i.src=cesta(n,v);return i};
const sada=v=>({atlas:nahraj('hexy.webp',v),svah:nahraj('svah.avif',v),skvrny:['oranzove','tyrkysove','ruzove'].map(n=>nahraj('skvrny-'+n+'.avif',v))});
// Každý šestiúhelník má vlastní malé plátno. Safari jinak při každém kreslení znovu vyřezává kus velkého obrázku a obloha pak trvá desetkrát déle.
let {atlas,svah,skvrny}=sada(noc);{const a=atlas;a.hotov.then(()=>{a.hotovo=true;rozrez()})}
function rozrez(){
  if(!HX.length||!atlas||!atlas.hotovo)return;
  const e=atlas.naturalWidth/2048;
  for(const h of HX){
    // výřez začíná na násobku 4, aby se zmenšoval stejně jako celý obrázek
    const x=Math.floor(h[0]*e),y=Math.floor(h[1]*e),w=Math.ceil((h[0]+h[2])*e)-x,v=Math.ceil((h[1]+h[3])*e)-y,X=x-x%4,Y=y-y%4,c=h[12]?h[12][0]:document.createElement('canvas'); // při změně režimu se plátna použijí znovu, šetří paměť
    
    c.width=Math.ceil((x+w-X)/4)*4;c.height=Math.ceil((y+v-Y)/4)*4;c.getContext('2d').drawImage(atlas,x,y,w,v,x-X,y-Y,w,v);
    h[12]=[c,X/e-h[0]-h[4],Y/e-h[1]-h[5],c.width/e,c.height/e]}
  atlas=null;krok(0,1); // velký obrázek už není potřeba, uvolní paměť
}
// Krajina se kreslí do jednoho plátna velikosti obrazovky. Dřív to byly velké vrstvy v HTML a iPhonu na nich došla paměť.
// vzdálené kopce: ostré obrysy podle originálu, od nejvzdálenějšího
const kopce=[
['#fbb876','#33472f','M-700 1200C-674.5 1204 -610.9 1219.8 -560 1222C-509.1 1224.2 -470.9 1207.6 -420 1212C-369.1 1216.4 -327.3 1236.9 -280 1246C-232.7 1255.1 -200 1256.5 -160 1262C-120 1267.5 -89.1 1272.4 -60 1276C-30.9 1279.6 -21.8 1279.1 0 1282C21.8 1284.9 41.8 1290.4 60 1292C78.2 1293.6 85.5 1290.1 100 1291C114.5 1291.9 121.8 1289.2 140 1297C158.2 1304.8 181.8 1325.1 200 1334C218.2 1342.9 225.5 1341.3 240 1346C254.5 1350.7 267.3 1355.1 280 1360C292.7 1364.9 297.3 1363.4 310 1373C322.7 1382.6 333.6 1399.2 350 1413C366.4 1426.8 382.7 1440.1 400 1449C417.3 1457.9 431.4 1454.2 445 1462C458.6 1469.8 463.2 1479.3 475 1492C486.8 1504.7 495.5 1516 510 1532C524.5 1548 538.6 1566 555 1580C571.4 1594 582.7 1600.8 600 1609C617.3 1617.2 633.6 1622.6 650 1625C666.4 1627.4 676.4 1623.8 690 1622C703.6 1620.2 712.3 1619 725 1615C737.7 1611 746.4 1607.8 760 1600C773.6 1592.2 783.6 1582.7 800 1572C816.4 1561.3 831.8 1552.3 850 1541C868.2 1529.7 880 1523.5 900 1510C920 1496.5 934.5 1482.3 960 1467C985.5 1451.7 1014.5 1438.4 1040 1426C1065.5 1413.6 1078.2 1409.7 1100 1399C1121.8 1388.3 1138.2 1379 1160 1367C1181.8 1355 1198.2 1344.1 1220 1333C1241.8 1321.9 1258.2 1314.4 1280 1306C1301.8 1297.6 1318.2 1293 1340 1287C1361.8 1281 1381.8 1276.5 1400 1273C1418.2 1269.5 1414.5 1270 1440 1268C1465.5 1266 1496.4 1260.5 1540 1262C1583.6 1263.5 1629.1 1278.2 1680 1276C1730.9 1273.8 1769.1 1252.5 1820 1250C1870.9 1247.5 1901.8 1264.5 1960 1262C2018.2 1259.5 2107.3 1240.7 2140 1236V2050H-700Z'],
['#fd953b','#68592f','M-700 1330C-674.5 1335.8 -610.9 1358.7 -560 1362C-509.1 1365.3 -470.9 1345.5 -420 1348C-369.1 1350.5 -330.9 1370.2 -280 1376C-229.1 1381.8 -190.9 1377.5 -140 1380C-89.1 1382.5 -40 1389.6 0 1390C40 1390.4 58.2 1381.5 80 1382C101.8 1382.5 105.5 1386.6 120 1393C134.5 1399.4 147.3 1409.2 160 1417C172.7 1424.8 176.4 1431.8 190 1436C203.6 1440.2 221 1435.5 235 1440C249 1444.5 255.2 1452.8 267 1461C278.8 1469.2 287.6 1476.6 300 1485C312.4 1493.4 321.4 1497.4 335 1507C348.6 1516.6 360.5 1527.5 375 1538C389.5 1548.5 395.9 1554.1 415 1565C434.1 1575.9 459.1 1588 480 1598C500.9 1608 512.7 1613.1 530 1620C547.3 1626.9 557.7 1631.3 575 1636C592.3 1640.7 605.9 1644.2 625 1646C644.1 1647.8 657.3 1648.7 680 1646C702.7 1643.3 728.2 1635 750 1631C771.8 1627 781.8 1630.4 800 1624C818.2 1617.6 831.8 1605.8 850 1596C868.2 1586.2 880 1577.8 900 1570C920 1562.2 938.2 1559 960 1553C981.8 1547 998.2 1543.2 1020 1537C1041.8 1530.8 1054.5 1526.5 1080 1519C1105.5 1511.5 1134.5 1507.6 1160 1496C1185.5 1484.4 1198.2 1469.9 1220 1455C1241.8 1440.1 1261.8 1426.9 1280 1414C1298.2 1401.1 1305.5 1394.2 1320 1384C1334.5 1373.8 1345.5 1364.9 1360 1358C1374.5 1351.1 1385.5 1349.6 1400 1346C1414.5 1342.4 1410.9 1341.6 1440 1338C1469.1 1334.4 1512.7 1323.5 1560 1326C1607.3 1328.5 1649.1 1351.3 1700 1352C1750.9 1352.7 1785.5 1331.1 1840 1330C1894.5 1328.9 1945.5 1348.5 2000 1346C2054.5 1343.5 2114.5 1321.5 2140 1316V2050H-700Z'],
['#fe7354','#a86a35','M-700 1440C-667.3 1444 -585.5 1460.2 -520 1462C-454.5 1463.8 -405.5 1447.1 -340 1450C-274.5 1452.9 -221.8 1471.5 -160 1478C-98.2 1484.5 -47.3 1482.5 0 1486C47.3 1489.5 63.6 1493.7 100 1497C136.4 1500.3 164.9 1499.6 200 1504C235.1 1508.4 268.8 1515.5 293 1521C317.2 1526.5 316.6 1527.3 333 1534C349.4 1540.7 364.8 1549.3 383 1558C401.2 1566.7 415.4 1573.6 433 1582C450.6 1590.4 464.2 1595.8 480 1604C495.8 1612.2 505.5 1620.6 520 1627C534.5 1633.4 545.5 1635 560 1639C574.5 1643 585.5 1644.5 600 1649C614.5 1653.5 623.6 1659.1 640 1664C656.4 1668.9 671.8 1675.3 690 1676C708.2 1676.7 723.6 1672 740 1668C756.4 1664 761.8 1658.9 780 1654C798.2 1649.1 818.2 1647.7 840 1641C861.8 1634.3 878.2 1624.5 900 1617C921.8 1609.5 938.2 1608 960 1600C981.8 1592 1001.8 1581 1020 1573C1038.2 1565 1041.8 1562.5 1060 1556C1078.2 1549.5 1094.5 1545.4 1120 1537C1145.5 1528.6 1167.3 1522.9 1200 1510C1232.7 1497.1 1270.9 1478.7 1300 1466C1329.1 1453.3 1334.5 1449.5 1360 1440C1385.5 1430.5 1400 1420.5 1440 1414C1480 1407.5 1525.5 1401.5 1580 1404C1634.5 1406.5 1681.8 1426.9 1740 1428C1798.2 1429.1 1827.3 1410.7 1900 1410C1972.7 1409.3 2096.4 1421.5 2140 1424V2050H-700Z'],
['#fe6937','#d9803f','M-700 1540C-645.5 1542.2 -494.5 1548 -400 1552C-305.5 1556 -252.7 1557.3 -180 1562C-107.3 1566.7 -50.9 1574 0 1578C50.9 1582 63.6 1584 100 1584C136.4 1584 170.9 1577.3 200 1578C229.1 1578.7 235.8 1584.4 260 1588C284.2 1591.6 307.5 1593.3 333 1598C358.5 1602.7 375.6 1606.4 400 1614C424.4 1621.6 441.5 1630.2 467 1640C492.5 1649.8 512.2 1661.1 540 1668C567.8 1674.9 576.4 1676.2 620 1678C663.6 1679.8 736.4 1680.9 780 1678C823.6 1675.1 838.2 1667.6 860 1662C881.8 1656.4 880.5 1650.5 900 1647C919.5 1643.5 937.9 1649.4 967 1643C996.1 1636.6 1032.2 1619.8 1060 1612C1087.8 1604.2 1094.5 1606 1120 1600C1145.5 1594 1167.3 1586.6 1200 1579C1232.7 1571.4 1263.6 1569.1 1300 1558C1336.4 1546.9 1374.5 1526.4 1400 1518C1425.5 1509.6 1385.5 1511.6 1440 1512C1494.5 1512.4 1572.7 1522.2 1700 1520C1827.3 1517.8 2060 1503.6 2140 1500V2050H-700Z']
].map(([b,n,d])=>[[b,n],new Path2D(d)]);
// ornament je ostrá vektorová kresba; překreslí se jednou do pláten potřebné velikosti (iPhone by ji každý snímek počítal pomalu).
// Čeká se na onload: rozměr SVG je známý dřív než kresba a plátno by zůstalo prázdné.
const orn=['vnejsi','stredni','vnitrni','jadro'].map(n=>{const i=new Image();i.onload=()=>{i.hotovo=true;platna();krok(0,1)};i.src=A+'ornament-'+n+'.svg';return i}),ornP=[];
function platna(){for(const p of polo)for(const k of p.o){const v=Math.ceil(p.w*Math.min(.9,p.q*.62)); // menší rozlišení schválně: hrany jsou měkké jako v předloze
  if(!v||!orn[k].hotovo||ornP[k]&&ornP[k].width===v)continue;
  const c=ornP[k]||(ornP[k]=document.createElement('canvas'));c.width=c.height=v;c.getContext('2d').drawImage(orn[k],0,0,v,v)}}
// Řeka z tahů podle předlohy (Jan 22. 12. 2026 vybral „Hemžení plynulé“, ostatní varianty v _varianty-reky). Souřadnice obrazu.
// Každý tah běží po proudu (s = 0 až 1) v poměrné vzdálenosti mezi břehy (u = 0 levý, 1 pravý).
const hemzeni=(()=>{
const B=[[586,1786,591,1783],[588,1806,612,1804],[604,1833,655,1826],[624,1849,692,1846],[634,1863,708,1864],[630,1875,700,1884],[600,1879,672,1901],[555,1879,640,1912],[512,1890,618,1923],[476,1911,609,1934],[453,1938,622,1946],[445,1965,665,1954],[452,1992,735,1960],[480,2016,800,1980],[520,2038,880,2008],[575,2062,960,2038]];
const N=90,T=[];
for(let i=0;i<=N;i++){const x=i/N*(B.length-1),k=Math.min(B.length-2,x|0),t=x-k,p=[k-1,k,k+1,k+2].map(j=>B[Math.max(0,Math.min(B.length-1,j))]);
  const o=[0,1,2,3].map(c=>{const [a,b,d,e]=p.map(q=>q[c]);return .5*(2*b+(d-a)*t+(2*a-5*b+4*d-e)*t*t+(3*b-a-3*d+e)*t*t*t)});o.push(Math.hypot(o[2]-o[0],o[3]-o[1]));T.push(o)}
const bod=(s,u)=>{const x=Math.max(0,Math.min(N-.001,s*N)),k=x|0,t=x-k,a=T[k],b=T[k+1],m=(c)=>a[c]+(b[c]-a[c])*t,lx=m(0),ly=m(1);return [lx+(m(2)-lx)*u,ly+(m(3)-ly)*u,m(4)]};
let sem=7;const rnd=()=>{sem=(sem*16807)%2147483647;return sem/2147483647};
const V='V',O='O',C='C'; // barvy jsou v DEN.reka a NOC.reka
const tah=(b,u,w,s0=0,s1=1,a=1,k=1)=>({b,u,w,s0,s1,a,k,p:rnd()*6.28,q:rnd()*6.28,r:rnd()*6.28,f:5+rnd()*6,g:11+rnd()*9,z:.6+rnd()*.8,j:rnd()*1e3});
const tahy=[];
const mezi=(a,b)=>a+(b-a)*rnd();
const vic=(h,m)=>(h.m=m,h); // m = jak moc se tah toulá mezi břehy
for(let i=0;i<12;i++)tahy.push(vic(tah(O,-.02+i*.09,mezi(4,8),mezi(0,.05),mezi(.92,1),1,.8),2.4));            // oranžový spodek
for(let i=0;i<20;i++)tahy.push(vic(tah(V,.1+i*.044+mezi(-.02,.02),mezi(5,9),mezi(0,.05),1,1,.8),mezi(2,3.6)));   // tyrkysové tělo, mezerami prosvítá země
for(let i=0;i<15;i++){const s=mezi(.12,.8);tahy.push(vic(tah(O,mezi(.02,.98),mezi(3.5,6),s,s+mezi(.15,.4),1,.8),4))} // oranžové tahy uvnitř
for(let i=0;i<13;i++)tahy.push(vic(tah(V,mezi(.02,1),mezi(3.5,6.5),mezi(0,.3),mezi(.8,1),1,.8),4.5));               // tyrkysové je překrývají
for(let i=0;i<9;i++)tahy.push(vic(tah(V,mezi(-.07,.16),mezi(2.4,3.8),mezi(.36,.55),1,1,.6),3.4));                   // rozvlákněný levý břeh
for(let i=0;i<7;i++){const s=mezi(.4,.85);tahy.push(vic(tah(O,mezi(-.03,.7),mezi(2.5,4),s,s+mezi(.08,.2),1,.8),4))}
tahy.push(vic(tah(V,1.03,2.4,.2,1,1,.5),2.5));
for(const [u,w,s0,s1,m] of [[-.01,3,0,1,.7],[.02,2.6,.04,1,1.2],[-.07,2.6,.5,1,1],[1,3,0,1,.6],[.97,2.6,.1,1,1.2],[.9,2.2,.55,1,1.3]])tahy.push(vic(tah(C,u,w,s0,s1,1,.45),m));
tahy.push(vic(tah(C,.45,1.8,.02,.42,.9,.5),3),vic(tah(C,.3,1.8,.5,1,.95,.5),2.5),vic(tah(C,.6,1.4,.4,.9,.6,.5),4));
// stuha se zúženými konci
function stuha(g,h,uf,s0,s1,konec=.12){
  s0=Math.max(0,s0);s1=Math.min(1,s1);if(s1-s0<.004)return;
  const n=Math.max(8,Math.ceil((s1-s0)*40)),P=[];
  for(let i=0;i<=n;i++){const s=s0+(s1-s0)*i/n;P.push(bod(s,uf(s)))}
  const a=[],b=[];
  for(let i=0;i<=n;i++){const p=P[Math.max(0,i-1)],q=P[Math.min(n,i+1)],dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy)||1,t=i/n;
    const w=h.w/2*Math.pow(Math.min(2.4,Math.max(.1,P[i][2]/120)),h.k)*Math.min(1,.15+Math.min(t,1-t)/konec);
    a.push([P[i][0]-dy/l*w,P[i][1]+dx/l*w]);b.push([P[i][0]+dy/l*w,P[i][1]-dx/l*w])}
  a.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));for(let i=n;i>=0;i--)g.lineTo(b[i][0],b[i][1]);g.closePath();
}
return (g,t)=>{g.beginPath();tahy.forEach((h,i)=>{const m=h.k<1?.8:1,d=tahy[i+1];
  stuha(g,h,s=>h.u+(h.m||1)*.02*Math.sin(h.f*s+h.p-t*.5*h.z)+m*(.042*Math.sin(h.f*1.3*s+h.q-t*1.7*h.z)+.024*Math.sin(h.g*1.6*s+h.r-t*2.9*h.z))*hladce(Math.min(1,s*6+.15)),h.s0,h.s1);
  // sousední tahy stejné barvy se vyplní najednou, Safari je jinak kreslí pomalu
  if(!d||d.b!==h.b||d.a!==h.a){g.globalAlpha=h.a;g.fillStyle=R.reka[h.b];g.fill();g.beginPath()}});g.globalAlpha=1}
})();
const gR=document.createElement('canvas').getContext('2d'); // malé plátno pro řeku
const pomoc=()=>document.createElement('canvas').getContext('2d');
// dvě poloviny ornamentu: obrázky, střed a šířka v obraze, výška výřezu, průhlednost odshora dolů
const polo=[{o:[0,1],x:181,y:1207,w:860,h:413,m:[[223,1],[293,.55],[353,.22],[413,0]],g:pomoc()},{o:[2,3],x:111,y:1261,w:1000,h:489,m:[[329,1],[379,.6],[429,.32],[489,0]],g:pomoc()}];
// hexy.json: x,y,š,v v atlasu, střed ve výřezu, střed v obraze, barva, rychlost, náhoda
fetch(A+'hexy.json').then(r=>r.json()).then(d=>{
  d.forEach((h,k)=>{const a=(k*.618034)%1,b=(k*.754878)%1,c=(k*.56984)%1;h[11]={p:a*6.283,o:b*6.283,f:.4+.45*c,g:.4+.45*a,a:5+9*h[9]}});
  HX=d;rozrez()}).catch(()=>{});

function rozmer(){
  W=okno.clientWidth;H=okno.clientHeight;
  D=Math.min(devicePixelRatio||1,2,Math.sqrt((W>1000?6e6:4e6)/(W*H)));
  S=Math.max(H/1240,W/2000);P=Math.max(1540,H/S+340);
  const pul=W/2/S;posun=pul>720?pul-720:-(720-pul)*.55; // na široké obrazovce se obě půlky rozestoupí, na úzké přiblíží
  // závěr má rozložení originálu: pod datem logo se sítí, pod ním ornament, dole údolí s řekou; L = měřítko obrazu na obrazovce
  const datum=napis.firstElementChild,shora=H<500?52:datum.offsetTop+datum.offsetHeight+Math.min(26,H*.026),misto=H-shora;
  L=Math.min(misto/(1200+(H<500?100:246)),W*.8/793);
  // logo se sítí má vůči obrazovce velikost jako v předloze: 55 % šířky, 28 % výšky
  za=slozeni(L,Math.min(246,misto/L-1200),Math.min(W*.55/793,H*.28/567),H,0);
  // úvod je celá předloha (výška 2036 bodů) přes viditelnou plochu, takže logo, síť, ornament i údolí jsou na svých místech; naležato jen výřez od sítě dolů
  const V=$('.uvod').offsetHeight,c=Math.min(W*.55/793,V*.28/567);let C=Math.min(V/2036,W*.8/793);
  if(H<500)for(let i=0;i<12;i++)C=Math.min(V/(796+855*clamp(c/C,.68,1)),W*.8/793);
  uv=slozeni(C,246,c,V,0);
  for(const c of [cF,cB,cN]){c.width=Math.round(W*D);c.height=Math.round(H*D)}
  for(const p of polo){p.q=Math.min(1.6,Math.max(L,uv.C)*D*1.1);p.g.canvas.width=Math.ceil(p.w*p.q);p.g.canvas.height=Math.ceil(p.h*p.q)}
  platna();
  gR.q=Math.min(2,Math.max(L,uv.C)*D*1.12);gR.canvas.width=Math.ceil(680*gR.q);gR.canvas.height=Math.ceil(266*gR.q);gR.k=''; // změna velikosti plátno vymaže, řeka se musí nakreslit znovu, i když pohyb stojí
  vrch=udoli.getBoundingClientRect().top+scrollY;delka=udoli.offsetHeight;
  maxY=Math.max(1,document.documentElement.scrollHeight-H);
  umisti();zmerBloky();mizeni();
}
function slozeni(C,d,c,spodek,zved){
  c=C*clamp(c/C,.68,1); // zmenšuje se ke spodku sítě, aby se dál dotýkala ornamentu
  const hora=spodek-d*C-zved+(370-1790)*C;return {C,d,spodek,zn:[W/2-540*c,hora+870*(C-c),c,C,hora]};
}
function umisti(){ // obě loga se sítí leží na obloze přesně tam, kde v originálu
  let [x,yy,c]=za.zn;
  znak.style.width=858*c+'px';znak.style.left=x+118*c+'px';znak.style.top=yy+187*c+'px';
  [x,yy,c]=uv.zn;
  spodni.style.top=H<500?'':yy+825*c+Math.max(8,H*.012)+'px'; // podtitul s datem hned pod logem, přes spodek sítě a světlý okraj ornamentu
  obraz.style.setProperty('--s',c+'px');obraz.style.left=x+'px';obraz.style.top=yy+'px';
  // MyKosmos je uprostřed mezi horní hranou obrazovky a sítí
  vrchni.style.top=H<500?'':Math.max(0,(yy+15*c-vrchni.offsetHeight)/2)+'px';
  podDole=spodni.offsetTop+spodni.offsetHeight;
}
// levý okraj obrazu: uprostřed je střed originálu
// ornament s řekou je v předloze vlevo od středu o 7,6 % šířky; na úzké obrazovce by to při větším měřítku bylo víc, proto se posune
const levy=C=>W/2-720*C+Math.max(0,109*C-.076*W);
function hex(g,h,x,y,m){ // x,y v bodech obrazovky, m měřítko
  const i=h[11],v=Math.max(h[2],h[3])*m;let r=0;
  if(!stop){x+=Math.sin(cas*i.f+i.p)*i.a*m;y+=Math.cos(cas*i.g+i.o)*i.a*m;r=Math.sin(cas*i.g+i.p)*.05}
  if(x<-v||y<-v||x>W+v||y>H+v)return;
  const c=Math.cos(r)*m*D,n=Math.sin(r)*m*D;g.setTransform(c,n,-n,c,x*D,y*D);
  g.drawImage(...h[12]);
}
function nebe(r){
  const zn=(r?za:uv).zn,u=Math.max(hladce(r),1-hladce(clamp(y/(H*.8))));
  const g=cF.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.clearRect(0,0,cF.width,cF.height);
  if(atlas)return;
  // mezi úvodem a údolím se šestiúhelníky rozestoupí a zesvětlají, aby se text dobře četl
  const ven=1-u,uzky=W<700,bok=ven*(uzky?150:110),d=stop?0:Math.min(y,Math.max(0,vrch-H))/S;
  // v úvodu a v závěru jsou šestiúhelníky na místech z předlohy, aby za logem zůstalo volno; na výšku i v měřítku obrazu
  const v=u,C=zn[3],naVysku=W<H,Z=naVysku?S+(C-S)*v:S,m=Z*D,kraj=posun+(naVysku?Math.max(0,W/2/C-720)-posun:0)*v+bok;
  const ky=naVysku?1+(Math.min(1,(zn[4]/C+900)/1270)-1)*v:1,zpet=(o,p)=>{o%=p;return o+((o>p/2?p:0)-o)*v};
  g.globalAlpha=1-ven*(uzky?.35:.1);
  for(let k=0;k<3;k++){
    const o=skvrny[k];
    if(o.naturalWidth)for(const sd of [-1,1])for(const kus of [0,1,2,3]){ // každý druhý kus je zrcadlově, aby na sebe skvrny navazovaly
      const zx=sd<0?0:720,yy=-zpet(d*[.05,.08,.12][k],2580)+kus*1290,ot=kus%2;if(yy*Z>H||yy<-1290)continue;
      g.setTransform(m,0,0,ot?-m:m,(W/2/Z-720+sd*kraj+zx)*m,(yy+ot*1290)*m);g.drawImage(o,zx,0,720,1290,0,0,720,1290)}
    for(const h of HX){if(h[8]!==k||h[7]>1200)continue;
      const u=h[9],yy=((h[7]+170-zpet(d*[.06,.1,.16][k]*(.3+1.4*u),P))%P+P)%P-170;
      hex(g,h,W/2+(h[6]-720+(h[6]<720?-1:1)*kraj)*Z,yy*Z*ky,Z)}
  }
  g.globalAlpha=1;
}
// jak moc je údolí vidět, 0 až 1: v úvodu celé, při čtení zajede pod okraj, v závěru zase vyjede
const videt=()=>Math.max(1-hladce(clamp(y/Math.min(H*1.2,(vrch-H)*.9))),hladce(clamp(((y+H-vrch)/H-.05)/1.55)));
let prazdno=false;
// tenké linky sítě se pro závěr překreslí z vektoru jednou, přesně ve velikosti, v jaké jsou vidět
const sitP=i=>{const v=Math.ceil(1060*za.zn[2]*D);if(i.naturalWidth&&i.sirka!==v){const c=i.platno||(i.platno=document.createElement('canvas'));i.sirka=c.width=v;c.height=Math.ceil(v*920/1060);c.getContext('2d').drawImage(i,0,0,c.width,c.height)}return i.platno};
function krajina(r,dt){
  const v=videt(),q=stop?0:y/H;otoc(dt,q);
  if(!v){ // schované údolí se nekreslí
    if(!prazdno)for(const c of [cB,cN]){const g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height)}
    prazdno=true;return}
  prazdno=false;
  const o=r?za:uv,zn=o.zn,z=v,C=o.C*(stop?1:.8+.2*v),mb=1+z*.12;
  // schované údolí leží celé pod okrajem; kopce a ornament zajíždějí o něco rychleji než svah
  const dal=(1-v)*.5*C,py0=o.spodek-o.d*o.C+(1-v)*(H-o.spodek+o.d*o.C+600*C);
  const X0=levy(C),Y0=py0-1790*C;let g=cB.getContext('2d');
  g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.clearRect(0,0,cB.width,cB.height);
  // souřadnice obrazu 1440 × 2036, zvětšené m-krát kolem bodu 640, py a posunuté o dy
  const Y1=Y0+560*dal,vrstva=(m,py,dy)=>g.setTransform(C*m*D,0,0,C*m*D,D*(X0+C*640*(1-m)),D*(Y0+C*(dy+py*(1-m))));
  kopce.forEach(([b,o],i)=>{vrstva(1+z*i*.02,1700,(380-i*40)*dal/C);g.fillStyle=b[R.kopce];siroko(g,1+z*i*.02,X0,C,()=>g.fill(o))});
  // hory jsou jako v předloze mírně průhledné: krytí 70 %, v noci 92 %, prosvítají jimi šestiúhelníky na obloze
  g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='destination-in';g.fillStyle=`rgba(0,0,0,${R.hory})`;g.fillRect(0,0,cB.width,cB.height);g.globalCompositeOperation='source-over';
  const mo=1+z*.04;vrstva(mo,1700,560*dal/C); // ornament se přibližuje také
  zare(g,...R.zare);
  g.globalAlpha=R.orn; // ornament je jen naznačený, nesmí přebít logo a údolí
  // světlé čáry ornamentu by v noci rušily podtitul a datum v úvodu: za textem jsou ztlumené, s rolováním se rozsvítí
  const tlum=!noc||r||H<500?0:1-hladce(clamp(y/(H*.35)));
  for(const p of polo){ornament(p);if(tlum)ztlum(p,(podDole-Y0)/C-p.y,tlum);g.drawImage(p.g.canvas,p.x,p.y,p.g.canvas.width/p.q,p.g.canvas.height/p.q)}
  g.globalAlpha=.8; // nad ornamentem jsou šestiúhelníky v předloze světlejší
  if(!atlas)for(const h of HX)if(h[7]>1200){const k=1+z*.1*h[9];hex(g,h,X0+(640+(h[6]-640)*k)*C,Y1+(1700+(h[7]-1700)*k)*C,C*k)}
  g.globalAlpha=1;
  // síť za závěrečným logem se kreslí sem; otáčené obrázky v HTML Safari zpomalovaly
  if(kz)for(const [i,sx,sy,u] of [[sitP(s2),523.5,457,-1],[sitP(s1),549,457.5,1]])if(i){
    const a=u*Math.sin(cas*.12)*.087,c=Math.cos(a)*zn[2]*D,n=Math.sin(a)*zn[2]*D;g.globalAlpha=kz;
    g.setTransform(c,n,-n,c,(zn[0]+sx*zn[2])*D,(zn[1]+sy*zn[2])*D);g.drawImage(i,-sx,-sy,1060,920)}
  g.globalAlpha=1;
  // přední svah s řekou má vlastní plátno, které leží před textem
  g=cN.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cN.width,cN.height);
  vrstva(mb,1790,0);
  if(svah.naturalWidth)siroko(g,mb,X0,C,()=>{g.drawImage(svah,-700,1300,2840,736);
    // když se na telefonu sbalí lišta prohlížeče, pod obrazem se odkryje proužek; doplní se zrcadlově
    if(Y0+C*(1790+246*mb)<H){g.save();g.transform(1,0,0,-1,0,4070);g.drawImage(svah,-700,1300,2840,736);g.restore()}});
  if(svah.naturalWidth&&Y0+1770*C<H){ // řeka se překresluje 24krát za sekundu, při rolování se čáry hemží rychleji
    const t=Math.floor((2+cas+q*1.5)*24)/24,k=t+'/'+gR.q+noc;
    if(k!==gR.k){gR.k=k;gR.setTransform(1,0,0,1,0,0);gR.clearRect(0,0,gR.canvas.width,gR.canvas.height);gR.setTransform(gR.q,0,0,gR.q,-390*gR.q,-1770*gR.q);hemzeni(gR,t)}
    g.drawImage(gR.canvas,390,1770,gR.canvas.width/gR.q,gR.canvas.height/gR.q)}
}
// kresba sahá od -700 do 2140; na širokých obrazovkách na ni po stranách naváže zrcadlově
function siroko(g,m,X0,C,kresli){
  const x=X0+C*640*(1-m);
  for(const [chybi,o] of [[x-700*C*m>0,-1398],[x+2140*C*m<W,4278]])if(chybi){g.save();g.transform(-1,0,0,1,o,0);kresli();g.restore()}
  kresli();
}
function zare(g,cx,cy,rx,ry,b,a0,a1){ // rozpitá světlá elipsa
  g.save();g.transform(rx,0,0,ry,cx,cy);
  const p=g.createRadialGradient(0,0,0,0,0,1);p.addColorStop(0,`rgba(${b},${a0})`);p.addColorStop(.55,`rgba(${b},${a1})`);p.addColorStop(1,`rgba(${b},0)`);
  g.fillStyle=p;g.fillRect(-1,-1,2,2);g.restore();
}
// kruhy ornamentu se pořád pomalu otáčejí, každý jinak rychle a střídavě proti sobě; rolování je trochu popožene
const uhel=[0,0,0,0];let qMin=null;
function otoc(dt,q){
  if(stop)return;
  const dq=qMin===null?0:q-qMin;qMin=q;
  for(let k=0;k<4;k++)uhel[k]=(uhel[k]+dq*[-21,27,-33,44][k]+dt*[-1.6,2.2,-2.8,3.6][k])%360;
}
function ztlum(p,d,k){ // po ornamentu zůstává v plátně nastavené destination-in
  if(d<=0)return;const g=p.g,m=g.createLinearGradient(0,d-30,0,d+70);m.addColorStop(0,`rgba(0,0,0,${1-.8*k})`);m.addColorStop(1,'#000');
  g.fillStyle=m;g.fillRect(0,0,p.w+1,p.h+1);
}
function ornament(p){
  const g=p.g,r=p.w/2;g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.clearRect(0,0,g.canvas.width,g.canvas.height);
  for(const k of p.o){if(!ornP[k])continue;
    g.setTransform(p.q,0,0,p.q,r*p.q,r*p.q);g.rotate(uhel[k]*Math.PI/180);g.drawImage(ornP[k],-r,-r,p.w,p.w)}
  g.setTransform(p.q,0,0,p.q,0,0);g.globalCompositeOperation='destination-in';
  const m=g.createLinearGradient(0,0,0,p.h);for(const [y,a] of p.m)m.addColorStop(y/p.h,`rgba(0,0,0,${a})`);
  g.fillStyle=m;g.fillRect(0,0,p.w+1,p.h+1);
}
// dvojitý tep: dva údery a pauza, cyklus 0,9 s
const tep=t=>{t%=.915;const s=(a,b,x,z)=>a+(b-a)*(.5-.5*Math.cos(Math.PI*x/z));
  return t<.08?s(0,.012,t,.08):t<.19?s(.012,0,t-.08,.11):t<.265?s(0,.008,t-.19,.075):t<.465?s(.008,0,t-.265,.2):0};
// dech: pomalý nádech a delší výdech, cyklus 6 s, logo se zvětší nejvýš o 2,2 %; při rolování se k němu přidá tep
const dech=t=>{t%=6;return .022*hladce(t<2.5?t/2.5:1-(t-2.5)/3.5)};
const puls=()=>`scale(${1+dech(cas)+tep(cas)*beh})`;
function uvod(){
  if(y>H*1.3)return;
  const a=stop?0:y/H*20;s1.style.transform=`rotate(${a+cas*.7}deg)`;s2.style.transform=`rotate(${-a-cas*.9}deg)`;
  logo.style.transform=puls();
}
function krok(dt,hned,dl=dt){ // dl = skutečná délka snímku, aby scéna dohnala rolování i na pomalém telefonu
  const cil=scrollY;y=hned||stop?cil:y+(cil-y)*(1-Math.exp(-dl*9));if(Math.abs(cil-y)<.3)y=cil;
  if(!stop){cas+=dt;const v=performance.now()-posl<260;beh+=((v?1:0)-beh)*(1-Math.exp(-dt*(v?12:4)))}
  const f=y+H-vrch,r=clamp(f/H);
  kz=clamp((f/H-.8)/.3); // logo se objeví hned po datu, aby v závěru nebylo prázdno
  nebe(r);krajina(r,dt);uvod();napis.style.opacity=clamp((r-.55)/.35);
  znak.style.opacity=kz;if(kz)znak.style.transform=puls();
}
let t0=0,id=0;
const smycka=t=>{const dl=Math.max(0,(t-t0)/1000),dt=Math.min(.06,dl);id=requestAnimationFrame(smycka);
  if(t-posl>400&&Math.abs(scrollY-y)<.3&&(lichy=!lichy))return; // v klidu stačí polovina snímků, šetří baterii
  t0=t;krok(dt,0,dl)};
const spust=()=>{cancelAnimationFrame(id);if(stop)krok(0,1);else{t0=performance.now();id=requestAnimationFrame(smycka)}};
// lišta je bez podkladu: co pod ni při rolování vjede, plynule zmizí, aby se texty nekřížily s menu
let bloky=[];
const zmerBloky=()=>{bloky=[...document.querySelectorAll('.uvod>*,.pribeh>*,.pruvodce>*,.dvojice>div>*,.aktuality>h2,.aktuality article>*,.kontakt>*')].map(e=>{const r=e.getBoundingClientRect();return{e,t:r.top+scrollY,v:r.height,m:e.style.maskImage||''}})};
function mizeni(){
  for(const b of bloky){const t=b.t-scrollY,d=Math.min(84,b.t),m=t<d&&t+b.v>0?`linear-gradient(transparent ${Math.round(d-38-t)}px,#000 ${Math.round(d-t)}px)`:'';
    if(m!==b.m){b.m=m;b.e.style.webkitMaskImage=b.e.style.maskImage=m}}
}
const menu=$('.menu'),hlava=$('.hlava'),patka=$('.pata'),lista=()=>{
  hlava.classList.toggle('videt',scrollY>6||menu.open);
  patka.classList.toggle('videt',document.documentElement.scrollHeight-innerHeight-scrollY<8); // patička naběhne až na úplném konci
};
addEventListener('resize',()=>lista());
addEventListener('scroll',()=>{lista();mizeni();posl=performance.now();if(stop)krok(0,1)},{passive:true});
let w0=0,h0=0;
new ResizeObserver(()=>{if(innerWidth!==w0||document.body.offsetHeight!==h0){w0=innerWidth;h0=document.body.offsetHeight;rozmer();krok(0,1)}}).observe(document.body);
addEventListener('resize',()=>{rozmer();krok(0,1)});

const klid=$('.klid');klid.hidden=false;menu.addEventListener('toggle',lista);lista();
const popis=()=>{klid.setAttribute('aria-label',stop?klid.dataset.play:klid.dataset.pause);klid.title=klid.getAttribute('aria-label');klid.querySelector('path').setAttribute('d',stop?'M5 3l12 7-12 7z':'M5 3h3.5v14H5zM11.5 3H15v14h-3.5z')};
klid.onclick=()=>{stop=!stop;popis();umisti();spust()};

// přepínač den / noc: nové obrázky se nejdřív načtou a pak se vše vymění naráz, stránka zůstane na místě
const rezim=$('.rezim'),jazyk=$('.jazyk'),barva=$('meta[name=theme-color]'),kresby=[...document.images].map(i=>[i,i.getAttribute('src').slice(A.length)]);
const vzhled=()=>{
  koren.classList.toggle('noc',noc);barva.content=noc?'#14291f':'#feedcd';
  for(const [i,n] of kresby)if(i.getAttribute('src')!==cesta(n,noc))i.src=cesta(n,noc);
  rezim.setAttribute('aria-label',noc?rezim.dataset.den:rezim.dataset.noc);rezim.title=rezim.getAttribute('aria-label');
  let ulozeno=0;try{ulozeno=localStorage.getItem('hadaya-rezim')===(noc?'noc':'den')}catch(e){}
  jazyk.search=noc&&!ulozeno?'?noc':''; // kde si prohlížeč volbu nepamatuje, přenese ji do druhého jazyka odkaz
};
for(const i of [s1,s2])i.addEventListener('load',()=>{i.sirka=0;krok(0,1)});
let meni=false;
rezim.hidden=false;rezim.onclick=async()=>{
  if(meni)return;meni=true;const v=!noc,n=sada(v);
  await Promise.race([Promise.all([n.atlas,n.svah,...n.skvrny,...kresby.map(k=>nahraj(k[1],v))].map(i=>i.hotov)),new Promise(r=>setTimeout(r,6000))]);
  noc=v;R=noc?NOC:DEN;try{localStorage.setItem('hadaya-rezim',noc?'noc':'den')}catch(e){}
  for(const i of [svah,...skvrny]){i.onload=i.onerror=null;i.src='data:,'} // staré obrázky hned uvolnit z paměti
  ({atlas,svah,skvrny}=n);const a=atlas;a.hotov.then(()=>{a.hotovo=true;if(atlas===a)rozrez()});
  vzhled();krok(0,1);meni=false};
vzhled();
menu.querySelectorAll('nav a').forEach(a=>a.addEventListener('click',()=>menu.open=false));
addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){menu.open=false;menu.firstElementChild.focus()}});
addEventListener('click',e=>{if(!menu.contains(e.target))menu.open=false});
rozmer();popis();spust();
document.fonts&&document.fonts.ready.then(()=>{rozmer();krok(0,1)});
}
