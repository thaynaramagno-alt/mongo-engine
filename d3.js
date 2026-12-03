const N = v => Number(String(v));
const L = db.getSiblingDB("lab"), col = L.leituras;
const hs = () => { const o={}; Object.entries(db.serverStatus().wiredTiger.cache)
  .filter(([k])=>/history store/i.test(k)).forEach(([k,v])=>o[k]=N(v)); return o; };

col.replaceOne({_id:1},{_id:1,aviao:"A320",hora:10,temp:27.9},{upsert:true});
const sA = db.getMongo().startSession(), sB = db.getMongo().startSession();
const cA = sA.getDatabase("lab").leituras, cB = sB.getDatabase("lab").leituras;

print("==== Cenário 1: leitura em snapshot (27.9 -> 28.4) ====");
sA.startTransaction({readConcern:{level:"snapshot"}});
print("A lê:", cA.findOne({_id:1}).temp);
cB.updateOne({_id:1},{$set:{temp:28.4}});
print("B gravou 28.4 e fez commit (autocommit)");
print("A lê de novo (mesma transação):", cA.findOne({_id:1}).temp, " <- continua vendo a versão antiga");
print("leitura fora da transação:", col.findOne({_id:1}).temp);
sA.commitTransaction();
print("A depois do commit:", cA.findOne({_id:1}).temp);

print("\n==== Cenário 2: dois escritores no mesmo documento ====");
sA.startTransaction(); sB.startTransaction();
cA.updateOne({_id:1},{$set:{temp:30}});
print("A gravou 30 (ainda sem commit)");
try { cB.updateOne({_id:1},{$set:{temp:31}}); print("B gravou?! (inesperado)"); }
catch(e){ print("B falhou na hora:", e.codeName, JSON.stringify(e.errorLabels ?? e.errorResponse?.errorLabels)); }
sA.commitTransaction();
try { sB.abortTransaction(); } catch(e){ print("(B já tinha sido abortada pelo servidor:", e.codeName+")"); }
print("valor final:", col.findOne({_id:1}).temp);

print("\n==== Cenário 3: onde fica a versão antiga (history store) ====");
col.updateOne({_id:1},{$set:{temp:27.9}});
sA.startTransaction({readConcern:{level:"snapshot"}});
print("A abre snapshot e lê:", cA.findOne({_id:1}).temp);
print("contadores ANTES:"); printjson(hs());
for (let i=0;i<20000;i++) col.updateOne({_id:1},{$set:{temp:28.4+i/100000}});
db.adminCommand({fsync:1});
print("B fez 20000 updates; A (snapshot aberto) ainda lê:", cA.findOne({_id:1}).temp);
print("contadores com A ABERTA (versões antigas precisam ser preservadas):"); printjson(hs());
sA.commitTransaction();
col.updateOne({_id:1},{$set:{temp:28.4}}); db.adminCommand({fsync:1}); sleep(3000);
print("contadores com A FECHADA:"); printjson(hs());
