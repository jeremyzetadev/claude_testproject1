// PostToolUse hook (Write|Edit): after a file under server/src/ is written,
// tell Claude to run the server-code-review skill, and the
// server-api-test skill when a route/service/validator has no test yet.
import fs from 'node:fs';
import path from 'node:path';

let input = '';
process.stdin.on('data', (d) => (input += d));
process.stdin.on('end', () => {
  let payload;
  try {
    payload = JSON.parse(input);
  } catch {
    return; // nothing usable: stay silent
  }

  const filePath = payload.tool_input?.file_path || payload.tool_response?.filePath;
  if (!filePath) return;

  const projectDir = process.env.CLAUDE_PROJECT_DIR || payload.cwd || process.cwd();
  const rel = path.relative(projectDir, path.resolve(filePath)).split(path.sep).join('/');
  if (!rel.startsWith('server/src/')) return; // tests, client and everything else: skip

  const srcRel = rel.slice('server/src/'.length); // e.g. routes/groceryRoutes.js
  const messages = [
    `You just wrote ${rel}. Before reporting this work as done, run the server-code-review skill on the new or changed server/src code: check that the server tests pass and the endpoints answer correctly, review the logic, and fix it only if it is broken.`,
  ];

  const needsTest =
    srcRel.endsWith('.js') &&
    /^(routes|services|validators)\//.test(srcRel) &&
    srcRel !== 'routes/index.js';
  if (needsTest) {
    const testRel = `server/tests/${srcRel.replace(/\.js$/, '.test.js')}`;
    if (!fs.existsSync(path.join(projectDir, testRel))) {
      messages.push(
        `${rel} has no test yet: run the server-api-test skill to create ${testRel}.`
      );
    }
  }

  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'PostToolUse',
        additionalContext: messages.join(' '),
      },
    })
  );
});
