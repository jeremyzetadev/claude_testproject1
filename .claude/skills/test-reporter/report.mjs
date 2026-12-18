#!/usr/bin/env node
// Test reporter: runs every check in the repo and prints one terminal report.
//
//   node .claude/skills/test-reporter/report.mjs [options]
//
//   --title "..."   heading for the report (e.g. the change being checked)
//   --note  "..."   a manual check that was done (e.g. a browser run); repeatable.
//                   Start it with "FAIL:" to mark it as failed.
//   --out   <file>  also write the report (without colours) to this file
//   --skip  <step>  skip server-tests, client-tests or client-build; repeatable
//
// Exit code is 1 when any check failed, so it can gate a commit.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');

// ---- arguments -------------------------------------------------------------
const args = process.argv.slice(2);
const opts = { title: 'Test report', notes: [], out: null, skip: new Set() };
for (let i = 0; i < args.length; i++) {
  const [flag, value] = [args[i], args[i + 1]];
  if (flag === '--title') opts.title = value, i++;
  else if (flag === '--note') opts.notes.push(value), i++;
  else if (flag === '--out') opts.out = value, i++;
  else if (flag === '--skip') opts.skip.add(value), i++;
}

// ---- output helpers ----------------------------------------------------------
const useColor = process.stdout.isTTY || process.env.FORCE_COLOR;
const paint = (code) => (s) => (useColor ? `\x1b[${code}m${s}\x1b[0m` : s);
const green = paint('32');
const red = paint('31');
const yellow = paint('33');
const dim = paint('2');
const bold = paint('1');
const stripAnsi = (s) => s.replace(/\x1b\[[0-9;]*m/g, '');
const lines = [];
const out = (s = '') => lines.push(s);
const ms = (n) => (n >= 1000 ? `${(n / 1000).toFixed(1)}s` : `${Math.round(n)}ms`);
const WIDTH = 72;
const rule = (ch = '─') => ch.repeat(WIDTH);

// ---- checks ------------------------------------------------------------------
function runVitest(project) {
  const outFile = path.join(os.tmpdir(), `vitest-${project}-${process.pid}.json`);
  const started = Date.now();
  const res = spawnSync('npx', ['vitest', 'run', '--reporter=json', `--outputFile=${outFile}`], {
    cwd: path.join(repo, project),
    encoding: 'utf8',
    env: { ...process.env, CI: '1' },
  });
  const duration = Date.now() - started;
  let json = null;
  try {
    json = JSON.parse(fs.readFileSync(outFile, 'utf8'));
    fs.rmSync(outFile, { force: true });
  } catch {
    // vitest crashed before writing results
  }
  if (!json) {
    return {
      name: `${project} tests`,
      ok: false,
      duration,
      summary: 'did not run',
      details: [(res.stderr || res.stdout || '').trim().split('\n').slice(-15).join('\n')],
      files: [],
    };
  }
  const files = json.testResults.map((f) => {
    const tests = f.assertionResults;
    return {
      file: path.relative(path.join(repo, project), f.name),
      passed: tests.filter((t) => t.status === 'passed').length,
      failed: tests.filter((t) => t.status === 'failed'),
      skipped: tests.filter((t) => t.status !== 'passed' && t.status !== 'failed').length,
      duration: (f.endTime ?? 0) - (f.startTime ?? 0),
      error: f.status === 'failed' && tests.length === 0 ? f.message : null,
    };
  });
  const ok = json.success && json.numFailedTests === 0;
  return {
    name: `${project} tests`,
    ok,
    duration,
    summary: `${json.numPassedTests}/${json.numTotalTests} passed in ${files.length} files`,
    files,
    details: [],
  };
}

function runBuild() {
  const started = Date.now();
  const res = spawnSync('npm', ['run', 'build'], { cwd: path.join(repo, 'client'), encoding: 'utf8' });
  const output = `${res.stdout}\n${res.stderr}`;
  const ok = res.status === 0;
  const size = [...output.matchAll(/dist\/(\S+)\s+([\d.]+ kB)/g)].map((m) => `${m[1]} ${m[2]}`);
  return {
    name: 'client build',
    ok,
    duration: Date.now() - started,
    summary: ok ? `built (${size.join(', ') || 'ok'})` : 'build failed',
    details: ok ? [] : [stripAnsi(output).trim().split('\n').slice(-15).join('\n')],
    files: [],
  };
}

function git(...a) {
  const r = spawnSync('git', a, { cwd: repo, encoding: 'utf8' });
  return r.status === 0 ? r.stdout.trim() : '';
}

// ---- run -----------------------------------------------------------------------
const steps = [];
if (!opts.skip.has('server-tests')) steps.push(runVitest('server'));
if (!opts.skip.has('client-tests')) steps.push(runVitest('client'));
if (!opts.skip.has('client-build')) steps.push(runBuild());

const notes = opts.notes.map((n) => {
  const failed = /^FAIL:/i.test(n);
  return { ok: !failed, text: n.replace(/^(FAIL|OK):\s*/i, '') };
});
const allOk = steps.every((s) => s.ok) && notes.every((n) => n.ok);

// ---- report --------------------------------------------------------------------
const branch = git('branch', '--show-current');
const head = git('log', '-1', '--format=%h %s');
const changed = git('status', '--short').split('\n').filter(Boolean);

out(bold(rule('═')));
out(bold(` ${opts.title}`));
out(dim(` ${new Date().toLocaleString()} · branch ${branch || '?'} · HEAD ${head || '?'}`));
out(dim(` ${changed.length} uncommitted ${changed.length === 1 ? 'file' : 'files'}`));
out(bold(rule('═')));

for (const step of steps) {
  out();
  const mark = step.ok ? green('✔') : red('✘');
  out(`${mark} ${bold(step.name.padEnd(16))} ${step.summary} ${dim(`(${ms(step.duration)})`)}`);
  for (const f of step.files) {
    const fmark = f.failed.length || f.error ? red('✘') : green('✔');
    const counts = `${f.passed} passed${f.failed.length ? `, ${red(`${f.failed.length} failed`)}` : ''}${f.skipped ? `, ${yellow(`${f.skipped} skipped`)}` : ''}`;
    out(`   ${fmark} ${f.file.padEnd(46)} ${counts} ${dim(ms(f.duration))}`);
    for (const t of f.failed) {
      out(red(`       ✘ ${t.fullName}`));
      const msg = stripAnsi((t.failureMessages || []).join('\n')).split('\n').slice(0, 4);
      msg.forEach((m) => out(dim(`         ${m}`)));
    }
    if (f.error) out(red(`       ${stripAnsi(f.error).split('\n')[0]}`));
  }
  for (const d of step.details) d.split('\n').forEach((l) => out(dim(`   ${l}`)));
}

if (notes.length) {
  out();
  out(bold('Manual checks'));
  for (const n of notes) out(`   ${n.ok ? green('✔') : red('✘')} ${n.text}`);
}

const totals = steps
  .flatMap((s) => s.files)
  .reduce((t, f) => ({ passed: t.passed + f.passed, failed: t.failed + f.failed.length }), { passed: 0, failed: 0 });
out();
out(bold(rule('═')));
out(
  ` ${allOk ? green(bold('ALL CHECKS PASSED')) : red(bold('SOME CHECKS FAILED'))}` +
    `  ·  ${totals.passed} tests passed, ${totals.failed} failed` +
    `  ·  ${steps.filter((s) => s.ok).length}/${steps.length} steps ok` +
    (notes.length ? `  ·  ${notes.filter((n) => n.ok).length}/${notes.length} manual checks ok` : '')
);
out(bold(rule('═')));

const text = lines.join('\n');
console.log(text);
if (opts.out) {
  fs.mkdirSync(path.dirname(path.resolve(opts.out)), { recursive: true });
  fs.writeFileSync(opts.out, stripAnsi(text) + '\n');
}
process.exit(allOk ? 0 : 1);
