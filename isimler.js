// Giriş yapanların isimleri: tarayıcıda şifrelenir, birkaç açık Nostr sunucusuna yazılır.
// Yalnızca liste şifresi olan kişi okuyabilir.
import {schnorr,utils,etc} from './imza.js';
import A from './ayar.js';
const SUNUCULAR=['wss://nos.lol','wss://relay.primal.net','wss://nostr.mom','wss://offchain.pub','wss://relay.snort.social'];
const TUR=30078,yazi=new TextEncoder(),c=crypto.subtle;
const coz=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0)),kod=b=>btoa(String.fromCharCode(...new Uint8Array(b)));

function baglan(url,ac,mesaj,sure=9000){
  return new Promise(bit=>{let w;const son=v=>{clearTimeout(z);try{w.close()}catch(e){}bit(v)},z=setTimeout(()=>son(false),sure);
    try{w=new WebSocket(url)}catch(e){return son(false)}
    w.onopen=()=>w.send(JSON.stringify(ac));w.onerror=()=>son(false);
    w.onmessage=m=>{try{const r=mesaj(JSON.parse(m.data));if(r!==undefined)son(r)}catch(e){}}});
}
// anahtar: bu kişinin bu cihazdaki kalıcı anahtarı; aynı kişi yeniden girince kaydı çoğalmaz
export const yeniAnahtar=()=>etc.bytesToHex(utils.randomSecretKey());
export async function isimYaz(ad,anahtar){
  const k=await c.importKey('spki',coz(A.acik),{name:'RSA-OAEP',hash:'SHA-256'},false,['encrypt']);
  const sk=etc.hexToBytes(anahtar),e={pubkey:etc.bytesToHex(schnorr.getPublicKey(sk)),created_at:Math.floor(Date.now()/1000),kind:TUR,
    tags:[['d',A.etiket],['t',A.etiket]],content:kod(await c.encrypt({name:'RSA-OAEP'},k,yazi.encode(ad)))};
  e.id=etc.bytesToHex(new Uint8Array(await c.digest('SHA-256',yazi.encode(JSON.stringify([0,e.pubkey,e.created_at,e.kind,e.tags,e.content])))));
  e.sig=etc.bytesToHex(await schnorr.signAsync(etc.hexToBytes(e.id),sk));
  const r=await Promise.all(SUNUCULAR.map(u=>baglan(u,['EVENT',e],d=>d[0]==='OK'?d[2]===true:undefined)));
  return r.filter(Boolean).length;
}
export async function isimOku(sifre){
  let ozel;
  try{
    const p=await c.importKey('raw',yazi.encode(sifre),'PBKDF2',false,['deriveKey']);
    const a=await c.deriveKey({name:'PBKDF2',salt:coz(A.tuz),iterations:A.tur,hash:'SHA-256'},p,{name:'AES-GCM',length:256},false,['decrypt']);
    ozel=await c.importKey('pkcs8',await c.decrypt({name:'AES-GCM',iv:coz(A.iv)},a,coz(A.ozel)),{name:'RSA-OAEP',hash:'SHA-256'},false,['decrypt']);
  }catch(e){throw new Error('sifre')}
  const olay=new Map();
  const r=await Promise.all(SUNUCULAR.map(u=>baglan(u,['REQ','liste',{kinds:[TUR],'#t':[A.etiket],limit:500}],d=>{if(d[0]==='EVENT')olay.set(d[2].id,d[2].content);else if(d[0]==='EOSE')return true;else if(d[0]==='CLOSED')return false})));
  if(!r.some(Boolean))throw new Error('ag');
  const ad=new Map();
  for(const x of olay.values())try{const s=new TextDecoder().decode(await c.decrypt({name:'RSA-OAEP'},ozel,coz(x))).slice(0,61);ad.set(s.toLocaleLowerCase('tr'),s)}catch(e){}
  return [...ad.values()].sort((a,b)=>a.localeCompare(b,'tr'));
}
