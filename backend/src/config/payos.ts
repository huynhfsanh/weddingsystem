import { PayOS } from "@payos/node";
import { env } from "./env.js";

const clientId = env.PAYOS_CLIENT_ID;
const apiKey = env.PAYOS_API_KEY;
const checksumKey = env.PAYOS_CHECKSUM_KEY;

export const payosEnabled = Boolean(clientId && apiKey && checksumKey);

let client: PayOS | undefined;

export const getPayOS = () => {
  if (!payosEnabled || !clientId || !apiKey || !checksumKey) {
    throw new Error("payOS chua duoc cau hinh");
  }
  client ??= new PayOS({ clientId, apiKey, checksumKey, logLevel: "error", timeout: 10000, maxRetries: 0 });
  return client;
};
