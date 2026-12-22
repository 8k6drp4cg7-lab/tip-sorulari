import {isimYaz,isimOku,yeniAnahtar} from './isimler.js';
{
const $=i=>document.getElementById(i),N=20,H='ABCDE',ON='2e:';
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const A64='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const kod=n=>A64[n>>6]+A64[n&63],coz2=s=>A64.indexOf(s[0])*64+A64.indexOf(s[1]);
const ac=s=>(s.match(/../g)||[]).map(coz2),kapa=a=>a.map(kod).join('');
const oku=k=>{try{return localStorage.getItem(ON+k)}catch(e){return null}},yazL=(k,v)=>{try{localStorage.setItem(ON+k,v)}catch(e){}};
// asked: sorulan soru numaraları; cur: açık test [[no, şık sırası, cevap]], tek: tekrar turu; gec: biten testler
const bos=()=>({v:2,t:0,tur:1,asked:'',cur:null,coz:0,dog:0,gec:[]});
const gecerli=s=>s&&s.v===2&&typeof s.asked==='string'&&Array.isArray(s.gec);
let ANA=[],Q=[],by={},K=null,havuz=0,duzen=null,S=bos(),ad='',view='';
const anahtar=a=>a.toLocaleLowerCase('tr');
const karis=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const sira=()=>karis([0,1,2,3,4]).join('');

// K: kişinin kendi soruları. n: sıradaki numara (2000-4095), hav: kendi havuzları, q: sorular (h: havuz, 0 = ana havuz)
const kendiBos=()=>({n:2000,hav:[],q:[]});
const durumAnahtari=()=>'s:'+anahtar(ad)+(havuz?':'+havuz:'');
function kendiYaz(){try{localStorage.setItem(ON+'q:'+anahtar(ad),JSON.stringify(K));return true}catch(e){return false}}
function kendiOku(){try{const k=JSON.parse(oku('q:'+anahtar(ad)));if(k&&Array.isArray(k.q)&&Array.isArray(k.hav))return k}catch(e){}return kendiBos()}
function havuzKur(h){
  havuz=K.hav.some(x=>x.i===h)?h:0;yazL('h:'+anahtar(ad),String(havuz));
  const adi=i=>i?K.hav.find(x=>x.i===i).ad:'Kendi sorularım';
  Q=(havuz?[]:ANA).concat(K.q.filter(q=>q.h===havuz).map(q=>({...q,c:adi(q.h)})));
  by={};Q.forEach(q=>by[q.s]=q);
  S=bos();try{const l=JSON.parse(oku(durumAnahtari()));if(gecerli(l))S=temizle(l)}catch(e){}
}
function kaydet(){S.t=Date.now();yazL(durumAnahtari(),JSON.stringify(S))}
async function isimGonder(){
  const kim=ad,k='k:'+anahtar(kim);let a=oku(k);if(!a){a=yeniAnahtar();yazL(k,a)}
  try{return await isimYaz(kim,a)}catch(e){return 0}
}
addEventListener('online',()=>{if(ad)isimGonder()});

function temizle(s){
  s.asked=kapa(ac(s.asked).filter(n=>by[n]));
  if(s.cur&&!s.cur.q.every(x=>by[x[0]]))s.cur=null;
  return s;
}
function girisYap(a){
  ad=a;yazL('ad',a);K=kendiOku();havuzKur(+oku('h:'+anahtar(a))||0);
  goster('home');isimGonder();
}
const boy=()=>Math.min(N,Q.length);
function yeniTest(){
  const n=boy();if(!n)return;
  const v=new Set(ac(S.asked));
  let sec=karis(Q.filter(q=>!v.has(q.s))).slice(0,n).map(q=>q.s);
  S.asked+=kapa(sec);
  if(sec.length<n){ // havuz bitti: yeni tur başlar, test tamamlanır
    const ek=karis(Q.filter(q=>!sec.includes(q.s))).slice(0,n-sec.length).map(q=>q.s);
    S.tur++;S.asked=kapa(ek);sec=sec.concat(ek);
  }
  S.cur={i:0,q:sec.map(n=>[n,sira(),-1]),tek:null};
  kaydet();goster('quiz');
}
const suren=()=>S.cur&&!S.cur.bitti;
const tur=()=>S.cur.tek||S.cur;
function goster(v){view=v;for(const i of['giris','home','quiz','son','gecmis','ekle'])$(i).hidden=i!==v;({giris:kapak,home:ana,quiz:soru,son:sonuc,gecmis,ekle})[v]();scrollTo(0,0)}
function ana(){
  const v=new Set(ac(S.asked)),k=Q.length-v.size,t=suren()&&tur();
  $('kalan').textContent=k;$('kalanyazi').textContent=`soru kaldı (toplam ${Q.length}, ${S.tur}. tur)`;
  $('basla').disabled=!Q.length;
  $('havuzlar').hidden=!K.hav.length;
  $('havuzlar').innerHTML=[{i:0,ad:'Ana havuz'},...K.hav].map(x=>`<button data-i="${x.i}" aria-pressed="${x.i===havuz}">${esc(x.ad)}</button>`).join('');
  $('basla').textContent=t?(S.cur.tek?'Yanlışları çözmeye devam et':`Teste devam et (${t.i+1}/${t.q.length})`):`${boy()} soruluk test oluştur`;
  $('bilgi').textContent=ad+(S.coz?`: ${S.coz} soru çözdün, ${S.dog} doğru (%${Math.round(100*S.dog/S.coz)}).`:', hoş geldin. Sorulan soru havuz bitene kadar bir daha gelmez.');
  $('onay').hidden=true;$('sifir').hidden=!v.size;$('gecbtn').hidden=!S.gec.length;
  $('right').innerHTML=[...new Set(Q.map(q=>q.c))].map(c=>{const d=Q.filter(q=>q.c===c);
    return `<div class="ders"><div>${esc(c)}<span>${d.filter(q=>v.has(q.s)).length} / ${d.length}</span></div><div class="kare">${d.map(q=>v.has(q.s)?'<i class="x"></i>':'<i></i>').join('')}</div></div>`}).join('');
}
function soru(){
  const c=tur(),n=c.q.length,[no,o,a]=c.q[c.i],q=by[no],bitti=a>=0,son=c.i===n-1;
  $('prog').innerHTML=c.q.map((y,i)=>`<i class="${y[2]===0?'d':y[2]>0?'y':i===c.i?'s':''}"></i>`).join('');
  $('no').textContent=`${c.i+1} / ${n}`;$('konu').textContent=(S.cur.tek?'Yanlışların tekrarı · ':'')+q.c;$('soru').textContent=q.q;
  $('sik').innerHTML=[...o].map((x,i)=>`<button data-o="${x}" ${bitti?'disabled':''} class="${bitti?(+x===0?'d':+x===a?'y':''):''}"><b>${H[i]}</b><span>${esc(q.o[x])}</span></button>`).join('');
  $('geri').innerHTML=bitti?(a===0?'Doğru':'Yanlış. Doğru cevap: '+H[o.indexOf('0')])+(q.n?`<span class="not">Not: ${esc(q.n)}</span>`:''):'';
  const y=c.q.filter(x=>x[2]>0).length;
  $('ileri').hidden=!bitti;$('ileri').textContent=!son?'Sonraki soru':y?`Yanlışlarını tekrar çöz (${y})`:'Sonucu gör';
}
function ileri(){
  const c=tur();
  if(c.i<c.q.length-1)c.i++;
  else{
    const y=c.q.filter(x=>x[2]>0);
    // Yanlışlar, hepsi doğru çözülene kadar yeniden sorulur.
    if(y.length)S.cur.tek={i:0,q:karis(y).map(x=>[x[0],sira(),-1])};
    else{S.cur.bitti=1;S.cur.tek=null;kaydet();return goster('son')}
  }
  kaydet();soru();scrollTo(0,0);
}
const yanlisHtml=l=>l.map(([no,a])=>{const q=by[no];return q?`<div class="yan"><span class="konu">${esc(q.c)}</span><p>${esc(q.q)}</p><p class="yn">İlk cevabın: ${esc(q.o[a])}</p><p class="dg">Doğru cevap: ${esc(q.o[0])}</p>${q.n?`<span class="not">Not: ${esc(q.n)}</span>`:''}</div>`:''}).join('');
function sonuc(){
  const q=S.cur.q,d=q.filter(x=>x[2]===0).length,y=q.filter(x=>x[2]>0).map(x=>[x[0],x[2]]);
  $('son').innerHTML=`<div id="skor"><div><strong>${d} / ${q.length}</strong><p>${y.length?'ilk denemede doğru, yanlışlarını da tamamladın':'hepsi doğru'}</p></div><div class="btns"><button class="go" data-y>Yeni ${boy()} soru</button><button class="ghost" data-h>Ana ekran</button></div></div>`+(y.length?'<h2>İlk denemede yanlışların</h2>'+yanlisHtml(y):'');
}
const testAc=g=>(g.d.match(/.../g)||[]).map(x=>[coz2(x),+x[2]]);
const tarih=t=>new Date(t).toLocaleString('tr-TR',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'});
function gecmis(){
  $('gecmis').innerHTML='<div class="ust"><h2>Çözdüğüm testler</h2><button class="ghost" data-h>Ana ekran</button></div>'+[...S.gec].reverse().map(g=>{const l=testAc(g),y=l.filter(x=>x[1]>0);
    return `<details><summary>${esc(tarih(g.t))}<span>${l.length-y.length} / ${l.length}</span></summary>${y.length?yanlisHtml(y):'<p>Bu testte yanlışın yok.</p>'}</details>`}).join('');
}
function kapak(){const p=(oku('ad')||'').split(' ');$('soyad').value=p.length>1?p.pop():'';$('ad').value=p.join(' ');$('sifre').value='';$('lmsg').textContent='';$('isimler').hidden=true;$('isimler').innerHTML=''}

$('esik').innerHTML=[...H].map((x,i)=>`<div><input type="radio" name="edogru" value="${i}" aria-label="${x} doğru" ${i?'':'checked'}><input type="text" id="e${i}" maxlength="250" placeholder="${x} şıkkı" aria-label="${x} şıkkı" required></div>`).join('');
const eSik=()=>[0,1,2,3,4].map(i=>$('e'+i));
function eTemizle(){duzen=null;$('esoru').value=$('enot').value='';eSik().forEach(x=>x.value='');document.querySelector('[name=edogru]').checked=true;$('esec').hidden=true;$('ebas').textContent='Soru ekle';$('eana').textContent='Ana havuza ekle'}
function ekle(){
  $('eyeni').textContent=K.hav.length?'Kendi havuzuma ekle':'Yeni havuz oluştur';
  $('evar').hidden=!K.hav.length;$('evar').innerHTML=K.hav.map(x=>`<button type="button" class="ghost" data-i="${x.i}">${esc(x.ad)}</button>`).join('');
  $('eliste').innerHTML=[{i:0,ad:'Ana havuza eklediklerim'},...K.hav].map(x=>{const l=K.q.filter(q=>q.h===x.i);
    return l.length?`<h2>${esc(x.ad)} (${l.length})</h2>`+l.map(q=>`<div class="yan"><p>${esc(q.q)}</p><p class="dg">Doğru cevap: ${esc(q.o[0])}</p><div class="btns" style="margin-top:10px"><button class="ghost" data-d="${q.s}">Düzenle</button><button class="ghost" data-x="${q.s}">Sil</button></div></div>`).join(''):''}).join('');
}
function soruKaydet(h,yeniAd){
  const v=x=>x.value.trim(),q=v($('esoru')),o=eSik().map(v),d=+document.querySelector('[name=edogru]:checked').value;
  const hata=m=>{$('emsg').textContent=m};
  if(!q||o.some(x=>!x))return hata('Soruyu ve 5 şıkkın hepsini doldur.');
  if(new Set(o.map(anahtar)).size<5)return hata('Aynı şık iki kez yazılmış.');
  const eski=JSON.stringify(K);
  if(yeniAd){const e=K.hav.find(x=>anahtar(x.ad)===anahtar(yeniAd));h=e?e.i:Math.max(0,...K.hav.map(x=>x.i),K.son||0)+1;if(!e){K.hav.push({i:h,ad:yeniAd});K.son=h}}
  if(duzen===null&&K.n>4095){K=JSON.parse(eski);return hata('En fazla soru sayısına ulaştın.')}
  const y={s:duzen===null?K.n++:duzen,h,q,o:[o[d],...o.filter((x,i)=>i!==d)]},n=v($('enot'));if(n)y.n=n;
  const i=K.q.findIndex(x=>x.s===y.s);if(i<0)K.q.push(y);else K.q[i]=y;
  bosHavuzSil();
  if(!kendiYaz()){K=JSON.parse(eski);return hata('Kaydedilemedi: cihazda yer yok ya da gizli sekmedesin.')}
  const m=duzen===null?'Soru eklendi: ':'Soru kaydedildi: ',adi=h?K.hav.find(x=>x.i===h).ad:'Ana havuz';
  havuzKur(havuz);eTemizle();ekle();hata(m+adi);$('ehad').value='';$('esoru').focus();
}
function bosHavuzSil(){K.hav=K.hav.filter(x=>K.q.some(q=>q.h===x.i)||(yazL('s:'+anahtar(ad)+':'+x.i,''),false))}
$('eform').addEventListener('input',()=>{$('emsg').textContent=''});
$('eklebtn').onclick=()=>{eTemizle();$('emsg').textContent='';goster('ekle')};
$('eana').onclick=()=>soruKaydet(0);
$('eyeni').onclick=()=>{$('esec').hidden=!$('esec').hidden;if(!$('esec').hidden&&!K.hav.length)$('ehad').focus()};
$('evar').onclick=e=>{const b=e.target.closest('button');if(b)soruKaydet(+b.dataset.i)};
$('eol').onclick=()=>{const a=$('ehad').value.trim().replace(/\s+/g,' ');if(a)soruKaydet(0,a);else $('emsg').textContent='Havuza bir ad yaz.'};
$('eliste').onclick=e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.d){const q=K.q.find(x=>x.s===+b.dataset.d);eTemizle();duzen=q.s;$('esoru').value=q.q;$('enot').value=q.n||'';eSik().forEach((x,i)=>x.value=q.o[i]);
    $('ebas').textContent='Soruyu düzenle';$('eana').textContent='Ana havuza kaydet';$('eyeni').textContent='Kendi havuzuma kaydet';$('emsg').textContent='';scrollTo(0,0)}
  else if(!b.dataset.emin){b.dataset.emin=1;b.textContent='Silinsin mi? Tekrar bas'}
  else{const n=+b.dataset.x;K.q=K.q.filter(x=>x.s!==n);if(duzen===n)eTemizle();bosHavuzSil();kendiYaz();havuzKur(havuz);ekle()}};
