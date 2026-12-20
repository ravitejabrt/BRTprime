import http from 'http';
import fs from 'fs';
import path from 'path';
import net from 'net';
import { fileURLToPath } from 'url';
import { exec } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CANDIDATE_PORTS = [8080, 5173, 8000, 8888, 9000, 3000];
const DATA_DIR = path.join(__dirname, 'data');
const BACKUP_DIR = path.join(DATA_DIR, 'backups');
const DB_FILE = path.join(DATA_DIR, 'brt_accounting_database.json');
const LEGACY_DB_FILE = path.join(DATA_DIR, 'vamsi_accounting_database.json');
const DIST_DIR = path.join(__dirname, 'dist');

// Ensure directories exist
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
if (!fs.existsSync(BACKUP_DIR)) {
  fs.mkdirSync(BACKUP_DIR, { recursive: true });
}

// Migrate legacy file if needed
if (!fs.existsSync(DB_FILE) && fs.existsSync(LEGACY_DB_FILE)) {
  fs.copyFileSync(LEGACY_DB_FILE, DB_FILE);
}

// MIME types dictionary
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

function getAvailablePort(ports) {
  return new Promise((resolve) => {
    function tryNext(index) {
      if (index >= ports.length) {
        return resolve(8080);
      }
      const p = ports[index];
      const s = net.createServer();
      s.once('error', () => {
        tryNext(index + 1);
      });
      s.once('listening', () => {
        s.close(() => resolve(p));
      });
      s.listen(p, '127.0.0.1');
    }
    tryNext(0);
  });
}

// Rotate automated backups (keeps latest 15)
function createRotatedBackup(content) {
  try {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupPath = path.join(BACKUP_DIR, `brt_backup_${timestamp}.json`);
    fs.writeFileSync(backupPath, content, 'utf-8');

    // Clean old backups keeping max 15
    const files = fs.readdirSync(BACKUP_DIR).filter((f) => f.startsWith('brt_backup_') && f.endsWith('.json'));
    if (files.length > 15) {
      files.sort();
      const toDelete = files.slice(0, files.length - 15);
      for (const file of toDelete) {
        fs.unlinkSync(path.join(BACKUP_DIR, file));
      }
    }
  } catch (err) {
    console.error('Warning: Backup rotation error:', err);
  }
}

const server = http.createServer((req, res) => {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const reqUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = reqUrl.pathname;

  // 1. API: GET /api/sync or GET /api/companies (Fetch physical database file)
  if (req.method === 'GET' && (pathname === '/api/sync' || pathname === '/api/companies')) {
    try {
      if (fs.existsSync(DB_FILE)) {
        const data = fs.readFileSync(DB_FILE, 'utf-8');
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(data);
      } else if (fs.existsSync(LEGACY_DB_FILE)) {
        const data = fs.readFileSync(LEGACY_DB_FILE, 'utf-8');
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(data);
      } else {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Database file not found' }));
      }
    } catch (err) {
      console.error('Error reading database file:', err);
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Failed to read database file' }));
    }
    return;
  }

  // 2. API: POST /api/sync or POST /api/companies (Atomic write to disk on every edit)
  if (req.method === 'POST' && (pathname === '/api/sync' || pathname === '/api/companies')) {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
    });
    req.on('end', () => {
      try {
        const parsed = JSON.parse(body);
        const jsonFormatted = JSON.stringify(parsed, null, 2);

        // Atomic file write using temporary file + rename to prevent corruption
        const tempFile = DB_FILE + '.tmp';
        fs.writeFileSync(tempFile, jsonFormatted, 'utf-8');
        fs.renameSync(tempFile, DB_FILE);

        // Create timestamped snapshot in backups
        createRotatedBackup(jsonFormatted);

        const compCount = parsed.companiesStore ? Object.keys(parsed.companiesStore).length : 0;
        const now = new Date().toLocaleTimeString();
        console.log(`[BRT Database] Synced to disk successfully at ${now} (${compCount} companies)`);

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(
          JSON.stringify({
            success: true,
            timestamp: new Date().toISOString(),
            message: 'Database synced and persisted safely to disk.',
          })
        );
      } catch (err) {
        console.error('Error saving database file:', err);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Failed to save database file' }));
      }
    });
    return;
  }

  // 3. Static files from dist/
  let filePath = path.join(DIST_DIR, pathname === '/' ? 'index.html' : pathname);

  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(DIST_DIR, 'index.html');
  }

  if (fs.existsSync(filePath)) {
    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': contentType });
    fs.createReadStream(filePath).pipe(res);
  } else {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Application build not found. Please run "npm run build" first.');
  }
});

async function main() {
  const port = await getAvailablePort(CANDIDATE_PORTS);

  server.listen(port, '127.0.0.1', () => {
    const appUrl = `http://localhost:${port}`;
    console.log('=====================================================================');
    console.log('            BRT PRIME ACCOUNTING APPLICATION                         ');
    console.log('=====================================================================');
    console.log(`   Application Running At : ${appUrl}`);
    console.log(`   Physical Database File : ${DB_FILE}`);
    console.log(`   Automatic Backups Dir  : ${BACKUP_DIR}`);
    console.log('=====================================================================');
    console.log('   All accounting edits are automatically synced & saved to disk.    ');
    console.log('=====================================================================');

    // Automatically open browser on Windows
    exec(`start "" "${appUrl}"`, (err) => {
      if (err) {
        exec(`explorer "${appUrl}"`);
      }
    });
  });
}

main();
