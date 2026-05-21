import { spawn, execSync } from 'child_process';
import { platform } from 'os';
import http from 'http';
import net from 'net';

const colors = {
  reset: "\x1b[0m",
  bold: "\x1b[1m",
  green: "\x1b[32m",
  blue: "\x1b[34m",
  yellow: "\x1b[33m",
  cyan: "\x1b[36m",
  magenta: "\x1b[35m",
  red: "\x1b[31m",
};

import dotenv from 'dotenv';
dotenv.config();

// 1. Clean ports first (silent, non-fatal)
try {
  execSync('powershell -ExecutionPolicy Bypass -File scripts/clean-ports.ps1', { stdio: 'ignore' });
} catch (e) {
  // Port cleanup failed — ports may already be free or the script errored.
  // This is non-fatal: services will fail to bind if ports are truly locked.
  console.warn(`${colors.yellow}[WARN] Port cleanup script returned non-zero. Ports may already be free.${colors.reset}`);
}

const mode = process.env.GOOGLE_API_KEY ? "AI Assistant Active" : "Agent Fallback Mode";

console.log(`
${colors.cyan}====================================${colors.reset}
${colors.bold}${colors.green}Urpave Development Environment${colors.reset}
${colors.cyan}====================================${colors.reset}

${colors.blue}Student: http://localhost:5173${colors.reset}
${colors.magenta}Admin:   http://localhost:5174${colors.reset}
${colors.yellow}API:     http://localhost:8001/docs${colors.reset}
${colors.cyan}Agent:   http://localhost:8010/docs${colors.reset}
${colors.bold}Auth:    http://localhost:8002/docs${colors.reset}
${colors.bold}AppSvc:  http://localhost:8003/docs${colors.reset}
${colors.bold}Mode:    ${mode}

${colors.cyan}====================================${colors.reset}
`);

const processes = [];

function startProcess(name, command, args, cwd, color) {
  const child = spawn(command, args, {
    cwd: cwd,
    shell: true, // Use shell to correctly resolve npm.cmd/python from PATH
    stdio: ['ignore', 'pipe', 'pipe']
  });

  const prefix = `${color}[${name}]${colors.reset} `;

  child.stdout.on('data', (data) => {
    const lines = data.toString().split('\n');
    lines.forEach(line => {
      if (line.trim()) console.log(`${prefix}${line}`);
    });
  });

  child.stderr.on('data', (data) => {
    const text = data.toString();
    // Filter out harmless shutdown tracebacks and Python deprecation warnings
    const silencePatterns = [
      'KeyboardInterrupt',
      'asyncio.exceptions.CancelledError',
      'DeprecationWarning',
      'deprecated and slated for removal',
      'on_event is deprecated',
      'use lifespan event handlers',
      'use inspect.iscoroutinefunction',
      'Unable connect to', // Kafka not running locally
      'CategoryInfo',
      'FullyQualifiedErrorId',
      'NativeCommandError',
      '_UnionGenericAlias',
      'VersionedUnionType',
      'ParentContainsErrorRecordException',
    ];
    if (silencePatterns.some(p => text.includes(p))) return;
    const lines = text.split('\n');
    lines.forEach(line => {
      if (line.trim()) console.error(`${prefix}${colors.red}${line}${colors.reset}`);
    });
  });

  child.on('close', (code) => {
    if (code !== 0 && code !== null && code !== 1) { // Exit code 1 on Ctrl+C is common for bun
      console.log(`${prefix}${colors.red}Exited with code ${code}${colors.reset}`);
    }
  });

  processes.push(child);
}

function checkService(url) {
  return new Promise((resolve) => {
    http.get(url, (res) => {
      resolve(res.statusCode === 200);
    }).on('error', () => {
      resolve(false);
    });
  });
}

function checkPort(port, host = '127.0.0.1') {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    socket.setTimeout(1000);
    socket.on('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.on('timeout', () => {
      socket.destroy();
      resolve(false);
    });
    socket.on('error', () => {
      socket.destroy();
      resolve(false);
    });
    socket.connect(port, host);
  });
}

function getRedisCommand() {
  try {
    execSync('valkey-server --version', { stdio: 'ignore' });
    return 'valkey-server';
  } catch (e) {
    try {
      execSync('redis-server --version', { stdio: 'ignore' });
      return 'redis-server';
    } catch (e2) {
      return null;
    }
  }
}

