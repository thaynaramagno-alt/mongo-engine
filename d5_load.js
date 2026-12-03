const c = db.getSiblingDB("lab").amp; c.drop();
c.createIndex({temp:1});
let b=[]; for(let i=0;i<100000;i++){ b.push({_id:i,aviao:"A320",hora:i%24,temp:20+(i%100)/10}); if(b.length==5000){c.insertMany(b);b=[]} }
db.adminCommand({fsync:1});
print("docs carregados:", c.countDocuments({}));
