import { spawnSync } from "node:child_process";
import path from "node:path";

// Chỉ chạy bên trong backend của Docker local; không nhận địa chỉ VPS.
const check = `
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {prisma} from './dist/config/prisma.js';
import {signAccessToken} from './dist/utils/jwt.js';
import {deleteStoredImage} from './dist/services/storage.service.js';
const marker='qa-upload-'+randomUUID();
const bytes=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a0AAAAABJRU5ErkJggg==','base64');
const urls=new Set(); let pkg,combo,content;
const remember=(row)=>{const url=row.imageUrl||row.url||row.value;if(typeof url==='string'&&/^\\/uploads\\/[a-zA-Z0-9-]+\\.png$/.test(url))urls.add(url);return row;};
const fileForm=(fields={},field='image')=>{const form=new FormData();for(const [key,value] of Object.entries(fields))form.set(key,String(value));form.set(field,new Blob([bytes],{type:'image/png'}),'anh-thiet-bi.png');return form;};
try{
  const user=await prisma.user.findFirstOrThrow({where:{role:{code:'ADMIN'},status:'ACTIVE'}});
  const token=signAccessToken(user.id,'ADMIN',user.tokenVersion);
  const request=async(path,method,body,status=200)=>{const multipart=body instanceof FormData;const res=await fetch('http://127.0.0.1:4000/api'+path,{method,headers:{Authorization:'Bearer '+token,...(!multipart?{'Content-Type':'application/json'}:{})},body:multipart?body:JSON.stringify(body)});assert.equal(res.status,status,path);return remember((await res.json()).data);};
  pkg=await request('/packages','POST',fileForm({name:marker,slug:marker,style:'QA',description:'Kiem tra anh tu thiet bi',basePrice:50000,standardTables:20,isActive:false}),201);
  assert.equal(pkg.isActive,false);assert.ok(pkg.imageUrl.startsWith('/uploads/'));
  let updated=await request('/packages/'+pkg.id,'PATCH',{imageUrl:pkg.imageUrl});assert.equal(updated.imageUrl,pkg.imageUrl);
  const gallery=await request('/packages/'+pkg.id+'/images/upload','POST',fileForm({isCover:'false',sortOrder:7}),201);assert.equal(gallery.isCover,true);
  const replaced=await request('/packages/'+pkg.id+'/images/'+gallery.id,'PATCH',fileForm({altText:'Anh moi'}));assert.equal(replaced.isCover,true);assert.equal(replaced.sortOrder,7);
  assert.equal((await prisma.weddingPackage.findUniqueOrThrow({where:{id:pkg.id}})).imageUrl,replaced.url);
  combo=await prisma.menuCombo.create({data:{code:marker.toUpperCase(),name:marker,groupName:'QA',isActive:false}});
  const dish=await request('/menu-combos/'+combo.id+'/dishes','POST',fileForm({name:'Ga QA',referenceUrl:'',isActive:false,sortOrder:9}),201);assert.equal(dish.isActive,false);assert.equal(dish.referenceUrl,null);
  const dishReplaced=await request('/menu-combos/'+combo.id+'/dishes/'+dish.id,'PATCH',fileForm());assert.equal(dishReplaced.isActive,false);assert.equal(dishReplaced.sortOrder,9);
  content=await request('/site-content','POST',fileForm({key:marker,section:'qa',label:marker,type:'IMAGE',isActive:false},'file'),201);assert.equal(content.isActive,false);
  const savedContent=await request('/site-content/'+content.id,'PATCH',{value:content.value});assert.equal(savedContent.type,'IMAGE');assert.equal(savedContent.isActive,false);
  remember(await request('/site-content/'+content.id+'/media','POST',fileForm({},'file')));
  const current=await prisma.siteContent.findUniqueOrThrow({where:{id:content.id}});
  // Ảnh nội dung cũ đã được thay và xóa; các ảnh hiện hành phải phục vụ được qua Nginx.
  for(const url of [pkg.imageUrl,replaced.url,dishReplaced.imageUrl,current.value]){
    const res=await fetch('http://nginx'+url);assert.equal(res.status,200);assert.match(res.headers.get('content-type'),/^image\\/png/);assert.deepEqual(Buffer.from(await res.arrayBuffer()),bytes);
  }
  const denied=await fetch('http://127.0.0.1:4000/api/packages/'+pkg.id,{method:'PATCH',body:fileForm()});assert.equal(denied.status,401);
  console.log('Đạt tải ảnh thật: bìa gói, gallery, món ăn, nội dung; giữ ảnh bìa/trạng thái/thứ tự; Nginx trả đúng file PNG; chặn chưa đăng nhập.');
}catch(error){
  console.error('QA_FAILURE '+JSON.stringify({name:error.name,code:error.code,actual:typeof error.actual==='number'?error.actual:undefined,expected:typeof error.expected==='number'?error.expected:undefined,message:error.code==='ERR_ASSERTION'?error.message.split('\\n')[0]:undefined}));
  process.exitCode=1;
}finally{
  // Chỉ xóa các bản ghi và file do lần kiểm thử này tạo.
  const ownedPackage=await prisma.weddingPackage.findUnique({where:{slug:marker},select:{id:true}});
  if(ownedPackage)await prisma.weddingPackage.delete({where:{id:ownedPackage.id}});
  const ownedCombo=await prisma.menuCombo.findUnique({where:{code:marker.toUpperCase()},select:{id:true}});
  if(ownedCombo)await prisma.menuCombo.delete({where:{id:ownedCombo.id}});
  await prisma.siteContent.deleteMany({where:{key:marker}});
  for(const url of urls)await deleteStoredImage(url);
  await prisma.$disconnect();
}
`;
const result = spawnSync("docker", ["compose", "--env-file", ".env.docker", "-f", "docker-compose.local.yml", "exec", "-T", "backend", "node", "--input-type=module", "-e", check], { cwd: path.resolve(import.meta.dirname, "../.."), encoding: "utf8", windowsHide: true, timeout: 60000 });
if (result.status !== 0) { console.error("Kiểm tra ảnh Docker local chưa đạt; không xuất dữ liệu riêng từ container."); console.error(result.stderr.match(/QA_FAILURE [^\r\n]+/)?.[0] || "Không nhận được kết quả kiểm tra."); process.exitCode = 1; }
else console.log(result.stdout.trim());
