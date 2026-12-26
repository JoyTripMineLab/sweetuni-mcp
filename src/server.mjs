// 520.baby MCP server · stdio JSON-RPC 2.0（零依赖）
import readline from 'node:readline';
import { TOOLS, callTool } from './tools.mjs';

export const SERVER_INFO = { name: 'sweetuni-mcp', version: '0.1.0' };
const SUPPORTED = ['2025-06-18', '2025-03-26', '2024-11-05'];
let protocolVersion = '2025-03-26';

function send(msg) {
  process.stdout.write(JSON.stringify(msg) + '\n');
}

function reply(id, result) {
  send({ jsonrpc: '2.0', id, result });
}

function error(id, code, message, data) {
  const err = { code, message };
  if (data !== undefined) err.data = data;
  send({ jsonrpc: '2.0', id, error: err });
}

export async function handle(msg) {
  const { id, method, params } = msg || {};
  const isNotification = id === undefined || id === null;

  switch (method) {
    case 'initialize': {
      const asked = params && params.protocolVersion;
      protocolVersion = SUPPORTED.includes(asked) ? asked : '2025-03-26';
      reply(id, {
        protocolVersion,
        capabilities: { tools: { listChanged: false } },
        serverInfo: SERVER_INFO,
        instructions: '520.baby 甜蜜联盟（喜事文化甜蜜经济产业联盟 / 喜盟）公开数据查询。工具均为只读；get_merchant 默认不返回商家联系方式（需显式 includeContact=true）。'
      });
      return;
    }
    case 'notifications/initialized':
    case 'initialized':
      return;
    case 'ping':
      if (!isNotification) reply(id, {});
      return;
    case 'tools/list':
      reply(id, { tools: TOOLS });
      return;
    case 'tools/call': {
      const name = params && params.name;
      const args = (params && params.arguments) || {};
      if (!TOOLS.some((t) => t.name === name)) {
        reply(id, { content: [{ type: 'text', text: 'Unknown tool: ' + name }], isError: true });
        return;
      }
      try {
        const out = await callTool(name, args);
        reply(id, { content: [{ type: 'text', text: out }] });
      } catch (err) {
        reply(id, { content: [{ type: 'text', text: 'Error: ' + (err && err.message || err) }], isError: true });
      }
      return;
    }
    default:
      if (!isNotification) error(id, -32601, 'Method not found: ' + method);
  }
}

export async function start() {
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on('line', (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    let msg;
    try {
      msg = JSON.parse(trimmed);
    } catch {
      send({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } });
      return;
    }
    handle(msg).catch((err) => {
      if (msg && msg.id !== undefined && msg.id !== null) {
        send({ jsonrpc: '2.0', id: msg.id, error: { code: -32603, message: String(err && err.message || err) } });
      }
    });
  });
}
