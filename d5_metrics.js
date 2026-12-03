const N = v => Number(String(v));
const l = db.serverStatus().wiredTiger.log;
const o = db.getSiblingDB("local").oplog.rs.aggregate([{$collStats:{storageStats:{}}}]).toArray()[0].storageStats;
print("JOURNAL="+N(l["log bytes written"]));
print("OPLOG="+N(o.size));
