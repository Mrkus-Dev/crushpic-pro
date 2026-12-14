const assert=require("node:assert/strict");
const fs=require("node:fs"),os=require("node:os"),path=require("node:path");
const sharp=require("sharp");const {optimize}=require("./src/index");
(async()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),"crushpic-"));
 try{
  const f=path.join(root,"image.png");
  await sharp({create:{width:128,height:128,channels:3,background:"red"}}).png({compressionLevel:0}).toFile(f);
  const before=fs.statSync(f).size;
  const r=await optimize(root,".",80,100);
  assert.equal(r.changed,1);assert.ok(fs.statSync(f).size<before);assert.equal(r.saved,before-fs.statSync(f).size);
  await assert.rejects(optimize(root,"..",80,100));
  await assert.rejects(optimize(root,".",0,100));
  console.log("PASS: image optimization");
 }finally{fs.rmSync(root,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exitCode=1});
