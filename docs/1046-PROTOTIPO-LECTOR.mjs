/* Prototipo de Claude (22-dic-2026) para la fila 1046: comprobado con el informe real (18 alumnos, 12 unidades, todos los totales cuadran).
   No es código de la app. Uso: node docs/1046-PROTOTIPO-LECTOR.mjs <ruta absoluta a js/lib/pdf.min.mjs> <informe.pdf> */
import fs from 'fs';
const lib=process.argv[2], f=process.argv[3];
const pdfjs=await import(lib);
pdfjs.GlobalWorkerOptions.workerSrc=lib.replace('pdf.min','pdf.worker.min');
const MESES=['septiembre','octubre','noviembre','diciembre','enero','febrero','marzo','abril','mayo','junio','total'];
const n=t=>String(t).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const d=await pdfjs.getDocument({data:new Uint8Array(fs.readFileSync(f))}).promise;
let ano='',unidad='',cols=null,filas=[];
for(let p=1;p<=d.numPages;p++){
 const pg=await d.getPage(p),v=pg.getViewport({scale:1}),c=await pg.getTextContent();
 let tr=c.items.filter(i=>i.str.trim()).map(i=>{const t=pdfjs.Util.transform(v.transform,i.transform);return{s:i.str.trim(),x:t[4],y:t[5],w:i.width,h:Math.abs(t[0])>Math.abs(t[1])}}).filter(t=>t.h);
 tr.sort((a,b)=>a.y-b.y||a.x-b.x);
 const ls=[];tr.forEach(t=>{const l=ls[ls.length-1];if(l&&Math.abs(l.y-t.y)<3)l.t.push(t);else ls.push({y:t.y,t:[t]})});
 for(const l of ls){l.t.sort((a,b)=>a.x-b.x);const txt=l.t.map(t=>t.s).join(' ');let m;
  if(m=/ano academico\s+(\d{4})\/(\d{4})/.exec(n(txt))){ano=m[1];continue}
  if(m=/^Unidad:\s*(.+)$/.exec(txt)){unidad=m[1];cols=null;continue}
  const ms=l.t.filter(t=>MESES.includes(n(t.s)));
  if(ms.length>=5){cols=ms.map(t=>({m:n(t.s),c:t.x+t.w/2}));continue}
  if(!cols||!unidad)continue;
  const nums=l.t.filter(t=>/^\d+$/.test(t.s)),nom=l.t.filter(t=>!/^\d+$/.test(t.s)&&t.x<cols[0].c-30).map(t=>t.s).join(' ');
  if(!nums.length||!nom.includes(','))continue;
  const r={nombre:nom.replace(/\s+,/g,','),unidad,meses:{}};
  nums.forEach(t=>{const x=t.x+t.w/2,k=cols.reduce((a,b)=>Math.abs(b.c-x)<Math.abs(a.c-x)?b:a);(r.meses[k.m]??={})[x<k.c?'dias':'modulos']=+t.s});
  filas.push(r)}}
let mal=0;filas.forEach(r=>{let a=0,b=0;for(const k in r.meses)if(k!=='total'){a+=r.meses[k].dias||0;b+=r.meses[k].modulos||0}if(a!==r.meses.total.dias||b!==r.meses.total.modulos)mal++});
console.log('curso',ano,'alumnos',filas.length,'totales que no cuadran',mal,'con nov',filas.filter(r=>r.meses.noviembre).length,'sep',filas.filter(r=>r.meses.septiembre).length,'unidades',new Set(filas.map(r=>r.unidad)).size);
