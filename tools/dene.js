/* Tarayıcısız bölüm denemesi (yalnız fizik, çok hızlı):  node dene.js 31-35 [--cocuk 40] [--at 31 "30,.8;45,.9"] [--ara 31 (tek atışla neler olur haritası)] */
const fs=require('fs'),vm=require('vm'),path=require('path'),S=path.join(__dirname,'../src/');
global.window=global; global.MV={kis:(x,a,b)=>x<a?a:x>b?b:x,q:new URLSearchParams(''),olay(){},on(){},hata:e=>console.log('HATA',e&&e.message),rasgele:null,hazirlik:[],isitilacak:[]};
{const c=fs.readFileSync(S+'cekirdek.js','utf8'),m=c.match(/MV\.rasgele\s*=\s*[\s\S]*?\n(?=  \S)/);if(m)try{vm.runInThisContext(m[0])}catch(e){}}
if(!MV.rasgele)MV.rasgele=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const Y=f=>{if(fs.existsSync(S+f))vm.runInThisContext(fs.readFileSync(S+f,'utf8'),{filename:f})};
['kati.js','fizik.js'].concat([7,8,9,10,11,12].map(i=>`duz${i}.js`),['bolumler.js'],Array.from({length:12},(_,i)=>`bolum${i+1}.js`)).forEach(f=>{try{Y(f)}catch(e){console.log('YÜKLENMEDİ',f,e.message)}});
const A=process.argv.slice(2),i=A.indexOf('--at'),r=A.indexOf('--ara'),c=A.indexOf('--cocuk');
if(i>=0){const no=+A[i+1],L=A[i+2].split(';').map(x=>{const[a,g]=x.split(',').map(Number);return{aci:a,guc:g}});console.log(JSON.stringify(MV.dene(no,L),null,1).replace(/\n\s+"/g,'\n "'))}
else if(r>=0){const no=+A[r+1],v=MV.bolum(no);for(let g=1;g>=.45;g-=.1){let s=g.toFixed(2)+' ';for(let a=-15;a<=80;a+=2.5){const q=MV.dene(v,[{aci:a,guc:g}]);s+=q.kurtulan||(q.yildiz?'*':'.')}console.log(s)}console.log('sütun: açı -15…80 (2,5 adım); rakam: kurtulan sayısı; *: yalnız yıldız')}
else{const[a,b]=(A[0]||'31-60').split('-').map(Number);for(let n=a;n<=(b||a);n++){const v=MV.bolum(n);if(!v||v.no!==n){console.log(n,'YOK');continue}const d=MV.bolumDenetle(n),q=MV.dene(n),w=v.cozum3?MV.dene(v,v.cozum3):q;console.log(n,d.length?'SORUN '+d.join(' | '):'temiz',`çözüm ${q.kurtulan}/${q.kac} ${q.atis} atış, yıldız ${q.yildiz}; üç yıldız yolu ${w.yildiz}`,c>=0?JSON.stringify(MV.cocuk(n,+A[c+1]||30)):'')}}
