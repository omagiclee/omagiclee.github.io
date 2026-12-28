'use strict';

const fs = require('node:fs');

// CI and ordinary terminal runs keep the project's original launch options.
function connectOptions(speech = false) {
  const dir = process.env.CODEX_PLAYWRIGHT_DIR;
  if (dir === undefined) return undefined;
  if (!/^\/private\/tmp\/codex-pw-[a-zA-Z0-9]{6}$/.test(dir))
    throw Error('Invalid isolated browser directory');
  const stat = fs.lstatSync(dir);
  if (!stat.isDirectory() || stat.uid !== process.getuid() || (stat.mode & 0o077))
    throw Error('Expected a private browser directory');
  const profile = JSON.parse(fs.readFileSync(dir + '/profile.json', 'utf8'));
  if (profile.version !== require('playwright/package.json').version || profile.speech !== speech)
    throw Error('Isolated browser version or media profile mismatch');
  const wsEndpoint = fs.readFileSync(dir + '/connection', 'utf8');
  if (!/^ws:\/\/127\.0\.0\.1:\d+\/[0-9a-f]{64}$/.test(wsEndpoint))
    throw Error('Expected a local Playwright server');
  return { wsEndpoint, timeout: 10000 };
}

async function openBrowser(chromium, options, speech = false) {
  const connection = connectOptions(speech);
  if (!connection) return chromium.launch(options);
  try { return await chromium.connect(connection.wsEndpoint, { timeout: connection.timeout }); }
  catch { throw Error('Isolated browser connection failed'); }
}

module.exports = { connectOptions, openBrowser };
