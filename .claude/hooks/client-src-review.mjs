// PostToolUse hook (Write|Edit): after a file under client/src/ is written,
// tell Claude to run the client-code-review skill, and the
// client-component-test skill when a component/page has no test yet.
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
  if (!rel.startsWith('client/src/')) return; // tests, server and everything else: skip

  const srcRel = rel.slice('client/src/'.length); // e.g. components/AddItemForm.jsx
  const messages = [
    `You just wrote ${rel}. Before reporting this work as done, run the client-code-review skill on the new or changed client/src code: check that it builds and that the tests pass, review the logic, and fix it only if it is broken.`,
  ];

  const isComponent =
    srcRel.endsWith('.jsx') && /^(components|pages)\//.test(srcRel);
  if (isComponent) {
    const testRel = `client/tests/${srcRel.replace(/\.jsx$/, '.test.jsx')}`;
    if (!fs.existsSync(path.join(projectDir, testRel))) {
      messages.push(
        `${rel} is a component with no test yet: run the client-component-test skill to create ${testRel}.`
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
