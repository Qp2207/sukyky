import { readdir,readFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
for(const folder of ['js','scripts']) for(const name of await readdir(folder)) if(/\.m?js$/.test(name)){
 const file=path.join(folder,name); const result=spawnSync(process.execPath,['--check',file],{encoding:'utf8'});
 if(result.status!==0){ console.error(result.stderr); process.exit(1); }
}
const db=JSON.parse(await readFile('db.json','utf8'));
for(const name of ['users','periods','events','timelines','causalityLinks','quizQuestions','quizResults','assignments','submissions']){
 const operational=['users','quizResults','assignments','submissions'].includes(name);
 if(!Array.isArray(db[name]) || db[name].length<5 || (operational && db[name].length>8)) throw new Error(`${name}: dữ liệu mẫu không đủ hoặc vượt giới hạn bản ghi vận hành`);
 if(db[name].some(r=>r.id==null || !r.createdAt || !r.updatedAt)) throw new Error(`${name}: thiếu id/timestamps`);
}
console.log('Syntax JavaScript, dữ liệu mẫu và thư viện học liệu mở rộng: đạt.');
