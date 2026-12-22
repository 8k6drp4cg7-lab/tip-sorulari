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
let Q=[],by={},S=bos(),ad='',view='';
const anahtar=a=>a.toLocaleLowerCase('tr');
const karis=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const sira=()=>karis([0,1,2,3,4]).join('');

function kaydet(){S.t=Date.now();yazL('s:'+anahtar(ad),JSON.stringify(S))}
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
  ad=a;yazL('ad',a);S=bos();
  try{const l=JSON.parse(oku('s:'+anahtar(a)));if(gecerli(l))S=temizle(l)}catch(e){}
  goster('home');isimGonder();
}
function yeniTest(){
  const v=new Set(ac(S.asked));
  let sec=karis(Q.filter(q=>!v.has(q.s))).slice(0,N).map(q=>q.s);
  S.asked+=kapa(sec);
  if(sec.length<N){ // havuz bitti: yeni tur başlar, test 20'ye tamamlanır
    const ek=karis(Q.filter(q=>!sec.includes(q.s))).slice(0,N-sec.length).map(q=>q.s);
    S.tur++;S.asked=kapa(ek);sec=sec.concat(ek);
  }
  S.cur={i:0,q:sec.map(n=>[n,sira(),-1]),tek:null};
  kaydet();goster('quiz');
}
const suren=()=>S.cur&&!S.cur.bitti;
const tur=()=>S.cur.tek||S.cur;
function goster(v){view=v;for(const i of['giris','home','quiz','son','gecmis'])$(i).hidden=i!==v;({giris:kapak,home:ana,quiz:soru,son:sonuc,gecmis})[v]();scrollTo(0,0)}
function ana(){
  const v=new Set(ac(S.asked)),k=Q.length-v.size,t=suren()&&tur();
  $('kalan').textContent=k;$('kalanyazi').textContent=`soru kaldı (toplam ${Q.length}, ${S.tur}. tur)`;
  $('basla').disabled=false;
  $('basla').textContent=t?(S.cur.tek?'Yanlışları çözmeye devam et':`Teste devam et (${t.i+1}/${N})`):'20 soruluk test oluştur';
  $('bilgi').textContent=ad+(S.coz?`: ${S.coz} soru çözdün, ${S.dog} doğru (%${Math.round(100*S.dog/S.coz)}).`:', hoş geldin. Sorulan soru havuz bitene kadar bir daha gelmez.');
  $('onay').hidden=true;$('sifir').hidden=!v.size;$('gecbtn').hidden=!S.gec.length;
  $('right').innerHTML=[...new Set(Q.map(q=>q.c))].map(c=>{const d=Q.filter(q=>q.c===c);
    return `<div class="ders"><div>${esc(c)}<span>${d.filter(q=>v.has(q.s)).length} / ${d.length}</span></div><div class="kare">${d.map(q=>v.has(q.s)?'<i class="x"></i>':'<i></i>').join('')}</div></div>`}).join('');
}
// Her cevaptan sonra bir iltifat; liste bitmeden aynısı gelmez. {ad} yerine kişinin adı yazılır.
const OVGU={
 d:['Harikasın {ad}!','Bu beyin tam doktorluk!','Tam isabet, çok zekisin!','Hocalar seni örnek göstermeli!','Müthişsin {ad}!','Bilgin göz kamaştırıyor!','Geleceğin en iyi doktorlarından birisin!','Kusursuz! Emeğin belli oluyor.','Sen bu işi biliyorsun {ad}!','Zekâna hayran kaldım!','Bravo, ışıl ışılsın!','Bu ne hız, bu ne isabet!','Hastaların çok şanslı olacak!','Efsanesin {ad}!','Hafızan muhteşem!','Beyaz önlük sana çok yakışacak!','Çalışkanlığın her halinden belli!','Sınav senden korksun!','Nefis bir cevap, tebrikler!','Parlak bir zihnin var!','Sen bir harikasın, böyle devam!','Dr. {ad}, muhteşemsin!','Bunu herkes bilemezdi!','Kendinle gurur duymalısın!','Tıbbın yıldızı sensin!','Şahanesin {ad}!','Odaklanman kıskanılacak cinsten!','Tertemiz bilgi, tertemiz cevap!','Seninle çalışmak çok keyifli!','Sen varken kitaba gerek yok!'],
 y:['Vazgeçmemen çok değerli {ad}!','Azmin hayranlık verici!','Sen her yanlıştan daha güçlü çıkarsın!','Çabalaman bile harika!','Denemekten korkmaman çok güzel!','Bir dahakine bu soru senin {ad}!','Öğrenme isteğin paha biçilemez!','Bu soru zordu, sen daha güçlüsün!','Çok iyi gidiyorsun, bu da cebinde!','Sabrın tam bir doktor sabrı!','Senin gibi emek veren başarır!','Merakın seni çok ileri götürecek!','En iyi doktorlar da böyle öğrendi!','Pes etmeyen halin çok güzel {ad}!','Sana inanıyorum, sende bu ışık var!']};
