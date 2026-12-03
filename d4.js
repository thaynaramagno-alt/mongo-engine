const N = v => Number(String(v));
const L = db.getSiblingDB("lab"), c = L.limpeza; c.drop();
const MB = v => +(N(v)/1e6).toFixed(1);
function st(fase){
  const s = c.aggregate([{$collStats:{storageStats:{}}}]).toArray()[0].storageStats;
  const bm = s.wiredTiger["block-manager"];
  printjson({fase, docs:N(s.count), dataSize_MB:MB(s.size), storageSize_MB:MB(s.storageSize),
             reutilizavel_MB:MB(bm["file bytes available for reuse"]), arquivo_MB:MB(bm["file size in bytes"])});
}
let b=[]; for(let i=0;i<500000;i++){ b.push({i, aviao:"A320", temp:20+Math.random()*10, pad:"x".repeat(40)}); if(b.length==10000){c.insertMany(b);b=[]} }
db.adminCommand({fsync:1}); st("1. cheio (500k docs)");
c.deleteMany({i:{$lt:400000}}); db.adminCommand({fsync:1}); db.adminCommand({fsync:1}); st("2. após deleteMany de 80% (arquivo NÃO encolhe)");
printjson(L.runCommand({compact:"limpeza",force:true})); db.adminCommand({fsync:1}); st("3. após compact");

print("\n==== TTL: quem apaga é o TTL monitor (roda a cada 60 s) ====");
const t = L.ttl_demo; t.drop();
t.createIndex({criado:1},{expireAfterSeconds:5});
t.insertMany(Array.from({length:1000},(_,i)=>({i,criado:new Date()})));
const ttl = () => { const x=db.serverStatus().metrics.ttl; return {passes:N(x.passes), deletedDocuments:N(x.deletedDocuments)}; };
print("t=0s   docs:", t.countDocuments({}), JSON.stringify(ttl()));
for (let s=10; s<=150; s+=10){ sleep(10000); const n=t.countDocuments({}); print("t="+s+"s docs:", n, JSON.stringify(ttl())); if(n===0) break; }
