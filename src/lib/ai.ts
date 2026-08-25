/**
 * AI Assistant — Rule-based fallback + optional OpenAI-compatible LLM.
 */
import { query, queryOne, db } from './db';

export interface AIRecommendation {
  productId: string;
  name: string;
  reason: string;
  url: string;
}

export interface AIResponse {
  message: string;
  recommendations: AIRecommendation[];
  relatedWiki?: { title: string; slug: string }[];
  relatedProjects?: { name: string; slug: string }[];
  engine: 'llm' | 'rules';
}

interface ParsedIntent {
  payloadKg?: number;
  dof?: number;
  maxPriceUsd?: number;
  category?: 'industrial' | 'collaborative' | 'mobile' | 'humanoid' | 'service' | 'quadruped' | 'gripper' | 'arm';
  brands?: string[];
  useCase?: string;
  rawQuery: string;
}

const BRAND_KEYWORDS: Record<string, string[]> = {
  'KUKA': ['kuka'],
  'ABB': ['abb'],
  'FANUC': ['fanuc'],
  'Yaskawa': ['yaskawa', 'motoman'],
  'Universal Robots': ['ur', 'universal robots', 'ur5', 'ur10', 'ur20', 'ur30'],
  'Unitree': ['unitree', 'go1', 'go2', 'g1', 'h1', 'h2'],
  'Fourier': ['fourier', 'gr-1', 'gr-2'],
  'Agility Robotics': ['agility', 'digit'],
  'Apptronik': ['apptronik', 'apollo'],
  'Figure': ['figure', 'figure 01', 'figure 02'],
  'Boston Dynamics': ['boston dynamics', 'spot', 'atlas'],
  'Pudu Robotics': ['pudu', 'bellabot', 'kettybot'],
  'UBTECH': ['ubtech', 'walker'],
  'AgiBot': ['agibot', '远征', '远征', '灵犀'],
  'Realman': ['realman', '越疆'],
  'Elephant Robotics': ['elephant', 'mycobot'],
  'DOOSAN': ['doosan'],
  'Techman': ['techman'],
  'Hanwha': ['hanwha'],
  'Omron': ['omron', 'tm12'],
  'Rokae': ['rokae'],
  'Aubo': ['aubo', '遨博'],
  'JAKA': ['jaka', '节卡'],
  'Estun': ['estun'],
};

function parseIntent(query: string): ParsedIntent {
  const q = query.toLowerCase();
  const intent: ParsedIntent = { rawQuery: query };

  const payloadMatch = q.match(/(\d+(?:\.\d+)?)\s*(kg|kilo)/);
  if (payloadMatch) intent.payloadKg = parseFloat(payloadMatch[1]);

  const dofMatch = q.match(/(\d+)\s*(dof|axis|自由度|轴)/);
  if (dofMatch) intent.dof = parseInt(dofMatch[1]);

  const priceMatch = q.match(/(?:under|below|<|less than|预算|低于)\s*\$?\s*(\d+(?:,\d{3})*(?:\.\d+)?)\s*k?\b/);
  if (priceMatch) {
    const n = parseFloat(priceMatch[1].replace(/,/g, ''));
    intent.maxPriceUsd = priceMatch[0].includes('k') ? n * 1000 : n;
  } else {
    const usdMatch = q.match(/\$?\s*(\d+(?:,\d{3})*)\s*(?:usd|dollar)/);
    if (usdMatch) intent.maxPriceUsd = parseFloat(usdMatch[1].replace(/,/g, ''));
  }

  if (/cobot|协作/.test(q)) intent.category = 'collaborative';
  else if (/humanoid|人形/.test(q)) intent.category = 'humanoid';
  else if (/quadruped|四足|机器狗|spot|go2/.test(q)) intent.category = 'quadruped';
  else if (/mobile|amr|agv|移动/.test(q)) intent.category = 'mobile';
  else if (/industrial|工业|articulated|关节臂/.test(q)) intent.category = 'industrial';
  else if (/service|服务/.test(q)) intent.category = 'service';
  else if (/gripper|夹爪|灵巧手/.test(q)) intent.category = 'gripper';
  else if (/arm|机械臂|robot arm/.test(q)) intent.category = 'arm';

  for (const [brand, keywords] of Object.entries(BRAND_KEYWORDS)) {
    if (keywords.some((k) => q.includes(k))) {
      intent.brands = intent.brands || [];
      intent.brands.push(brand);
    }
  }

  if (/weld|焊接/.test(q)) intent.useCase = 'welding';
  else if (/pick|抓取|pick.and.place/.test(q)) intent.useCase = 'pick_and_place';
  else if (/paint|喷涂/.test(q)) intent.useCase = 'painting';
  else if (/assembl|装配/.test(q)) intent.useCase = 'assembly';
  else if (/inspect|检测/.test(q)) intent.useCase = 'inspection';
  else if (/delivery|送餐|配送/.test(q)) intent.useCase = 'delivery';

  return intent;
}

