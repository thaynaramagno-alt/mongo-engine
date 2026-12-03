const N = v => Number(String(v));
const s = db.getSiblingDB("lab").amp.aggregate([{$collStats:{storageStats:{}}}]).toArray()[0].storageStats;
print("SIZE="+N(s.size)); print("STORAGE="+N(s.storageSize)); print("INDEX="+N(s.totalIndexSize)); print("AVGOBJ="+N(s.avgObjSize));
