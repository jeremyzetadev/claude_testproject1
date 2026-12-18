// SessionEnd hook: when Claude Code exits, stop this repo's dev servers
// (server on 5000, client on 5173), whoever started them.
//
// Safety: a process listening on one of those ports is only stopped when its
// working directory is this repo's client/ or server/ folder, so another app
// that happens to use the port is left alone. The whole process group is
// stopped (npm -> nodemon/vite -> node), so nodemon can't keep running.
//
// Also runs by hand:
//   node .claude/hooks/stop-dev-servers.mjs            stop them now
//   node .claude/hooks/stop-dev-servers.mjs --dry-run  only show what it would stop
// DEV_PORTS=5055,5174 overrides the ports (used for testing).
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const DRY_RUN = process.argv.includes('--dry-run');
const PORTS = (process.env.DEV_PORTS || '5000,5173').split(',').map(Number).filter(Boolean);
// SessionEnd also fires for /clear and /resume, which don't exit Claude Code.
const NOT_EXITING = new Set(['clear', 'resume']);

function readStdin() {
  if (process.stdin.isTTY) return Promise.resolve('');
  return new Promise((resolve) => {
    let data = '';
    process.stdin.on('data', (d) => (data += d));
    process.stdin.on('end', () => resolve(data));
    process.stdin.on('error', () => resolve(data));
  });
}

function run(cmd, args) {
  try {
    return execFileSync(cmd, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  } catch (err) {
    return err.stdout || ''; // lsof exits 1 when nothing matches
  }
}

function listenerPids(port) {
  const fromLsof = run('lsof', ['-t', `-iTCP:${port}`, '-sTCP:LISTEN']).split(/\s+/).filter(Boolean);
  if (fromLsof.length) return fromLsof.map(Number);
  // Fallback when lsof is missing: ss prints users:(("node",pid=123,fd=20))
  return [...run('ss', ['-ltnpH', `sport = :${port}`]).matchAll(/pid=(\d+)/g)].map((m) => Number(m[1]));
}

function processGroup(pid) {
  try {
    // /proc/<pid>/stat: "pid (comm) state ppid pgrp ..." (comm may contain spaces)
    const stat = fs.readFileSync(`/proc/${pid}/stat`, 'utf8');
    return Number(stat.slice(stat.lastIndexOf(')') + 2).split(' ')[2]);
  } catch {
    return null;
  }
}

function cwdOf(pid) {
  try {
    return fs.realpathSync(`/proc/${pid}/cwd`);
  } catch {
    return null;
  }
}

function isAlive(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  let payload = {};
  try {
    payload = JSON.parse((await readStdin()) || '{}');
  } catch {
    // no usable input: treat as a manual run
  }
  if (NOT_EXITING.has(payload.reason)) return;

  const projectDir = fs.realpathSync(process.env.CLAUDE_PROJECT_DIR || payload.cwd || process.cwd());
  const appDirs = ['client', 'server'].map((d) => path.join(projectDir, d));
  const ownGroup = processGroup(process.pid);

  const stopped = [];
  const skipped = [];
  const groups = new Map(); // pgid -> [pids listening]

  for (const port of PORTS) {
    for (const pid of listenerPids(port)) {
      const cwd = cwdOf(pid);
      const ours = cwd && appDirs.some((dir) => cwd === dir || cwd.startsWith(dir + path.sep));
      if (!ours) {
        skipped.push(`port ${port} (pid ${pid}, ${cwd ? `runs in ${cwd}` : 'unknown folder'})`);
        continue;
      }
      const pgid = processGroup(pid);
      // Never signal our own group (that would include Claude Code itself).
      const target = pgid && pgid !== ownGroup ? pgid : null;
      if (!groups.has(target ?? -pid)) groups.set(target ?? -pid, []);
      groups.get(target ?? -pid).push({ pid, port, cwd });
    }
  }

  for (const [key, entries] of groups) {
    const label = entries.map((e) => `${path.basename(e.cwd)} on port ${e.port}`).join(', ');
    if (DRY_RUN) {
      stopped.push(`${label} (would stop ${key > 0 ? `process group ${key}` : `pid ${-key}`})`);
      continue;
    }
    // key > 0 is a process group id: kill(-pgid) signals the whole group.
    // key < 0 is a lone pid stored negated: kill(pid) signals just that process.
    const signal = (sig) => {
      try {
        process.kill(-key, sig);
      } catch {
        // already gone
      }
    };
    signal('SIGTERM');
    for (let i = 0; i < 30 && entries.some((e) => isAlive(e.pid)); i++) await sleep(100);
    if (entries.some((e) => isAlive(e.pid))) signal('SIGKILL');
    stopped.push(label);
  }

  const parts = [];
  if (stopped.length) parts.push(`${DRY_RUN ? 'Would stop' : 'Stopped'} dev servers: ${stopped.join('; ')}.`);
  if (skipped.length) parts.push(`Left alone (not this repo): ${skipped.join('; ')}.`);
  if (!parts.length) parts.push(`No dev servers running on ports ${PORTS.join(', ')}.`);
  const message = parts.join(' ');

  if (process.stdin.isTTY || DRY_RUN) console.log(message);
  else process.stdout.write(JSON.stringify({ systemMessage: message }));
}

main();
