import { spawnSync } from "node:child_process";
import path from "node:path";
const check = `
import assert from 'node:assert/strict';
import {randomUUID,createHash} from 'node:crypto';
import {prisma} from './dist/config/prisma.js';
import {signAccessToken} from './dist/utils/jwt.js';
const marker='qa-faq-'+randomUUID();let web,bot;
const digest=rows=>createHash('sha256').update(JSON.stringify(rows)).digest('hex');
const webRows=()=>prisma.websiteFaq.findMany({orderBy:{id:'asc'}});
const botRows=()=>prisma.chatbotFaq.findMany({orderBy:{id:'asc'}});
try{
 const baselineWeb=digest(await webRows()),baselineBot=digest(await botRows());
 assert.equal(await prisma.websiteFaq.count({where:{id:{startsWith:'gw-customer-faq-'}}}),20);
 assert.equal(await prisma.chatbotFaq.count({where:{id:{startsWith:'gw-customer-faq-'}}}),0);
 const user=await prisma.user.findFirstOrThrow({where:{role:{code:'ADMIN'},status:'ACTIVE'}});
 const headers={Authorization:'Bearer '+signAccessToken(user.id,'ADMIN',user.tokenVersion),'Content-Type':'application/json'};
 const call=async(path,method,body,status=200)=>{const res=await fetch('http://127.0.0.1:4000/api'+path,{method,headers,body:body?JSON.stringify(body):undefined});assert.equal(res.status,status,path);return (await res.json()).data;};
 const publicRows=await call('/faqs','GET');assert.equal(publicRows.filter(row=>row.id.startsWith('gw-customer-faq-')).length,20);assert.ok(publicRows.every(row=>!('keywords' in row)));
 web=await call('/faqs','POST',{question:marker,answer:'Noi dung FAQ web thu nghiem.',isActive:false,sortOrder:99},201);
 await call('/faqs/'+web.id,'PATCH',{answer:'Da sua FAQ web thu nghiem.'});
 assert.equal(digest(await botRows()),baselineBot);
 assert.ok(!(await call('/faqs','GET')).some(row=>row.id===web.id));
 const webBeforeBot=digest(await webRows());
 bot=await call('/chatbot/faqs','POST',{question:marker,answer:'Kien thuc chatbot thu nghiem.',keywords:marker,isActive:false},201);
 await call('/chatbot/faqs/'+bot.id,'PATCH',{answer:'Da sua kien thuc chatbot thu nghiem.'});
 assert.equal(digest(await webRows()),webBeforeBot);
 await prisma.websiteFaq.delete({where:{id:web.id}});web=undefined;
 await prisma.chatbotFaq.delete({where:{id:bot.id}});bot=undefined;
 assert.equal(digest(await webRows()),baselineWeb);assert.equal(digest(await botRows()),baselineBot);
 console.log('Đạt tách FAQ web/chatbot: 20 câu ở bảng web, không còn lẫn trong kho chatbot; sửa từng phía không đổi dữ liệu phía kia; đã dọn QA.');
}catch(error){console.error('QA_FAILURE '+JSON.stringify({name:error.name,code:error.code,actual:typeof error.actual==='number'?error.actual:undefined,expected:typeof error.expected==='number'?error.expected:undefined,message:error.code==='ERR_ASSERTION'?error.message.split('\\n')[0]:undefined}));process.exitCode=1;}
finally{if(web)await prisma.websiteFaq.delete({where:{id:web.id}});if(bot)await prisma.chatbotFaq.delete({where:{id:bot.id}});await prisma.$disconnect();}
`;
const result = spawnSync("docker", ["compose", "--env-file", ".env.docker", "-f", "docker-compose.local.yml", "exec", "-T", "backend", "node", "--input-type=module", "-e", check], { cwd: path.resolve(import.meta.dirname, "../.."), encoding: "utf8", windowsHide: true, timeout: 60000 });
if (result.status !== 0) { console.error("Kiểm tra tách FAQ Docker local chưa đạt."); console.error(result.stderr.match(/QA_FAILURE [^\r\n]+/)?.[0] || "Không nhận được kết quả kiểm tra."); process.exitCode = 1; }
else console.log(result.stdout.trim());
