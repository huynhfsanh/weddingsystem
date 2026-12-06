import fs from "node:fs";
import path from "node:path";
import net from "node:net";
import { spawnSync } from "node:child_process";
import { randomBytes, createHash } from "node:crypto";
import dotenv from "dotenv";

const root = path.resolve(import.meta.dirname, "../..");
const privatePath = path.join(root, ".env.docker");
const logPath = path.join(root, "tmp/docker-local-setup.log");
fs.mkdirSync(path.dirname(logPath), { recursive: true });
const parseFile = (file) => fs.existsSync(file) ? dotenv.parse(fs.readFileSync(file)) : {};
const source = parseFile(path.join(root, "backend/.env"));
const frontend = parseFile(path.join(root, "frontend/.env"));
const secrets = [...Object.values(source), ...Object.values(frontend)].filter((s) => s.length >= 8);
if (source.DATABASE_URL) { try { const pass = decodeURIComponent(new URL(source.DATABASE_URL).password); if (pass) secrets.push(pass); } catch {} }
const redact = (text) => secrets.sort((a,b) => b.length-a.length).reduce((value, secret) => value.replaceAll(secret, "[DA_AN]"), text);
const run = (command, args, options = {}) => {
  const result = spawnSync(command, args, { cwd: root, encoding: "utf8", windowsHide: true, timeout: 1800000, maxBuffer: 32 * 1024 * 1024, ...options });
  if (!options.privateOutput) fs.appendFileSync(logPath, redact(`${result.stdout || ""}\n${result.stderr || ""}\n`), { mode: 0o600 });
  if (result.error || result.status !== 0) throw new Error(`Lệnh ${command} không hoàn tất. Xem nhật ký đã che thông tin riêng tại tmp/docker-local-setup.log.`);
  return result.stdout?.trim() || "";
};
const composeArgs = ["compose", "--env-file", ".env.docker", "-f", "docker-compose.local.yml"];
const compose = (args, options) => run("docker", [...composeArgs, ...args], options);
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const freePort = (port) => new Promise((resolve) => { const server=net.createServer();server.once("error",()=>resolve(false));server.listen(port,"127.0.0.1",()=>server.close(()=>resolve(true))); });
const waitHealthy = async (service) => {
  for (let attempt=0; attempt<120; attempt++) {
    const id=compose(["ps","-q",service]);
    if(id){const status=run("docker",["inspect","--format","{{if .State.Health}}{{.State.Health.Status}}{{else}}{{.State.Status}}{{end}}",id]);if(status==="healthy")return;if(status==="unhealthy"||status==="exited")throw new Error(`Container ${service} chưa hoạt động. Xem docker:status và log riêng.`);}
    await pause(1500);
  }
  throw new Error(`Chưa xác nhận container ${service} healthy trong thời gian chờ.`);
};
async function prepare(){
  if(!fs.existsSync(privatePath)){
    let port;for(const candidate of [8080,8081,8082,8083])if(await freePort(candidate)){port=candidate;break;}
    if(!port)throw new Error("Các cổng local 8080–8083 đều đang được dùng.");
    const values={IMAGE_TAG:"latest",LOCAL_HTTP_PORT:String(port),MYSQL_ROOT_PASSWORD:randomBytes(24).toString("hex"),MYSQL_PASSWORD:randomBytes(24).toString("hex"),JWT_SECRET:randomBytes(32).toString("hex"),JWT_REFRESH_SECRET:randomBytes(32).toString("hex")};
    for(const key of ["OPENAI_API_KEY","OPENAI_MODEL","OPENAI_API_MODE","OPENAI_BASE_URL","GOOGLE_MAPS_SERVER_KEY","PAYOS_CLIENT_ID","PAYOS_API_KEY","PAYOS_CHECKSUM_KEY","PAYMENT_WEBHOOK_URL","SMTP_HOST","SMTP_PORT","SMTP_USER","SMTP_PASSWORD","SMTP_FROM","BUSINESS_NAME","BUSINESS_PHONE","BUSINESS_EMAIL","BUSINESS_ADDRESS","BUSINESS_REPRESENTATIVE"])if(source[key])values[key]=source[key];
    if(frontend.VITE_GOOGLE_MAPS_API_KEY)values.VITE_GOOGLE_MAPS_API_KEY=frontend.VITE_GOOGLE_MAPS_API_KEY;
    const quote=(value)=>`'${value.replaceAll("'","\\'")}'`;
    fs.writeFileSync(privatePath,Object.entries(values).map(([key,value])=>`${key}=${quote(value)}`).join("\n")+"\n",{flag:"wx",mode:0o600});
    console.log("Đã tạo .env.docker riêng; không hiển thị mật khẩu hoặc khóa API.");
  }else console.log("Giữ nguyên cấu hình Docker riêng đang có.");
  const config=parseFile(privatePath);secrets.push(...Object.values(config).filter(s=>s.length>=8));
  compose(["config","--quiet"]);return config;
}
async function setup(){
  const config=await prepare();
  console.log("Đang build image backend, frontend và Nginx local...");
  compose(["--progress","quiet","build"]);
  console.log("Đang khởi động MySQL riêng trong Docker...");
  compose(["up","-d","mysql"]);await waitHealthy("mysql");
  const count=compose(["exec","-T","mysql","sh","-c",'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" exec mysql -N -uroot -D "$MYSQL_DATABASE" -e "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = DATABASE()"'],{privateOutput:true});
  if(Number(count)===0&&source.DATABASE_URL){
    console.log("Đang sao lưu MySQL hiện có và nhập vào database Docker đang trống...");
    const backup=run(process.execPath,["backend/scripts/backup-local.mjs"],{privateOutput:true}).match(/tại (.+)$/m)?.[1]?.trim();
    if(!backup||!fs.existsSync(backup))throw new Error("Chưa xác định được bản sao lưu local; không nhập dữ liệu.");
    compose(["exec","-T","mysql","sh","-c",'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" exec mysql -uroot "$MYSQL_DATABASE"'],{input:fs.readFileSync(backup),privateOutput:true});
    console.log("Đã nhập bản sao dữ liệu; database gốc không bị thay đổi.");
  }else console.log(Number(count)>0?"Database Docker đã có dữ liệu, không nhập đè.":"Database mới sẽ được khởi tạo bằng migration.");
  console.log("Đang khởi động backend, frontend và proxy...");
  compose(["up","-d"]);await waitHealthy("backend");await waitHealthy("frontend");await waitHealthy("nginx");
  if(fs.existsSync(path.join(root,"backend/uploads"))){
    compose(["cp","backend/uploads/.","backend:/app/backend/uploads/"]);
    compose(["exec","-T","--user","root","backend","chown","-R","node:node","/app/backend/uploads"]);
    console.log("Đã sao chép ảnh/chữ ký local vào volume Docker, giữ file gốc.");
  }
  const base=`http://127.0.0.1:${config.LOCAL_HTTP_PORT||8080}`;
  const health=await fetch(`${base}/api/health`);if(!health.ok)throw new Error("Proxy chưa kết nối được backend.");
  const page=await fetch(base);const html=await page.text();if(!page.ok||!html.includes('id="root"'))throw new Error("Frontend chưa phục vụ đúng ứng dụng React.");
  const entry=html.match(/src="(\/assets\/[^\"]+\.js)"/)?.[1];if(!entry||!(await fetch(base+entry)).ok)throw new Error("Chưa tải được JavaScript frontend qua proxy.");
  const packages=await fetch(`${base}/api/packages`);if(!packages.ok)throw new Error("API đọc MySQL chưa hoạt động.");
  const body=await packages.json();console.log(`Đạt HTTP và MySQL qua Nginx; có ${body.data.length} gói đang hoạt động.`);
  const authCheck=`import {prisma} from './dist/config/prisma.js'; import {signAccessToken} from './dist/utils/jwt.js'; try {const user=await prisma.user.findFirst({where:{role:{code:'ADMIN'},status:'ACTIVE'}}); if(!user)throw new Error('Chưa có Admin');const token=signAccessToken(user.id,'ADMIN',user.tokenVersion);const r=await fetch('http://127.0.0.1:4000/api/contracts',{headers:{Authorization:'Bearer '+token}});if(!r.ok)throw new Error('Không đọc được hợp đồng');console.log('Đạt quyền Admin và đọc dữ liệu hợp đồng.');}finally{await prisma.$disconnect();}`;
  if(Number(count)>0||source.DATABASE_URL)console.log(compose(["exec","-T","backend","node","--input-type=module","-e",authCheck]));
  console.log(`Website Docker: http://localhost:${config.LOCAL_HTTP_PORT||8080}`);
  console.log(compose(["ps","--format","table {{.Service}}\t{{.Status}}\t{{.Ports}}"]));
}
const sha256=async(file)=>{const hash=createHash("sha256");for await(const chunk of fs.createReadStream(file))hash.update(chunk);return hash.digest("hex");};
async function packageImages(){
  await prepare();
  const stamp=process.argv[3]||new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Bangkok",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
  if(!/^\d{4}-\d{2}-\d{2}$/.test(stamp))throw new Error("Phiên bản dùng YYYY-MM-DD.");
  const tag=stamp;
  let folder=path.join(root,"artifacts/docker",`green-wedding-${stamp}`);for(let index=2;fs.existsSync(folder);index++)folder=path.join(root,"artifacts/docker",`green-wedding-${stamp}-${index}`);
  const configFolder=path.join(folder,"config");fs.mkdirSync(configFolder,{recursive:true});
  const images=[];
  for(const name of ["backend","frontend","proxy"]){const target=`green-wedding-${name}:${tag}`;run("docker",["tag",`green-wedding-${name}:latest`,target]);images.push(target);}
  images.push("mysql:8.4","nginx:stable-alpine");
  const tar=path.join(folder,"images.tar");console.log("Đang xuất image Docker; có thể mất vài phút...");run("docker",["image","save","--output",tar,...images]);
  for(const relative of ["docker-compose.yml", "docker-compose.local.yml", "backend/Dockerfile", "frontend/Dockerfile", "nginx/Dockerfile.local", "nginx/nginx.conf", "nginx/nginx.local.conf", ".env.vps.example", ".env.docker.example", "deploy/certs/.gitkeep", "deploy/backup-vps.sh"]){
    const target=path.join(configFolder,relative);fs.mkdirSync(path.dirname(target),{recursive:true});let data=fs.readFileSync(path.join(root,relative));if(relative.endsWith(".example"))data=Buffer.from(data.toString("utf8").replace("IMAGE_TAG=latest",`IMAGE_TAG=${tag}`));fs.writeFileSync(target,data);
  }
  const guide=`# Bộ Docker Green Wedding ${stamp}\n\nNền tảng image: Linux/amd64.\n\n1. Kiểm tra SHA256SUMS.txt, rồi chạy docker load -i images.tar.\n2. Giải nén deploy-config.zip. Sao chép .env.vps.example thành .env.vps và điền cấu hình riêng. Đặt CLIENT_URL theo domain HTTPS; PAYMENT_WEBHOOK_URL là địa chỉ domain kèm /api/payments/payos/webhook. Đặt chứng chỉ Cloudflare Origin vào deploy/certs/origin.pem và deploy/certs/origin.key. Không chia sẻ hoặc commit file .env.vps và khóa chứng chỉ.\n3. Giữ IMAGE_TAG=${tag}. Chạy docker compose --env-file .env.vps up -d --no-build từ thư mục cấu hình.\n4. Kiểm tra docker compose --env-file .env.vps ps và truy cập /api/health trên domain. Đăng ký webhook trong payOS theo PAYMENT_WEBHOOK_URL.\n\nBộ này không chứa database khách hàng, uploads hoặc .env riêng. Chuyển dữ liệu bằng backup riêng, không ghi đè database có dữ liệu. Không cần đăng nhập hoặc đẩy image lên Docker Hub để dùng bộ offline này.\nFrontend có thể chứa khóa Maps dành cho trình duyệt nếu đã cấu hình; giới hạn khóa theo domain triển khai. Khóa API backend không được đóng vào image.\n`;
  fs.writeFileSync(path.join(configFolder,"HUONG_DAN_GOI_DOCKER.txt"),guide);fs.writeFileSync(path.join(folder,"HUONG_DAN.txt"),guide);
  const zip=path.join(folder,"deploy-config.zip");
  if(process.platform==="win32")run("powershell.exe",["-NoProfile","-File","backend/scripts/package-config.ps1","-SourceDir",configFolder,"-Destination",zip]);else run("zip",["-rq",zip,"."],{cwd:configFolder});
  const files=[];for(const file of [tar,zip])files.push({name:path.basename(file),bytes:fs.statSync(file).size,sha256:await sha256(file)});
  fs.writeFileSync(path.join(folder,"manifest.json"),JSON.stringify({release:stamp,platform:"linux/amd64",images,files},null,2));
  fs.writeFileSync(path.join(folder,"SHA256SUMS.txt"),files.map(f=>`${f.sha256}  ${f.name}`).join("\n")+"\n");
  console.log(`Đã đóng gói: ${path.relative(root,folder)}\nImage archive: ${(fs.statSync(tar).size/1024/1024).toFixed(1)} MB. Đã tạo checksum, hướng dẫn và ZIP cấu hình không kèm dữ liệu riêng.`);
}
try {if(process.argv[2]==="prepare")await prepare();else if(process.argv[2]==="setup")await setup();else if(process.argv[2]==="package")await packageImages();else throw new Error("Dùng prepare, setup hoặc package.");}
catch(error){console.error(error instanceof Error?error.message:"Không hoàn tất Docker.");process.exitCode=1;}
