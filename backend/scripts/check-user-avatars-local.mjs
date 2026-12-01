import { spawnSync } from "node:child_process";
import path from "node:path";
// Chỉ kiểm tra Docker local với tài khoản QA mới, không sửa tài khoản đang sử dụng.
const check = `
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {prisma} from './dist/config/prisma.js';
import {signAccessToken} from './dist/utils/jwt.js';
import {deleteStoredImage} from './dist/services/storage.service.js';
const marker='qa-avatar-'+randomUUID();const users=[];const urls=new Set();
const bytes=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a0AAAAABJRU5ErkJggg==','base64');
const form=()=>{const data=new FormData();data.set('avatar',new Blob([bytes],{type:'image/png'}),'avatar.png');return data;};
try{
  for(const code of ['ADMIN','STAFF','CUSTOMER']){const role=await prisma.role.findUniqueOrThrow({where:{code}});users.push(await prisma.user.create({data:{email:marker+'-'+code+'@example.test',fullName:marker,passwordHash:'!QA-login-disabled!',roleId:role.id},include:{role:true}}));}
  const [admin,staff,customer]=users;
  const call=async(user,path,method='GET',body,expected=200)=>{const res=await fetch('http://127.0.0.1:4000/api'+path,{method,headers:{Authorization:'Bearer '+signAccessToken(user.id,user.role.code,user.tokenVersion)},body});assert.equal(res.status,expected,path);const json=await res.json();if(expected!==200)return;const data=json.data;if(data.avatarUrl){assert.match(data.avatarUrl,/^\\/uploads\\/[a-zA-Z0-9-]+\\.png$/);urls.add(data.avatarUrl);}assert.equal(data.passwordHash,undefined);return data;};
  for(const user of [admin,staff]){
    const saved=await call(user,'/auth/avatar','POST',form());assert.equal(saved.id,user.id);assert.ok(saved.avatarUrl);
    const me=await call(user,'/auth/me');assert.equal(me.avatarUrl,saved.avatarUrl);
    const res=await fetch('http://nginx'+saved.avatarUrl);assert.equal(res.status,200);assert.deepEqual(Buffer.from(await res.arrayBuffer()),bytes);
  }
  await call(staff,'/users/'+admin.id+'/avatar','POST',form(),403);
  await call(customer,'/auth/avatar','POST',form(),403);
  const managed=await call(admin,'/users/'+staff.id+'/avatar','POST',form());assert.equal(managed.id,staff.id);
  const list=await fetch('http://127.0.0.1:4000/api/users',{headers:{Authorization:'Bearer '+signAccessToken(admin.id,'ADMIN')}});assert.equal(list.status,200);const rows=(await list.json()).data;assert.equal(rows.find(row=>row.id===staff.id).avatarUrl,managed.avatarUrl);
  const cleared=await call(staff,'/auth/avatar','DELETE');assert.equal(cleared.avatarUrl,null);
  const managedClear=await call(admin,'/users/'+admin.id+'/avatar','DELETE');assert.equal(managedClear.avatarUrl,null);
  await call(staff,'/auth/avatar','POST',new FormData(),422);
  console.log('Đạt ảnh đại diện Admin/Staff: tự tải/xem lại hồ sơ, Admin quản lý ảnh, gỡ ảnh, Nginx trả đúng PNG và chặn sửa ảnh trái quyền.');
}catch(error){console.error('QA_FAILURE '+JSON.stringify({name:error.name,code:error.code,actual:typeof error.actual==='number'?error.actual:undefined,expected:typeof error.expected==='number'?error.expected:undefined,message:error.code==='ERR_ASSERTION'?error.message.split('\\n')[0]:undefined}));process.exitCode=1;}
finally{
  for(const user of users)await prisma.user.delete({where:{id:user.id}});
  for(const url of urls)await deleteStoredImage(url);
  await prisma.$disconnect();
}
`;
const result = spawnSync("docker", ["compose", "--env-file", ".env.docker", "-f", "docker-compose.local.yml", "exec", "-T", "backend", "node", "--input-type=module", "-e", check], { cwd: path.resolve(import.meta.dirname, "../.."), encoding: "utf8", windowsHide: true, timeout: 60000 });
if (result.status !== 0) { console.error("Kiểm tra ảnh đại diện Docker local chưa đạt."); console.error(result.stderr.match(/QA_FAILURE [^\r\n]+/)?.[0] || "Không nhận được kết quả kiểm tra."); process.exitCode = 1; }
else console.log(result.stdout.trim());