const torba={d:[],y:[]};let ovgu='';
function iltifat(dogru){const k=dogru?'d':'y';if(!torba[k].length)torba[k]=karis(OVGU[k]);return torba[k].pop().replace('{ad}',ad.split(' ')[0])}
function soru(){
  const c=tur(),n=c.q.length,[no,o,a]=c.q[c.i],q=by[no],bitti=a>=0,son=c.i===n-1;
  $('prog').innerHTML=c.q.map((y,i)=>`<i class="${y[2]===0?'d':y[2]>0?'y':i===c.i?'s':''}"></i>`).join('');
  $('no').textContent=`${c.i+1} / ${n}`;$('konu').textContent=(S.cur.tek?'Yanlışların tekrarı · ':'')+q.c;$('soru').textContent=q.q;
  $('sik').innerHTML=[...o].map((x,i)=>`<button data-o="${x}" ${bitti?'disabled':''} class="${bitti?(+x===0?'d':+x===a?'y':''):''}"><b>${H[i]}</b><span>${esc(q.o[x])}</span></button>`).join('');
  $('geri').innerHTML=bitti?(ovgu?`<span class="iltifat">${esc(ovgu)}</span>`:'')+(a===0?'Doğru':'Yanlış. Doğru cevap: '+H[o.indexOf('0')])+(q.n?`<span class="not">Not: ${esc(q.n)}</span>`:''):'';
  const y=c.q.filter(x=>x[2]>0).length;
  $('ileri').hidden=!bitti;$('ileri').textContent=!son?'Sonraki soru':y?`Yanlışlarını tekrar çöz (${y})`:'Sonucu gör';
}
function ileri(){
  const c=tur();
  ovgu='';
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
  $('son').innerHTML=`<div id="skor"><div><strong>${d} / ${N}</strong><p>${y.length?'ilk denemede doğru, yanlışlarını da tamamladın':'hepsi doğru'}</p></div><div class="btns"><button class="go" data-y>Yeni 20 soru</button><button class="ghost" data-h>Ana ekran</button></div></div>`+(y.length?'<h2>İlk denemede yanlışların</h2>'+yanlisHtml(y):'');
}
const testAc=g=>(g.d.match(/.../g)||[]).map(x=>[coz2(x),+x[2]]);
const tarih=t=>new Date(t).toLocaleString('tr-TR',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'});
function gecmis(){
  $('gecmis').innerHTML='<div class="ust"><h2>Çözdüğüm testler</h2><button class="ghost" data-h>Ana ekran</button></div>'+[...S.gec].reverse().map(g=>{const l=testAc(g),y=l.filter(x=>x[1]>0);
    return `<details><summary>${esc(tarih(g.t))}<span>${l.length-y.length} / ${l.length}</span></summary>${y.length?yanlisHtml(y):'<p>Bu testte yanlışın yok.</p>'}</details>`}).join('');
}
function kapak(){const p=(oku('ad')||'').split(' ');$('soyad').value=p.length>1?p.pop():'';$('ad').value=p.join(' ');$('sifre').value='';$('lmsg').textContent='';$('isimler').hidden=true;$('isimler').innerHTML=''}

$('gform').onsubmit=e=>{e.preventDefault();const t=i=>$(i).value.trim().replace(/\s+/g,' '),a=t('ad'),s=t('soyad');if(a&&s&&Q.length)girisYap(a+' '+s)};
$('basla').onclick=()=>suren()?goster('quiz'):yeniTest();
$('cik').onclick=()=>goster('home');
$('gecbtn').onclick=()=>goster('gecmis');

$('kisi').onclick=()=>goster('giris');
$('sik').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;
  const c=tur(),x=c.q[c.i];if(x[2]>=0)return;x[2]=+b.dataset.o;ovgu=iltifat(x[2]===0);
  if(!S.cur.tek){S.coz++;if(x[2]===0)S.dog++;
    if(c.i===c.q.length-1)S.gec=[...S.gec,{t:Date.now(),d:c.q.map(y=>kod(y[0])+y[2]).join('')}].slice(-60)}
  kaydet();soru()};
$('ileri').onclick=ileri;
for(const i of['son','gecmis'])$(i).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if('y'in b.dataset)yeniTest();else if('h'in b.dataset)goster('home')});
$('lform').onsubmit=async e=>{e.preventDefault();$('lmsg').textContent='Açılıyor…';$('isimler').hidden=true;
  try{const l=await isimOku($('sifre').value.trim());$('sifre').value='';
    $('lmsg').textContent=l.length?`${l.length} kişi girdi`:'Henüz kimse girmedi.';
    $('isimler').innerHTML=l.map(x=>`<li>${esc(x)}</li>`).join('');$('isimler').hidden=!l.length;
  }catch(x){$('lmsg').textContent=x.message==='sifre'?'Şifre yanlış.':'Bağlantı kurulamadı. İnterneti kontrol edip yeniden dene.'}};
$('sifir').onclick=()=>{$('sifir').hidden=true;$('onay').hidden=false};
$('hayir').onclick=ana;
$('evet').onclick=()=>{S.tur++;S.asked='';S.cur=null;kaydet();ana()};

(async()=>{
  try{const r=await fetch('sorular.json');if(!r.ok)throw 0;Q=await r.json()}
  catch(e){$('giris').hidden=true;$('home').hidden=false;$('kalan').textContent='!';$('kalanyazi').textContent='Sorular yüklenemedi. Bağlantını kontrol edip sayfayı yenile.';return}
  Q.forEach(q=>by[q.s]=q);
  goster('giris');
})();
}
