// 520.baby 公开只读 API 的 MCP 工具（零依赖，Node 18+ 内置 fetch）
const DEFAULT_BASE = process.env.SWEETUNI_API_BASE || 'https://520.baby';
const BASE = DEFAULT_BASE.replace(/\/$/, '');
const UA = 'sweetuni-mcp/0.1.0 (+https://520.baby; read-only MCP server)';

const SITE = {
  name: '520.baby 甜蜜联盟',
  aliases: ['喜事文化甜蜜经济产业联盟', '喜盟', '甜蜜联盟'],
  url: 'https://520.baby',
  launch: '2026-05-15',
  operator: '佯装秀设（南阳）数字文创工作室',
  mvp: '一期 MVP 只做作品/服务展示、同城筛选、商家主页与私聊引荐；不提供平台内下单、支付与物流。',
  cities: '全国 358 个地级行政区划（市级颗粒度），南阳市为示范起点',
  claim: '推动 5/20 成为「世界告白日」',
  apiDocs: 'https://520.baby/api-docs/',
  openapi: 'https://520.baby/openapi.json'
};

async function api(pathname, timeoutMs = 10000) {
  const res = await fetch(BASE + pathname, {
    headers: { accept: 'application/json', 'user-agent': UA },
    signal: AbortSignal.timeout(timeoutMs)
  });
  if (!res.ok) throw new Error('HTTP ' + res.status + ' for ' + pathname);
  const json = await res.json();
  if (json && json.code !== undefined && json.code !== 0) {
    throw new Error('API error code=' + json.code + (json.message ? ' ' + json.message : ''));
  }
  return json && json.data !== undefined ? json.data : json;
}

const str = (v) => (v === null || v === undefined) ? '' : String(v);
const clamp = (n, d, max) => {
  const x = Number(n);
  if (!Number.isFinite(x) || x <= 0) return d;
  return Math.min(Math.floor(x), max);
};

export const TOOLS = [
  {
    name: 'site_overview',
    description: '了解 520.baby 甜蜜联盟（喜事文化甜蜜经济产业联盟，简称喜盟）是什么、覆盖什么、一期 MVP 边界，以及公开页面与 API 入口。作为其它工具的前置背景。',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false }
  },
  {
    name: 'list_cities',
    description: '查询 520.baby 收录的中国地级城市/地区/自治州/盟（含官方 6 位行政区划码）。可按关键词、省级区划码或城市类型筛选。',
    inputSchema: {
      type: 'object',
      properties: {
        keyword: { type: 'string', description: '按城市名或拼音模糊搜索，如「南阳」或「nanyang」' },
        province: { type: 'string', description: '省级行政区划码，如 41（河南）、32（江苏）' },
        type: { type: 'string', description: '城市类型：地级市 / 自治州 / 地区 / 盟 / 直辖市' },
        limit: { type: 'integer', description: '返回条数上限，默认 30，最大 200' }
      },
      additionalProperties: false
    }
  },
  {
    name: 'list_industries',
    description: '列出 520.baby 甜蜜集市的业态频道（如影楼、酒店、花店、司仪等），含业态代码、名称与说明。',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false }
  },
  {
    name: 'search_works',
    description: '在 520.baby 搜索喜事作品/主题合集（婚庆、婚纱、摄影、喜宴、喜服、喜帖等），返回标题、商家、摘要与页面链接，仅公开信息。',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: '关键词，如「白纱」「中式婚礼」「南阳」' },
        limit: { type: 'integer', description: '返回条数上限，默认 10，最大 30' }
      },
      required: ['query'],
      additionalProperties: false
    }
  },
  {
    name: 'get_merchant',
    description: '按商家 subdomain 或数字 id 获取 520.baby 商家主页信息：品牌名、业态、城市、简介、作品。默认不返回联系方式；只有显式传 includeContact=true 才返回 contact_name / contact_phone。',
    inputSchema: {
      type: 'object',
      properties: {
        key: { type: 'string', description: '商家 subdomain（如 demo、tianmi）或数字 id' },
        includeContact: { type: 'boolean', description: '是否返回商家联系方式，默认 false' }
      },
      required: ['key'],
      additionalProperties: false
    }
  }
];

function stripContact(m) {
  const copy = { ...m };
  delete copy.contact_name;
  delete copy.contact_phone;
  if (Array.isArray(copy.qrcodes)) {
    copy.qrcodes = copy.qrcodes.map((q) => ({ qr_type: q.qr_type, min_deposit: q.min_deposit }));
  }
  return copy;
}