interface ProductRow {
  id: string;
  name: string;
  slug: string;
  specs_json: string;
  price: number;
  category_id: string;
  model: string;
}

async function recommend(intent: ParsedIntent): Promise<AIRecommendation[]> {
  // Build WHERE clause
  const wheres: string[] = ["status = 'active'"];
  const params: any[] = [];

  if (intent.category) {
    const catMap: Record<string, string> = {
      industrial: 'industrial-arm',
      collaborative: 'cobot',
      humanoid: 'humanoid',
      quadruped: 'quadruped',
      mobile: 'mobile-robot',
      service: 'service-robot',
      gripper: 'gripper',
      arm: 'arm',
    };
    wheres.push('category_id = ?');
    params.push(catMap[intent.category] || intent.category);
  }

  if (intent.maxPriceUsd) {
    wheres.push('price <= ?');
    params.push(intent.maxPriceUsd * 100);
  }

  const sql = `SELECT id, name, slug, specs_json, price, category_id, model FROM products WHERE ${wheres.join(' AND ')} ORDER BY view_count DESC LIMIT 50`;
  let candidates = query<ProductRow>(sql, params);

  if (intent.payloadKg) {
    candidates = candidates.filter((p) => {
      const specs = safeJson<{ payload_kg?: number }>(p.specs_json, {});
      const payload = specs.payload_kg;
      if (!payload) return true;
      return payload >= intent.payloadKg! * 0.8;
    });
  }

  if (intent.dof) {
    candidates = candidates.filter((p) => {
      const specs = safeJson<{ dof?: number }>(p.specs_json, {});
      const dof = specs.dof;
      if (!dof) return true;
      return dof >= intent.dof! - 1;
    });
  }

  if (intent.brands && intent.brands.length > 0) {
    const brandFiltered = candidates.filter((p) =>
      intent.brands!.some((b) => (p.model || '').toLowerCase().includes(b.toLowerCase()))
    );
    if (brandFiltered.length > 0) candidates = brandFiltered;
  }

  return candidates.slice(0, 5).map((p) => {
    const specs = safeJson<{ payload_kg?: number; dof?: number }>(p.specs_json, {});
    const reasons: string[] = [];
    if (intent.payloadKg && specs.payload_kg) {
      reasons.push(`${specs.payload_kg}kg payload`);
    }
    if (intent.dof && specs.dof) {
      reasons.push(`${specs.dof}-DOF`);
    }
    if (intent.maxPriceUsd && p.price) {
      reasons.push(`under $${(p.price / 100).toLocaleString()}`);
    }
    if (intent.useCase) {
      reasons.push(`good for ${intent.useCase.replace('_', ' ')}`);
    }
    if (reasons.length === 0) reasons.push('top-rated match');

    return {
      productId: p.id,
      name: p.name,
      reason: reasons.join(' · '),
      url: `/products/${p.slug}`,
    };
  });
}

function safeJson<T = unknown>(text: string | null | undefined, fallback: T): T {
  if (!text) return fallback;
  try { return JSON.parse(text) as T; } catch { return fallback; }
}

