const MODE='scan';
// requer a constante MODE ('scan' | 'idx') prefixada pelo d5.sh
const N = v => Number(String(v));
const c = db.getSiblingDB("lab").amp;
const hint = MODE==="scan" ? {$natural:1} : {temp:1};
const pr = () => N(db.serverStatus().wiredTiger.cache["pages read into cache"]);
const p0 = pr();
const e = c.find({temp:{$gt:30.75}}).hint(hint).explain("executionStats").executionStats;
const p1 = pr();
print("modo:", MODE==="scan" ? "COLLSCAN" : "IXSCAN (índice temp)", "(cache frio: mongod reiniciado antes)");
print("  nReturned          =", e.nReturned);
print("  totalKeysExamined  =", e.totalKeysExamined);
print("  totalDocsExamined  =", e.totalDocsExamined);
print("  docsExamined/nReturned =", (e.totalDocsExamined/Math.max(1,e.nReturned)).toFixed(2));
print("  executionTimeMillis=", e.executionTimeMillis);
print("  páginas lidas p/ o cache (pages read into cache) =", p1-p0);
