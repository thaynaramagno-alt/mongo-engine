const L = db.getSiblingDB("lab");
L.leituras.drop();
// sem compressão, para o dado aparecer legível no arquivo .wt
L.createCollection("leituras",{storageEngine:{wiredTiger:{configString:"block_compressor=none"}}});
L.leituras.insertOne({_id:1, aviao:"A320", hora:10, temp:27.9});
L.leituras.createIndex({aviao:1});
const d = L.leituras.findOne({_id:1});

// ---- codificação BSON feita à mão (campo a campo), para mostrar os bytes ----
const num = x => Number(String(x));
const i32 = n => [n&255,(n>>8)&255,(n>>16)&255,(n>>24)&255];
const cstr = s => [...s].map(ch=>ch.charCodeAt(0)).concat([0]);
const dbl = x => { const v = new DataView(new ArrayBuffer(8)); v.setFloat64(0,x,true); return [0,1,2,3,4,5,6,7].map(i=>v.getUint8(i)); };
const el = [];
el.push(0x10, ...cstr("_id"),   ...i32(num(d._id)));                       // int32
el.push(0x02, ...cstr("aviao"), ...i32(d.aviao.length+1), ...cstr(d.aviao)); // string
el.push(0x10, ...cstr("hora"),  ...i32(num(d.hora)));                      // int32
el.push(0x01, ...cstr("temp"),  ...dbl(num(d.temp)));                      // double
const bytes = [...i32(4+el.length+1), ...el, 0];
const hex = bytes.map(b=>b.toString(16).padStart(2,"0")).join("");

print("== Documento lógico =="); printjson(d);
print("== Codificação BSON ==");
const srvSize = L.leituras.aggregate([{$project:{_id:0,s:{$bsonSize:"$$ROOT"}}}]).toArray()[0].s;
print("tamanho (servidor, $bsonSize):", srvSize, "bytes | codificado à mão:", bytes.length, "bytes");
print("hex:", hex);
const k = hex.indexOf("74656d7000")/2;            // "temp\0"
print("campo 'temp' no offset", k, "| byte de tipo = 0x"+bytes[k-1].toString(16), "(0x01 = double)");
const raw = bytes.slice(k+5,k+13);
print("valor (8 bytes little-endian) =", raw.map(b=>b.toString(16).padStart(2,"0")).join(""), "=>", new DataView(new Uint8Array(raw).buffer).getFloat64(0,true));
print("== RecordId (chave da B-tree da coleção) ==");
printjson(L.leituras.find().showRecordId().toArray());

const s = L.leituras.aggregate([{$collStats:{storageStats:{}}}]).toArray()[0].storageStats;
const ix = s.indexDetails ?? L.leituras.stats({indexDetails:true}).indexDetails;
const f = u => u.replace("statistics:table:","") + ".wt";
print("COLFILE=" + f(s.wiredTiger.uri));
print("IDXFILE=" + f(ix._id_.uri));
print("AVFILE="  + f(ix.aviao_1.uri));
db.adminCommand({fsync:1});   // checkpoint: grava as páginas nos .wt
print("checkpoint feito (fsync)");
