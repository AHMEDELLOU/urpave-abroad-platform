import { exec, spawn } from 'child_process';
import { platform } from 'os';

// ANSI escape codes for coloring terminal output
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

// Clear the terminal for a clean output
console.clear();

// Command to open the browser based on the OS
const openBrowser = (url) => {
  const startCmd = platform() === 'win32' ? 'start' : platform() === 'darwin' ? 'open' : 'xdg-open';
  exec(`${startCmd} ${url}`);
};

// Check if Docker is running
exec('docker info', (error) => {
  let dockerStatus = `${colors.green}🐳 Docker:
Running and ready for docker compose${colors.reset}`;

  if (error) {
    dockerStatus = `${colors.red}❌ Docker Desktop is not running
(To use containerized services, please open Docker Desktop manually)${colors.reset}`;
  }

  // Print the professional startup dashboard
  console.log(`
${colors.cyan}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${colors.reset}
${colors.bold}${colors.green}🚀 Urpave Abroad Environment${colors.reset}
${colors.cyan}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${colors.reset}

${colors.blue}🌍 Student Frontend:${colors.reset}
http://localhost:5173

${colors.magenta}🛠️ Admin Frontend:${colors.reset}
http://localhost:5174

${colors.yellow}🔌 Backend API Gateway:${colors.reset}
http://localhost:8000/docs

${dockerStatus}

${colors.cyan}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${colors.reset}
  `);

  // Open the student app automatically in the default browser
  openBrowser('http://localhost:5173');

  // Start the actual development servers using concurrently
  const child = spawn('bunx', ['kill-port', '5173', '5174', '8000', '&&', 'bun', 'run', 'start:services'], {
    stdio: 'inherit', // Pipes the output directly to the terminal
    shell: true
  });

  child.on('error', (err) => {
    console.error(`${colors.red}Failed to start services: ${err.message}${colors.reset}`);
  });
});
