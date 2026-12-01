import { startEmailWorker, stopEmailWorker } from "./services/email.service.js";
import { app } from "./app.js";
import { env } from "./config/env.js";
import { prisma } from "./config/prisma.js";

startEmailWorker();
const server = app.listen(env.PORT, () => {
  console.log(`Wedding API dang chay tai http://localhost:${env.PORT}`);
});

const shutdown = (signal: string) => {
  console.log(`Nhan ${signal}, dang dung may chu...`);
  server.close(async () => {
    await stopEmailWorker();
    await prisma.$disconnect();
    process.exit(0);
  });
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
