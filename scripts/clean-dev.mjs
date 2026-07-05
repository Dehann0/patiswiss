import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

function killPort(port) {
  if (process.platform !== "win32") return;

  try {
    const output = execSync(`netstat -ano | findstr :${port}`, {
      encoding: "utf8",
    });
    const pids = new Set();

    for (const line of output.split("\n")) {
      const trimmed = line.trim();
      if (!trimmed.includes("LISTENING")) continue;

      const pid = trimmed.split(/\s+/).pop();
      if (pid && pid !== "0") pids.add(pid);
    }

    for (const pid of pids) {
      try {
        execSync(`taskkill /PID ${pid} /F`, { stdio: "ignore" });
      } catch {
        // Process may already be gone.
      }
    }
  } catch {
    // Port is free.
  }
}

function removeDirSafe(dirPath) {
  try {
    fs.rmSync(dirPath, { recursive: true, force: true });
  } catch {
    // Folder may be locked by OneDrive or a running process.
  }
}

const root = process.cwd();
removeDirSafe(path.join(root, ".next"));
removeDirSafe(path.join(root, "node_modules", ".cache"));

killPort(3000);
console.log("Temizlendi: .next ve webpack cache silindi, port 3000 bosaltildi.");
