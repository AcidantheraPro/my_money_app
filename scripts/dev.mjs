import { spawn } from "child_process";
import { dirname, resolve } from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const backendDir = resolve(__dirname, "..", "backend");
const frontendDir = resolve(__dirname, "..", "frontend");

function run(name, cwd, command, args) {
  const child = spawn(command, args, {
    cwd,
    shell: true,
    stdio: "inherit",
  });

  child.on("close", (code) => {
    if (code !== 0) {
      process.exitCode = code ?? 1;
    }
  });

  child.on("error", (error) => {
    console.error(`[${name}]`, error.message);
    process.exitCode = 1;
  });

  return child;
}

const backend = run("backend", backendDir, "npm", ["run", "dev"]);
const frontend = run("frontend", frontendDir, "npm", ["run", "dev"]);

function stop() {
  backend.kill();
  frontend.kill();
}

process.on("SIGINT", stop);
process.on("SIGTERM", stop);