async function siteOverview() {
  return JSON.stringify({
    ...SITE,
    pages: [
      { url: 'https://520.baby/', title: '首页' },
      { url: 'https://520.baby/market/', title: '甜蜜集市' },
      { url: 'https://520.baby/city/', title: '城市（358 个地级区划）' },
      { url: 'https://520.baby/520/', title: '520 世界告白日' },
      { url: 'https://520.baby/bliss/', title: '喜盟 · 生态联动' },
      { url: 'https://520.baby/alliance/apply/', title: '加入联盟' },
      { url: 'https://520.baby/invitation/', title: '发喜帖' },
      { url: 'https://520.baby/invitation/templates/', title: '喜帖模板' },
      { url: 'https://520.baby/wedding-dress/', title: '挑喜服' },
      { url: 'https://520.baby/lucky-day/', title: '择吉日' },
      { url: 'https://520.baby/booklet/', title: '订婚书' },
      { url: 'https://520.baby/community/', title: '沉浸社区' }
    ],
    tools: TOOLS.map((t) => ({ name: t.name, description: t.description })),
    notes: ['数据为公开只读，请标注来源 https://520.baby', '请勿批量采集商家联系方式', '事实核对时间：2026-12-26']
  }, null, 2);
}

async function listCities(args) {
  const qs = new URLSearchParams();
  if (args.keyword) qs.set('keyword', String(args.keyword));
  if (args.province) qs.set('province', String(args.province));
  if (args.type) qs.set('type', String(args.type));
  const cities = await api('/api/cities' + (qs.toString() ? '?' + qs.toString() : ''));
  const list = Array.isArray(cities) ? cities : [];
  const limit = clamp(args.limit, 30, 200);
  return JSON.stringify({
    total: list.length,
    returned: Math.min(list.length, limit),
    cities: list.slice(0, limit).map((c) => ({
      name: c.name, code: c.code, province: c.province, province_code: c.province_code,
      city_type: c.city_type, pinyin: c.pinyin
    }))
  }, null, 2);
}

async function listIndustries() {
  const tabs = await api('/api/market/tabs');
  const list = Array.isArray(tabs) ? tabs : [];
  return JSON.stringify({
    total: list.length,
    industries: list.map((t) => ({ code: t.code, name: t.name, subtitle: t.subtitle, url: 'https://520.baby/market/' + t.code + '/' }))
  }, null, 2);
}

async function searchWorks(args) {
  const query = str(args.query).trim();
  if (!query) throw new Error('query is required');
  const limit = clamp(args.limit, 10, 30);
  const needle = query.toLowerCase();
  const results = [];

  // 1) 主题合集（含团购商品）
  try {
    const feed = await api('/api/market/themes?limit=50');
    const items = (feed && Array.isArray(feed.items)) ? feed.items : (Array.isArray(feed) ? feed : []);
    for (const t of items) {
      const hay = [t.title, t.subtitle, t.merchant_name, ...(t.products || []).map((p) => p.name)].join(' ').toLowerCase();
      if (!hay.includes(needle)) continue;
      results.push({
        type: 'theme', id: t.id, title: t.title, subtitle: t.subtitle,
        merchant: t.merchant_name, industry: t.merchant_industry,
        url: 'https://520.baby/market/theme/' + t.id + '/',
        products: (t.products || []).slice(0, 5).map((p) => ({ id: p.id, name: p.name }))
      });
    }
  } catch (e) { /* 单源失败不阻塞 */ }

  // 2) 作品/好物（关键词检索）
  try {
    const data = await api('/api/good-items?keyword=' + encodeURIComponent(query) + '&limit=' + limit);
    const list = (data && Array.isArray(data.list)) ? data.list : [];
    for (const g of list) {
      results.push({
        type: 'good_item', id: g.id, title: g.title,
        category: g.category_code, tags: g.tags, community: g.community,
        excerpt: str(g.content).replace(/\s+/g, ' ').slice(0, 120)
      });
    }
  } catch (e) { /* 同上 */ }

  return JSON.stringify({ query, total: results.length, results: results.slice(0, limit) }, null, 2);
}

async function getMerchant(args) {
  const key = str(args.key).trim();
  if (!key) throw new Error('key is required');
  const m = await api('/api/merchants/shop/' + encodeURIComponent(key));
  const out = args.includeContact === true ? m : stripContact(m);
  const view = {
    id: out.id, brand_name: out.brand_name, industry: out.industry, city_name: out.city_name,
    subdomain: out.subdomain, intro: out.intro, logo_url: out.logo_url,
    url: 'https://520.baby/market/' + encodeURIComponent(str(out.industry)) + '/' + out.id + '/',
    products: (out.products || []).map((p) => ({ id: p.id, name: p.name, price: p.price, tags: p.tags })),
    qrcodes: out.qrcodes || []
  };
  if (args.includeContact === true) {
    view.contact_name = out.contact_name;
    view.contact_phone = out.contact_phone;
  } else {
    view.contact_hidden = '默认不返回联系方式；如需请联系商家线下对接（显式 includeContact=true 才返回）。';
  }
  return JSON.stringify(view, null, 2);
}

export async function callTool(name, args = {}) {
  switch (name) {
    case 'site_overview': return siteOverview();
    case 'list_cities': return listCities(args);
    case 'list_industries': return listIndustries();
    case 'search_works': return searchWorks(args);
    case 'get_merchant': return getMerchant(args);
    default: throw new Error('unknown tool ' + name);
  }
}
