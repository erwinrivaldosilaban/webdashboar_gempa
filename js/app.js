{
const $=i=>document.getElementById(i), hemat=matchMedia('(prefers-reduced-motion:reduce)').matches;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const f=(n,d=0)=>n.toLocaleString('id-ID',{minimumFractionDigits:d,maximumFractionDigits:d});
const BLN=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'], TH=[2023,2024,2025];
const DL=['Dangkal (< 70 km)','Menengah (70–300 km)','Dalam (> 300 km)'], WM=['#e0533c','#e6a100','#2a72d4'];
const WIL=['Sumatra','Jawa','Sulawesi','Bali & Nusa Tenggara','Papua','Kalimantan','Maluku','Luar Indonesia'];
const BENTUK=['circle','rect','triangle','rectRot','star','crossRot','circle','cross'];
const kelasD=d=>d<70?0:d<=300?1:2;
const tgl=g=>`${g.hari} ${BLN[g.bln]} ${g.th}, ${g.t.slice(11).replace(':','.')} UTC`;

const alat=document.body.appendChild(document.createElement('i'));alat.hidden=true;
const w=n=>{alat.style.color=`var(--${n})`;return getComputedStyle(alat).color};
const redup=(c,a)=>{const m=c.match(/[\d.]+/g);return `rgba(${m[0]},${m[1]},${m[2]},${a})`};

const S={th:'',prov:'',dl:'',mag:5,kelas:'',mode:'tahun',sampai:35};
let G=[],grafik={},timer=null,provs=[];

const lolos=(g,lewati='')=>(lewati=='th'||!S.th||g.th==S.th)&&g.idx<=S.sampai&&(lewati=='prov'||!S.prov||g.prov==S.prov)&&(lewati=='dl'||S.dl===''||g.kd==S.dl)&&g.m>=S.mag-1e-9;

/* ---------- peta ---------- */
const peta=L.map('peta',{zoomSnap:.25,scrollWheelZoom:false,minZoom:2.5,maxZoom:9,maxBounds:[[-24,78],[20,158]],zoomControl:false});
L.control.zoom({position:'topleft',zoomInTitle:'Perbesar',zoomOutTitle:'Perkecil'}).addTo(peta);
peta.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>').addAttribution('USGS, Bird (2003), Natural Earth');
const AWAL=[[-11.5,94.5],[7,141.5]];peta.fitBounds(AWAL);
peta.on('focus',()=>peta.scrollWheelZoom.enable()).on('blur',()=>peta.scrollWheelZoom.disable());
for(const [n,z] of [['p-darat',210],['p-batas',220],['p-rapat',230],['p-lempeng',240],['p-besar',395]])peta.createPane(n).style.zIndex=z;
for(const n of ['p-batas','p-rapat','p-lempeng','p-besar'])peta.getPane(n).style.pointerEvents='none';
const lap={0:L.layerGroup(),1:L.layerGroup(),2:L.layerGroup(),besar:L.layerGroup(),rapat:L.layerGroup(),lempeng:L.layerGroup(),prov:L.layerGroup()};
const rapat=L.heatLayer([],{pane:'p-rapat',radius:26,blur:22,max:7,maxZoom:1,minOpacity:.18,gradient:{.15:'#2d9fb0',.45:'#9fe0c8',.68:'#ffd15c',.85:'#f2834b',1:'#d93b26'}});
lap.rapat.addLayer(rapat);
let darat={};
const pasang=k=>{$('l-'+k).checked?lap[k].addTo(peta):lap[k].remove()};
const sorot=()=>{for(const n in darat)darat[n].setStyle({fillColor:n==S.prov?'#a6dce6':'#fbfdfd'})};

function siapkanPeta(F){
  const pilih=k=>({type:'FeatureCollection',features:F.filter(x=>x.properties.k==k)});
  L.geoJSON(pilih('negara'),{pane:'p-darat',interactive:false,style:{stroke:false,fillColor:'#e7edf0',fillOpacity:1}}).addTo(peta);
  L.geoJSON(pilih('prov'),{pane:'p-darat',style:{stroke:false,fillColor:'#fbfdfd',fillOpacity:1},onEachFeature:(x,l)=>{const n=x.properties.n;darat[n]=l;
    l.bindTooltip(()=>`<b>${esc(n)}</b>${G.filter(g=>g.prov==n&&lolos(g,'prov')).length} gempa terdekat`,{className:'tip',sticky:true,direction:'top',offset:[0,-8]});
    l.on('click',()=>{if(provs.includes(n))pilihProv(n)})}}).addTo(peta);
  L.geoJSON(pilih('prov'),{pane:'p-batas',interactive:false,style:{color:'#86a6b2',weight:.85,opacity:.85,fill:false}}).addTo(lap.prov);
  L.geoJSON(pilih('lempeng'),{pane:'p-lempeng',interactive:false,style:x=>({color:'#2f4c58',weight:x.properties.t?1.8:1.2,opacity:.72,dashArray:x.properties.t?null:'5 5'})}).addTo(lap.lempeng);
  for(const [n,a,b] of [['Sumatra',-2.6,104.2],['Jawa',-7.25,110.2],['Kalimantan',-.6,113.8],['Sulawesi',-2.9,120.3],['Papua',-4.3,138.4],['Maluku',-3.1,129.5],['Nusa Tenggara',-11.6,118.6]])
    L.marker([a,b],{pane:'p-lempeng',interactive:false,keyboard:false,icon:L.divIcon({className:'pulau',html:n,iconSize:[120,18]})}).addTo(peta);
  for(const g of G){
    const r=(innerWidth<600?2.2:3.4)*1.85**(g.m-5), c=WM[g.kd];
    g.mk=L.circleMarker([g.lat,g.lon],{radius:r,color:'#ffffff',weight:1,fillColor:c,fillOpacity:.88,className:'titik'});
    g.mk.bindTooltip(`<b>Magnitudo ${f(g.m,1)}, kedalaman ${f(g.d)} km</b>${esc(g.place)}<br>${tgl(g)}<br>${g.luar?'Lebih dekat ke luar Indonesia':'Provinsi terdekat: '+esc(g.prov)}`,{className:'tip',direction:'top',offset:[0,-4]});
    g.mk.on('mouseover',()=>g.mk.setStyle({weight:2.5,color:'#122a32'})).on('mouseout',()=>g.mk.setStyle({weight:1,color:'#ffffff'}));
    if(g.m>=6){g.mk.on('add',()=>g.mk.bringToBack());
      g.ring=L.circleMarker([g.lat,g.lon],{pane:'p-besar',radius:r+3,color:'#122a32',weight:1.7,fill:false,interactive:false});
      if(g.m>=7)g.ring.bindTooltip('M'+f(g.m,1),{permanent:true,direction:g.lon>129&&g.m<7.5?'left':'right',offset:[g.lon>129&&g.m<7.5?-r-5:r+5,0],className:'besar',interactive:false})}
  }
  for(const k in lap)pasang(k);
}
function gambarPeta(D){
  const ada=new Set(D);
  for(const g of G){const on=ada.has(g);
    if(on!=!!g.on){g.on=on;on?lap[g.kd].addLayer(g.mk):lap[g.kd].removeLayer(g.mk);if(g.ring)on?lap.besar.addLayer(g.ring):lap.besar.removeLayer(g.ring)}}
  const titik=D.map(g=>[g.lat,g.lon,1]);
  if(peta.hasLayer(lap.rapat)&&peta.getSize().x)rapat.setLatLngs(titik);else rapat._latlngs=titik;
  sorot();
}

/* ---------- KPI naik ---------- */
const nilai={};
function hitung(id,ke,d){
  const el=$(id),dari=nilai[id]||0;nilai[id]=ke||0;cancelAnimationFrame(el.raf);
  if(ke==null){el.textContent='–';return}
  if(hemat||dari==ke){el.textContent=f(ke,d);return}
  const t0=performance.now(),lama=timer?500:1000;
  const jalan=t=>{const p=Math.min(1,Math.max(0,(t-t0)/lama)),e=1-(1-p)**3;el.textContent=f(dari+(ke-dari)*e,d);if(p<1)el.raf=requestAnimationFrame(jalan)};
  el.raf=requestAnimationFrame(jalan);
}

/* ---------- grafik ---------- */
const nilaiBar={id:'nilaiBar',afterDatasetsDraw(c){const x=c.ctx;x.save();x.font='700 12.5px Archivo,system-ui,sans-serif';x.fillStyle=w('ink');x.textBaseline='middle';
  c.getDatasetMeta(0).data.forEach((b,i)=>x.fillText(f(c.data.datasets[0].data[i]),b.x+6,b.y+1));x.restore()}};
const tengah={id:'tengah',afterDraw(c){const x=c.ctx,m=c.getDatasetMeta(0).data[0];if(!m)return;const n=c.data.datasets[0].data.reduce((s,v,i)=>s+(c.getDataVisibility(i)?v:0),0);
  x.save();x.textAlign='center';x.fillStyle=w('ink');x.font='800 36px Archivo,system-ui,sans-serif';x.fillText(f(n),m.x,m.y+6);x.font='600 13px Archivo,system-ui,sans-serif';x.fillStyle=w('ink2');x.fillText('gempa',m.x,m.y+26);x.restore()}};

function buatGrafik(){
  const C=Chart.defaults;C.font.family='Archivo,system-ui,sans-serif';C.font.size=13;C.maintainAspectRatio=false;C.animation.duration=hemat?0:950;
  Object.assign(C.plugins.tooltip,{backgroundColor:'#122a32',titleColor:'#ffd066',bodyColor:'#fff',padding:10,cornerRadius:7,boxPadding:5,usePointStyle:true});
  Object.assign(C.plugins.legend.labels,{usePointStyle:true,pointStyleWidth:12,boxHeight:8,padding:14});
  const sb=(t,o={})=>({title:{display:!!t,text:t,font:{weight:'600'}},border:{display:false},...o});
  grafik.garis=new Chart($('c-garis'),{type:'line',data:{labels:BLN,datasets:TH.map(t=>({label:String(t),data:[],borderWidth:2.4,pointStyle:['circle','rect','triangle'][t-2023],pointRadius:4,pointHoverRadius:6.5,cubicInterpolationMode:'monotone'}))},
    options:{interaction:{mode:'index',intersect:false},scales:{y:sb('Jumlah gempa',{beginAtZero:true,ticks:{precision:0}}),x:sb('',{grid:{display:false}})},plugins:{legend:{position:'top',align:'start'},tooltip:{callbacks:{title:i=>i[0]?.label,label:i=>` ${i.dataset.label}: ${i.raw} gempa`}}}}});
  grafik.donat=new Chart($('c-donat'),{type:'doughnut',plugins:[tengah],data:{labels:DL,datasets:[{data:[],borderWidth:3,hoverOffset:8}]},
    options:{cutout:'62%',layout:{padding:6},plugins:{legend:{position:'bottom',labels:{generateLabels:c=>{const d=c.data.datasets[0],n=d.data.reduce((a,b)=>a+b,0);
      return DL.map((l,i)=>({text:`${l}: ${n?f(d.data[i]/n*100,1):0}%`,fillStyle:d.backgroundColor?.[i],strokeStyle:'transparent',fontColor:w('ink2'),hidden:!c.getDataVisibility(i),index:i,pointStyle:'circle'}))}}},
      tooltip:{callbacks:{label:i=>{const n=i.dataset.data.reduce((a,b)=>a+b,0);return ` ${f(i.raw)} gempa, ${n?f(i.raw/n*100,1):0}%`}}}}}});
  grafik.bar=new Chart($('c-bar'),{type:'bar',plugins:[nilaiBar],data:{labels:[],datasets:[{data:[],barThickness:16,borderRadius:{topRight:5,bottomRight:5},borderSkipped:'start'}]},
    options:{indexAxis:'y',layout:{padding:{right:36}},scales:{x:sb('',{position:'top',beginAtZero:true,ticks:{precision:0,maxTicksLimit:6}}),y:sb('',{grid:{display:false},ticks:{autoSkip:false,callback(v){const s=this.getLabelForValue(v);return s=='Daerah Istimewa Yogyakarta'?'DI Yogyakarta':s}}})},
      interaction:{mode:'y',intersect:false},
      onHover:(e,a)=>{e.native.target.style.cursor=a.length?'pointer':'default'},onClick:(e,a,c)=>{if(a.length)pilihProv(c.data.labels[a[0].index])},
      plugins:{legend:{display:false},tooltip:{callbacks:{label:i=>` ${f(i.raw)} gempa`,footer:()=>'Klik untuk rincian'}}}}});
  grafik.sebar=new Chart($('c-sebar'),{type:'scatter',data:{datasets:WIL.map((n,i)=>({label:n,data:[],pointStyle:BENTUK[i],pointRadius:4.8,pointHoverRadius:8,borderWidth:1.6}))},
    options:{scales:{x:sb('Magnitudo',{min:4.9,max:7.7,ticks:{stepSize:.5,includeBounds:false,callback:v=>f(v,1)},afterBuildTicks:a=>{a.ticks=[5,5.5,6,6.5,7,7.5].map(value=>({value}))}}),y:sb('Kedalaman (km)',{reverse:true,min:-18,max:700,afterBuildTicks:a=>{a.ticks=[0,100,200,300,400,500,600,700].map(value=>({value}))}})},
      plugins:{legend:{position:'top',align:'start'},tooltip:{callbacks:{label:i=>[`Magnitudo ${f(i.raw.x,1)}, kedalaman ${f(i.raw.y)} km`,i.raw.g.place,tgl(i.raw.g)]}}}}});
  warnai();
}
function warnai(){
  const C=Chart.defaults;C.color=w('ink2');C.borderColor=w('grid');
  for(const c of Object.values(grafik)){c.options.color=w('ink2');for(const s of Object.values(c.options.scales||{})){s.ticks.color=w('ink2');s.title.color=w('ink2');s.grid.color=w('grid')}
    if(c.options.plugins.legend?.labels)c.options.plugins.legend.labels.color=w('ink2')}
  grafik.sebar.data.datasets.forEach((d,i)=>{const c=w('w'+(i+1));d.borderColor=c;d.backgroundColor=redup(c,.45)});
  grafik.donat.data.datasets[0].borderColor='#ffffff';
}
function gambarGrafik(D){
  const lama=hemat?0:timer?(S.mode=='bulan'?350:750):850;
  const cocokBulan=G.filter(g=>lolos(g,'th'));
  grafik.garis.data.datasets.forEach((d,i)=>{const a=Array(12).fill(0);for(const g of cocokBulan)if(g.th==TH[i])a[g.bln]++;
    d.data=a.map((v,b)=>i*12+b<=S.sampai?v:null);
    const c=w('y'+(i+1)),pudar=S.th&&S.th!=TH[i];d.borderColor=d.pointBackgroundColor=d.pointBorderColor=d.backgroundColor=pudar?redup(c,.2):c;d.borderWidth=S.th&&!pudar?3.2:2.4});
  const dn=[0,0,0];for(const g of G)if(lolos(g,'dl'))dn[g.kd]++;
  const ds=grafik.donat.data.datasets[0];ds.data=dn;ds.backgroundColor=[1,2,3].map(i=>S.dl!==''&&S.dl!=i-1?redup(w('d'+i),.26):w('d'+i));
  const [lo,hi]=S.kelas?S.kelas.split(',').map(Number):[0,99],jml=Object.fromEntries(provs.map(p=>[p,0]));
  for(const g of G)if(lolos(g,'prov')&&g.m>=lo-1e-9&&g.m<hi-1e-9)jml[g.prov]++;
  const urut=[...provs].sort((a,b)=>jml[b]-jml[a]||a.localeCompare(b)),b=grafik.bar;
  b.data.labels=urut;b.data.datasets[0].data=urut.map(p=>jml[p]);b.data.datasets[0].backgroundColor=urut.map(p=>S.prov&&S.prov!=p?redup(w('bar'),.3):w('bar'));
  grafik.sebar.data.datasets.forEach((d,i)=>{d.data=D.filter(g=>g.wil==WIL[i]).map(g=>({x:g.m,y:g.d,g}))});
  for(const c of Object.values(grafik)){c.options.animation.duration=lama;c.update()}
}

/* ---------- rincian + gabungan ---------- */
function rinci(D){
  $('r-nama').textContent=S.prov||'Semua provinsi';$('r-tutup').hidden=!S.prov;$('r-petunjuk').hidden=!!S.prov;
  const kuat=D.reduce((a,g)=>!a||g.m>a.m?g:a,null),dlm=D.reduce((a,g)=>!a||g.d>a.d?g:a,null),semua=G.filter(g=>lolos(g,'prov')).length;
  const baris=D.length?[['Terkuat',`M${f(kuat.m,1)}, ${kuat.hari} ${BLN[kuat.bln]} ${kuat.th}`],['Terdalam',`${f(dlm.d)} km, ${dlm.hari} ${BLN[dlm.bln]} ${dlm.th}`],['M6 ke atas',`${f(D.filter(g=>g.m>=6).length)} gempa`],
    ['Per tahun',TH.map(t=>`${t}:\u00a0${D.filter(g=>g.th==t).length}`).filter((_,i)=>!S.th||S.th==TH[i]).join(', ')]]:[['Hasil','Tidak ada gempa yang cocok. Longgarkan saringan di atas.']];
  if(S.prov&&D.length)baris.unshift(['Porsi',`${f(D.length/semua*100,1)}% dari ${f(semua)} gempa`]);
  $('r-isi').replaceChildren(...baris.flatMap(([a,b])=>{const t=document.createElement('dt'),d=document.createElement('dd');t.textContent=a;d.textContent=b;return[t,d]}));
}
function render(){
  const D=G.filter(g=>lolos(g));
  gambarPeta(D);gambarGrafik(D);rinci(D);
  hitung('k-total',D.length,0);hitung('k-mag',D.length?Math.max(...D.map(g=>g.m)):null,1);hitung('k-dalam',D.length?D.reduce((a,g)=>a+g.d,0)/D.length:null,1);
  const b=S.mode=='bulan'&&S.sampai<35;
  $('cap-waktu').textContent=b?`${BLN[S.sampai%12]} ${TH[S.sampai/12|0]}`:S.th||'2023–2025';
  $('cap-jumlah').textContent=`${f(D.length)} gempa${b?' sejak Jan 2023':''}${S.prov?', '+S.prov:''}`;
  $('f-tahun').value=S.th;$('f-prov').value=S.prov;$('f-dalam').value=S.dl;$('f-mag').value=S.mag;$('o-mag').textContent='M'+f(+S.mag,1);$('kelas').value=S.kelas;$('langkah').value=S.mode;
  const r=$('gulir');r.max=S.mode=='bulan'?35:3;r.value=S.mode=='bulan'?S.sampai:S.th?TH.indexOf(+S.th):3;
  const teks=S.mode=='bulan'?(b?'sampai '+$('cap-waktu').textContent:'semua bulan'):S.th||'semua tahun';$('lbl-gulir').textContent='Garis waktu: '+teks;r.setAttribute('aria-valuetext',teks);
}
function pilihProv(n){
  S.prov=S.prov==n?'':n;render();
  const P=G.filter(g=>g.on);
  if(S.prov&&P.length)peta.flyToBounds(L.latLngBounds(P.map(g=>[g.lat,g.lon])).pad(.35),{maxZoom:6.5,duration:hemat?0:.9});else peta.flyToBounds(AWAL,{duration:hemat?0:.9});
}

/* ---------- putar ---------- */
function ikon(){$('ikon').setAttribute('d',timer?'M4 2h4v16H4zM12 2h4v16h-4z':'M4 2l14 8-14 8z');$('teks-main').textContent=timer?'Jeda':'Putar'}
function jeda(){clearInterval(timer);timer=null;ikon()}
function maju(){
  if(S.mode=='bulan'){S.sampai++;if(S.sampai>=35){S.sampai=35;jeda()}}
  else{const i=S.th?TH.indexOf(+S.th)+1:0;S.th=i<3?String(TH[i]):'';if(i>=3)jeda()}
  render();
}
$('main').onclick=()=>{
  if(timer)return jeda();
  if(S.mode=='bulan'){S.th='';if(S.sampai>=35)S.sampai=-1;timer=setInterval(maju,650)}
  else timer=setInterval(maju,2600);
  ikon();maju();
};
$('gulir').oninput=e=>{jeda();const v=+e.target.value;if(S.mode=='bulan'){S.th='';S.sampai=v}else S.th=v<3?String(TH[v]):'';render()};
$('langkah').onchange=e=>{jeda();S.mode=e.target.value;S.th='';S.sampai=35;render()};

$('saring').onsubmit=e=>e.preventDefault();
$('f-tahun').onchange=e=>{jeda();S.th=e.target.value;S.sampai=35;if(S.th)S.mode='tahun';render()};
$('f-prov').onchange=e=>{const v=e.target.value;S.prov='';pilihProv(v)};
$('f-dalam').onchange=e=>{S.dl=e.target.value;render()};
$('f-mag').oninput=e=>{S.mag=+e.target.value;render()};
$('kelas').onchange=e=>{S.kelas=e.target.value;render()};
$('r-tutup').onclick=()=>pilihProv(S.prov);
$('atur-ulang').onclick=()=>{jeda();const p=S.prov;Object.assign(S,{th:'',prov:'',dl:'',mag:5,kelas:'',sampai:35});render();if(p)peta.flyToBounds(AWAL,{duration:hemat?0:.9})};
for(const k in lap)$('l-'+k).onchange=()=>{pasang(k);if(k=='rapat'&&$('l-rapat').checked)rapat.redraw()};
if(innerWidth>=640)$('lapis').open=true;
L.DomEvent.disableClickPropagation($('lapis'));

const pengamatPeta=new ResizeObserver(()=>{peta.invalidateSize();if(!S.prov)peta.fitBounds(AWAL,{animate:false})});

const ambil=u=>fetch(u).then(r=>{if(!r.ok)throw Error(r.status);return r.json()});
async function mulai(){
  try{
    const [q,F]=await Promise.all([ambil('data/gempa.json'),ambil('data/peta.json'),document.fonts?.load('600 13px Archivo').catch(()=>0)]);
    G=q.map(g=>{const [y,m,h]=g.t.slice(0,10).split('-').map(Number);return{...g,th:y,bln:m-1,hari:h,idx:(y-2023)*12+m-1,kd:kelasD(g.d)}});
    provs=[...new Set(G.map(g=>g.prov))].sort((a,b)=>a.localeCompare(b));
    $('f-prov').append(...provs.map(p=>new Option(p,p)));
    siapkanPeta(F);buatGrafik();render();pengamatPeta.observe($('peta'));
  }catch(e){$('cap-jumlah').textContent='Data gagal dimuat. Muat ulang halaman ini.';console.error(e)}
}
mulai();
}
