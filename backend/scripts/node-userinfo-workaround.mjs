import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const os = require("node:os");

// Node.js 24 may fail to resolve the Windows user profile in this environment.
// tsx only needs the username to create its temporary directory.
const originalUserInfo = os.userInfo;
os.userInfo = (...args) => {
  try {
    return originalUserInfo(...args);
  } catch {
    return {
      uid: -1,
      gid: -1,
      username: process.env.USERNAME || "local-user",
      homedir: os.homedir(),
      shell: null,
    };
  }
};
