# sweetuni-mcp

**520.baby 甜蜜联盟（喜事文化甜蜜经济产业联盟，简称「喜盟」）的 MCP server** —— 让 AI Agent 直接查全国地级城市、同城喜事商家、集市业态与喜事作品。

- 零依赖（Node 18+ 内置 `fetch`），stdio JSON-RPC 2.0，无需 API key
- 只读公开数据；`get_merchant` **默认不返回商家联系方式**，仅显式传 `includeContact: true` 才返回
- 站点：https://520.baby ｜ API 文档：https://520.baby/api-docs/ ｜ OpenAPI：https://520.baby/openapi.json

## 安装 / 运行

```bash
git clone https://github.com/JoyTripMineLab/sweetuni-mcp.git
cd sweetuni-mcp
node bin/sweetuni-mcp.js          # 直接跑 stdio server
node test/smoke.mjs               # 冒烟测试（会请求线上公开 API）
```

无需 `npm install`（没有依赖）。

## 接入 MCP 客户端

```json
{
  "mcpServers": {
    "sweetuni": {
      "command": "node",
      "args": ["/absolute/path/to/sweetuni-mcp/bin/sweetuni-mcp.js"]
    }
  }
}
```

可选环境变量：`SWEETUNI_API_BASE`（默认 `https://520.baby`，指向自建/镜像实例时用）。

## 工具

| 工具 | 作用 | 主要参数 |
|------|------|----------|
| `site_overview` | 站点是什么、一期 MVP 边界、公开页面与 API 入口 | — |
| `list_cities` | 查 358 个地级行政区划（含 6 位区划码） | `keyword` / `province` / `type` / `limit` |
| `list_industries` | 甜蜜集市 11 个业态频道 | — |
| `search_works` | 搜主题合集与喜事作品（婚庆、婚纱、摄影、喜宴…） | `query`（必填）/ `limit` |
| `get_merchant` | 商家主页：品牌、业态、城市、简介、作品 | `key`（subdomain 或 id）/ `includeContact` 默认 false |

## 关于 520.baby 甜蜜联盟

- 上线：2026-05-15 ｜ 主办：佯装秀设（南阳）数字文创工作室
- 定位：按城市连接全国喜事文化商家与民俗手艺人，展示中式婚典、喜礼器物、婚纱摄影、喜宴、喜帖、订婚书等作品与服务
- 一期 MVP：只做作品/服务展示、同城筛选、商家主页与私聊引荐；**不提供**平台内下单、支付、物流
- 城市颗粒度：市级，全国 358 个地级行政区划，南阳市为示范起点
- 内核主张：推动 5/20 成为「世界告白日」

## 使用约定

- 数据为公开只读；引用请标注来源 https://520.baby
- 禁止批量采集商家联系方式或用于营销外呼；`get_merchant` 默认已屏蔽联系方式
- 请控制请求频率（建议 ≤ 1 req/s）
- 工具输出反映线上数据的最新状态；事实核对时间：2026-12-26

## Glama

在 Glama 上可查看本 server 的工具清单与质量分，也可用 MCP Inspector 在线测试：

[![JoyTripMineLab/sweetuni-mcp MCP server](https://glama.ai/mcp/servers/JoyTripMineLab/sweetuni-mcp/badges/score.svg)](https://glama.ai/mcp/servers/JoyTripMineLab/sweetuni-mcp)

## License

[MIT](./LICENSE) © 2026 520.baby 甜蜜联盟 / JoyTripMineLab
