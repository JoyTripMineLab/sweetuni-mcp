// 冒烟测试：启动 stdio server，走完 initialize → tools/list → 每个工具各调一次
import { spawn } from 'node:child_process';
import readline from 'node:readline';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const bin = path.join(__dirname, '../bin/sweetuni-mcp.js');
const child = spawn(process.execPath, [bin], { stdio: ['pipe', 'pipe', 'inherit'] });
const rl = readline.createInterface({ input: child.stdout });
const pending = new Map();
let nextId = 1;
rl.on('line', (line) => {
  const msg = JSON.parse(line);
  if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
});
function request(method, params) {
  const id = nextId++;
  return new Promise((resolve, reject) => {
    pending.set(id, resolve);
    child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
    setTimeout(() => reject(new Error('timeout: ' + method)), 20000).unref();
  });
}
function notify(method, params) {
  child.stdin.write(JSON.stringify({ jsonrpc: '2.0', method, params }) + '\n');
}

const init = await request('initialize', { protocolVersion: '2025-03-26', capabilities: {}, clientInfo: { name: 'smoke', version: '0' } });
if (!init.result || !init.result.serverInfo) throw new Error('initialize failed: ' + JSON.stringify(init));
console.log('initialize ok: ' + init.result.serverInfo.name + ' ' + init.result.serverInfo.version + ' (protocol ' + init.result.protocolVersion + ')');
notify('notifications/initialized', {});

const list = await request('tools/list', {});
console.log('tools: ' + list.result.tools.map((t) => t.name).join(', '));
if (list.result.tools.length !== 5) throw new Error('expected 5 tools');

const calls = [
  ['site_overview', {}],
  ['list_cities', { keyword: '南阳', limit: 3 }],
  ['list_industries', {}],
  ['search_works', { query: '白纱', limit: 5 }],
  ['get_merchant', { key: 'demo' }],
  ['get_merchant', { key: 'demo', includeContact: true }]
];
for (const [name, args] of calls) {
  const r = await request('tools/call', { name, arguments: args });
  const text = r.result && r.result.content && r.result.content[0] && r.result.content[0].text || '';
  if (r.result.isError) throw new Error(name + ' failed: ' + text);
  const bad = /"contact_(name|phone)"\s*:/.test(text) && !(name === 'get_merchant' && args.includeContact === true);
  if (bad) throw new Error(name + ' leaked contact fields');
  console.log('OK ' + name + JSON.stringify(args) + ' -> ' + text.replace(/\s+/g, ' ').slice(0, 140));
}
child.kill();
console.log('smoke: all good');
