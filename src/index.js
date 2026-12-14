"use strict";
const fs=require("node:fs");
const path=require("node:path");
const sharp=require("sharp");
async function optimize(root,folder,quality,limit){
 const base=fs.realpathSync(root),dir=fs.realpathSync(path.resolve(base,folder));
 if(dir!==base&&!dir.startsWith(base+path.sep))throw Error("Folder outside workspace");
 if(!Number.isInteger(quality)||quality<1||quality>100||!Number.isInteger(limit)||limit<1||limit>1000)throw Error("Invalid quality or limit");
 let changed=0,saved=0,seen=0;
 async function walk(d){
  for(const ent of fs.readdirSync(d,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name))){
   if(seen>=limit)return;
   if(ent.isSymbolicLink()||[".git","node_modules"].includes(ent.name))continue;
   const p=path.join(d,ent.name);
   if(ent.isDirectory()){await walk(p);continue;}
   if(!ent.isFile()||!/\.(jpe?g|png|webp)$/i.test(ent.name))continue;
   seen++;
   const stat=fs.statSync(p);if(stat.size>25*1024*1024||stat.nlink!==1)continue;
   let pipeline=sharp(p,{limitInputPixels:25000000});
   const meta=await pipeline.metadata();
   if((meta.pages||1)>1)continue;
   pipeline=pipeline.rotate();
   const ext=path.extname(p).toLowerCase();
   const buf=await (ext===".png"?pipeline.png({compressionLevel:9}):ext===".webp"?pipeline.webp({quality}):pipeline.jpeg({quality,mozjpeg:true})).toBuffer();
   if(buf.length>=stat.size)continue;
   const temp=p+".crushpic-tmp-"+process.pid;
   try{fs.writeFileSync(temp,buf,{flag:"wx",mode:stat.mode&0o777});fs.renameSync(temp,p);}finally{if(fs.existsSync(temp))fs.unlinkSync(temp);}
   changed++;saved+=stat.size-buf.length;
  }
 }
 await walk(dir);return {seen,changed,saved};
}
async function run(){
 if(process.env.CONVERT_WEBP==="true"||process.env.CONVERT_AVIF==="true")throw Error("Conversion is not implemented in this edition");
 const r=await optimize(process.env.GITHUB_WORKSPACE||process.cwd(),process.env.IMAGE_PATH||"./images",Number(process.env.QUALITY||80),Number(process.env.LIMIT||100));
 console.log(JSON.stringify(r));
 if(process.env.GITHUB_OUTPUT)fs.appendFileSync(process.env.GITHUB_OUTPUT,"compressed-count="+r.changed+"\nsaved-bytes="+r.saved+"\n");
}
module.exports={optimize};
if(require.main===module)run().catch(e=>{console.error(e.message);process.exitCode=1;});