$('havuzlar').onclick=e=>{const b=e.target.closest('button');if(b){havuzKur(+b.dataset.i);ana()}};
$('gform').onsubmit=e=>{e.preventDefault();const t=i=>$(i).value.trim().replace(/\s+/g,' '),a=t('ad'),s=t('soyad');if(a&&s&&ANA.length)girisYap(a+' '+s)};
$('basla').onclick=()=>suren()?goster('quiz'):yeniTest();
$('cik').onclick=()=>goster('home');
$('gecbtn').onclick=()=>goster('gecmis');

$('kisi').onclick=()=>goster('giris');
$('sik').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;
  const c=tur(),x=c.q[c.i];if(x[2]>=0)return;x[2]=+b.dataset.o;
  if(!S.cur.tek){S.coz++;if(x[2]===0)S.dog++;
    if(c.i===c.q.length-1)S.gec=[...S.gec,{t:Date.now(),d:c.q.map(y=>kod(y[0])+y[2]).join('')}].slice(-60)}
  kaydet();soru()};
$('ileri').onclick=ileri;
for(const i of['son','gecmis','ekle'])$(i).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if('y'in b.dataset)yeniTest();else if('h'in b.dataset)goster('home')});
$('lform').onsubmit=async e=>{e.preventDefault();$('lmsg').textContent='Açılıyor…';$('isimler').hidden=true;
  try{const l=await isimOku($('sifre').value.trim());$('sifre').value='';
    $('lmsg').textContent=l.length?`${l.length} kişi girdi`:'Henüz kimse girmedi.';
    $('isimler').innerHTML=l.map(x=>`<li>${esc(x)}</li>`).join('');$('isimler').hidden=!l.length;
  }catch(x){$('lmsg').textContent=x.message==='sifre'?'Şifre yanlış.':'Bağlantı kurulamadı. İnterneti kontrol edip yeniden dene.'}};
$('sifir').onclick=()=>{$('sifir').hidden=true;$('onay').hidden=false};
$('hayir').onclick=ana;
$('evet').onclick=()=>{S.tur++;S.asked='';S.cur=null;kaydet();ana()};

(async()=>{
  try{const r=await fetch('sorular.json');if(!r.ok)throw 0;ANA=await r.json()}
  catch(e){$('giris').hidden=true;$('home').hidden=false;$('kalan').textContent='!';$('kalanyazi').textContent='Sorular yüklenemedi. Bağlantını kontrol edip sayfayı yenile.';return}
  goster('giris');
})();
}
