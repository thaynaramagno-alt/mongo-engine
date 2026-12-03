const c = db.getSiblingDB("lab").amp;
for(let p=1;p<=10;p++){ const r=c.updateMany({}, {$inc:{temp:0.1}}); print("passada",p,"- modificados:",r.modifiedCount); }
db.adminCommand({fsync:1});