function buildRuleResponse(intent: ParsedIntent, recs: AIRecommendation[]): string {
  if (recs.length === 0) {
    return `I couldn't find an exact match for "${intent.rawQuery}". Try being more specific — e.g. "6-DOF cobot, 5kg payload, under $25k" or "humanoid robot for research".`;
  }
  const parts: string[] = [`Based on your query, I found ${recs.length} robot(s) that match:`];
  if (intent.category) parts.push(`Category: ${intent.category}`);
  if (intent.payloadKg) parts.push(`Payload: ~${intent.payloadKg}kg`);
  if (intent.dof) parts.push(`DOF: ${intent.dof}+`);
  if (intent.maxPriceUsd) parts.push(`Budget: under $${intent.maxPriceUsd.toLocaleString()}`);
  if (intent.brands?.length) parts.push(`Brand preference: ${intent.brands.join(', ')}`);
  return parts.join(' · ');
}

export async function askAssistant(q: string): Promise<AIResponse> {
  const intent = parseIntent(q);
  const recs = await recommend(intent);

  let relatedWiki: { title: string; slug: string }[] = [];
  if (intent.category || intent.useCase) {
    const keyword = intent.useCase || intent.category || '';
    const wikiHits = query<{ title: string; slug: string }>(
      `SELECT title, slug FROM wiki_pages WHERE title LIKE ? OR excerpt LIKE ? LIMIT 3`,
      [`%${keyword}%`, `%${keyword}%`]
    );
    relatedWiki = wikiHits;
  }

  let relatedProjects: { name: string; slug: string }[] = [];
  if (intent.category) {
    const catMap: Record<string, string> = {
      humanoid: 'humanoid',
      quadruped: 'quadruped',
      arm: 'arm',
      gripper: 'gripper',
      mobile: 'mobile',
    };
    const mapped = catMap[intent.category];
    if (mapped) {
      const projectHits = query<{ name: string; slug: string }>(
        `SELECT name, slug FROM projects WHERE category = ? LIMIT 3`,
        [mapped]
      );
      relatedProjects = projectHits;
    }
  }

  if (process.env.OPENAI_API_KEY) {
    try {
      const llmResp = await callLLM(q, recs, relatedWiki, relatedProjects);
      return { ...llmResp, engine: 'llm' };
    } catch (e) {
      console.error('LLM failed, falling back to rules', e);
    }
  }

  return {
    message: buildRuleResponse(intent, recs),
    recommendations: recs,
    relatedWiki,
    relatedProjects,
    engine: 'rules',
  };
}

async function callLLM(
  query: string,
  recs: AIRecommendation[],
  wiki: { title: string; slug: string }[],
  projects: { name: string; slug: string }[]
): Promise<Omit<AIResponse, 'engine'>> {
  const base = process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1';
  const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';

  const context = `User query: ${query}

Recommended products:
${recs.map((r) => `- ${r.name} (${r.url}) — ${r.reason}`).join('\n')}

Related wiki:
${wiki.map((w) => `- ${w.title} (/wiki/${w.slug})`).join('\n')}

Related open-source projects:
${projects.map((p) => `- ${p.name} (/projects/${p.slug})`).join('\n')}`;

  const resp = await fetch(`${base}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        {
          role: 'system',
          content:
            'You are RoboHub AI, an expert robotics advisor. Given a user query and pre-filtered recommendations from our database, provide a concise 1-3 sentence answer in the same language as the user, mentioning the most relevant recommendations by name. Be specific, friendly, and helpful. No fluff.',
        },
        { role: 'user', content: context },
      ],
      max_tokens: 300,
      temperature: 0.3,
    }),
  });

  if (!resp.ok) throw new Error(`LLM ${resp.status}`);
  const data = await resp.json();
  const message = data.choices?.[0]?.message?.content || 'Here are my recommendations:';

  return { message, recommendations: recs, relatedWiki: wiki, relatedProjects: projects };
}
