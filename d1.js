const L = db.getSiblingDB("lab");
L.leituras.drop();
// sem compressão, para o dado aparecer legível no arquivo .wt
L.createCollection("leituras",{storageEngine:{wiredTiger:{configString:"block_compressor=none"}}});
L.leituras.insertOne({_id:1, aviao:"A320", hora:10, temp:27.9});
L.leituras.createIndex({aviao:1});

const d = L.leituras.findOne({_id:1});
const buf = Buffer.from(BSON.serialize(d));
print("== Documento lógico =="); printjson(d);
print("== Codificação BSON ==");
print("tamanho:", buf.length, "bytes");
print("hex:", buf.toString("hex"));
const k = buf.indexOf(Buffer.from("temp\0"));
print("campo 'temp' no offset", k, "| byte de tipo = 0x"+buf[k-1].toString(16), "(0x01 = double)");
print("valor (8 bytes little-endian) =", buf.subarray(k+5,k+13).toString("hex"), "=>", buf.readDoubleLE(k+5));
print("== RecordId (chave da B-tree da coleção) ==");
printjson(L.leituras.find().showRecordId().toArray());

const s = L.runCommand({collStats:"leituras", indexDetails:true});
const f = u => u.replace("statistics:table:","") + ".wt";
print("COLFILE=" + f(s.wiredTiger.uri));
print("IDXFILE=" + f(s.indexDetails._id_.uri));
print("AVFILE="  + f(s.indexDetails.aviao_1.uri));
db.adminCommand({fsync:1});   // checkpoint: grava as páginas nos .wt
print("checkpoint feito (fsync)");
