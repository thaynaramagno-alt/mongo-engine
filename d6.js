const L = db.getSiblingDB("lab"), a = L.artigos; a.drop();
a.createIndex({texto:"text"},{default_language:"none"});   // sem stemming: o termo fica legível no índice
a.insertOne({texto:"Falha no sensor de temperatura do A320"});
print("== grave e busque imediatamente ==");
printjson(a.find({$text:{$search:"temperatura"}},{_id:0}).toArray());
let miss=0; for(let i=0;i<500;i++){ const w="palavra"+i+"x"; a.insertOne({texto:"registro "+w}); if(a.find({$text:{$search:w}}).itcount()!==1) miss++; }
print("teste 500x (insertOne + busca logo em seguida): buscas que NÃO acharam =", miss);
const ex = a.find({$text:{$search:"temperatura"}}).explain("executionStats");
print("== plano de execução =="); printjson(ex.executionStats.executionStages);
print("totalKeysExamined =", ex.executionStats.totalKeysExamined, "| totalDocsExamined =", ex.executionStats.totalDocsExamined);
const s = L.artigos.aggregate([{$collStats:{storageStats:{}}}]).toArray()[0].storageStats;
const ix = s.indexDetails ?? L.artigos.stats({indexDetails:true}).indexDetails;
print("== tamanhos dos índices =="); printjson(s.indexSizes);
const f = u => u.replace("statistics:table:","") + ".wt";
print("TXTFILE=" + f(s.wiredTiger.uri));
print("IDXFILE=" + f(ix.texto_text.uri));
db.adminCommand({fsync:1});
print("checkpoint feito (fsync)");