async function waitForBackend() {
  console.log(`${colors.yellow}Verifying backend services...${colors.reset}`);
  let retries = 15; // 30 seconds total
  while (retries > 0) {
    const apiUp = await checkService('http://127.0.0.1:8001/health');
    const authUp = await checkService('http://127.0.0.1:8002/health');
    
    if (apiUp && authUp) {
      console.log(`${colors.green}✔ Backend Services Online!${colors.reset}`);
      return true;
    }
    await new Promise(r => setTimeout(r, 2000)); // 2-second intervals
    retries--;
  }
  console.error(`${colors.red}✘ API Gateway or Auth Service failed to start on time (30s).${colors.reset}`);
  console.error(`${colors.yellow}Please ensure python dependencies are installed and services are configured correctly.${colors.reset}`);
  return false;
}

// 2. Start services & 3. Wait for readiness
(async () => {
  const redisCmd = getRedisCommand();
  if (redisCmd) {
    startProcess('CACHE', redisCmd, [], '.', colors.magenta);
    console.log(`${colors.yellow}Waiting for Cache Service (Redis/Valkey) on 6379...${colors.reset}`);
    let redisReady = false;
    for (let i = 0; i < 15; i++) {
      if (await checkPort(6379)) {
        redisReady = true;
        console.log(`${colors.green}✔ Cache Service Online!${colors.reset}`);
        break;
      }
      await new Promise(r => setTimeout(r, 1000));
    }
    if (!redisReady) {
      console.warn(`${colors.yellow}[WARN] Cache Service failed to start or port 6379 is blocked.${colors.reset}`);
    }
  } else {
    console.warn(`${colors.yellow}[WARN] Neither redis-server nor valkey-server found. Skipping auto-start.${colors.reset}`);
  }

  startProcess('API', 'python', ['-m', 'uvicorn', 'main:app', '--reload', '--host', '127.0.0.1', '--port', '8001'], './api_gateway', colors.yellow);
  startProcess('AGENT', 'python', ['-m', 'uvicorn', 'main:app', '--reload', '--host', '127.0.0.1', '--port', '8010'], './agent_service', colors.cyan);
  startProcess('AUTH', 'python', ['-m', 'uvicorn', 'main:app', '--reload', '--host', '127.0.0.1', '--port', '8002'], './auth_service', colors.green);
  startProcess('APPSVC', 'python', ['-m', 'uvicorn', 'main:app', '--reload', '--host', '127.0.0.1', '--port', '8003'], './application_service', colors.blue);
  startProcess('UNIVSVC', 'python', ['-m', 'uvicorn', 'main:app', '--reload', '--host', '127.0.0.1', '--port', '8005'], './university_service', colors.magenta);
  startProcess('STUDENT', 'npm', ['run', 'dev', '--', '--host', '0.0.0.0', '--port', '5173', '--strictPort'], './frontend/student-app', colors.blue);
  startProcess('ADMIN', 'npm', ['run', 'dev', '--', '--host', '0.0.0.0', '--port', '5174', '--strictPort'], './frontend/admin-app', colors.magenta);

  const ready = await waitForBackend();
  if (ready) {
    console.log(`
${colors.cyan}====================================${colors.reset}
${colors.bold}${colors.green}Urpave Core is READY${colors.reset}
${colors.cyan}====================================${colors.reset}
`);
  } else {
    console.log(`
${colors.red}====================================${colors.reset}
${colors.bold}${colors.red}BACKEND NOT RESPONDING${colors.reset}
${colors.yellow}API Gateway is not running. Check service logs above.${colors.reset}
${colors.red}====================================${colors.reset}
`);
  }
})();

// 4. Graceful shutdown handler
let shuttingDown = false;
const shutdown = () => {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`\n${colors.yellow}Shutting down services safely...${colors.reset}`);
  
  processes.forEach(p => {
    try {
      if (platform() === 'win32') {
        execSync(`taskkill /pid ${p.pid} /T /F`, { stdio: 'ignore' });
      } else {
        p.kill('SIGINT');
      }
    } catch (e) {}
  });

  console.log(`${colors.green}Final port cleanup...${colors.reset}`);
  try {
    execSync('powershell -ExecutionPolicy Bypass -File scripts/clean-ports.ps1', { stdio: 'ignore' });
  } catch (e) {}

  console.log(`${colors.green}Goodbye!${colors.reset}`);
  process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
