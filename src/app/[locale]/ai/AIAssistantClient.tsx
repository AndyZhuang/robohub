'use client';

import { useState, useMemo } from 'react';
import { Sparkles, Send, Bot, User as UserIcon, ShoppingCart, BookOpen, Code2, Wrench } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export interface ProductForAI {
  id: string;
  slug: string;
  name: string;
  tagline: string | null;
  price: number;
  currency: string;
  specs_json: string | null;
  brand_name: string | null;
  category_name: string | null;
}

interface AIMessage {
  role: 'user' | 'assistant';
  content: string;
  recommendations?: Array<{ productId: string; name: string; reason: string; url: string }>;
}

function safeSpecs(p: ProductForAI): Record<string, any> {
  if (!p.specs_json) return {};
  try { return JSON.parse(p.specs_json); } catch { return {}; }
}

function runRuleEngine(query: string, products: ProductForAI[], locale: string): { content: string; recommendations: AIMessage['recommendations']; } {
  const q = query.toLowerCase();
  const prefix = `/${locale}`;

  // Intent extraction
  const intents: Record<string, boolean> = {
    humanoid: /humanoid|人形/.test(q),
    cobot: /cobot|collaborative|协作|6[- ]dof/.test(q),
    quadruped: /quadruped|robot dog|四足|spot|go2/.test(q),
    industrial: /industrial|arm|工业|机械臂|6[- ]axis|6[- ]dof/.test(q),
    drone: /drone|uav|无人机/.test(q),
    component: /gripper|end[- ]effector|夹爪|grip/.test(q),
    beginner: /beginner|学习|starter|入门|education|教育/.test(q),
    research: /research|lab|研究|ros2|ros /.test(q),
  };

  // Extract numeric constraints
  const maxPrice = (q.match(/under\s*\$?\s*(\d+)k?/) || q.match(/<\s*\$?\s*(\d+)k?/) || q.match(/预算.*?(\d+)/))?.[1];
  const minPayload = (q.match(/(\d+)\s*kg/) || q.match(/(\d+)\s*公斤/))?.[1];
  const minDof = (q.match(/(\d+)[- ]?(?:dof|axis|自由度)/))?.[1];

  // Filter
  let candidates = products.filter((p) => {
    const specs = safeSpecs(p);
    const haystack = (p.name + ' ' + (p.tagline || '') + ' ' + (p.brand_name || '') + ' ' + (p.category_name || '')).toLowerCase();
    const cat = (p.category_name || '').toLowerCase();
    if (intents.humanoid && !/humanoid/.test(cat) && !/humanoid/.test(haystack)) return false;
    if (intents.cobot && !/cobot|collaborative/.test(cat) && !/cobot|collaborative/.test(haystack)) return false;
    if (intents.quadruped && !/quadruped/.test(cat) && !/quadruped|spot|go2/.test(haystack)) return false;
    if (intents.industrial && !/industrial|arm/.test(cat) && !/industrial|arm/.test(haystack)) return false;
    if (intents.drone && !/drone|uav/.test(cat) && !/drone|uav/.test(haystack)) return false;
    if (intents.component && !/gripper|end-effector|component/.test(cat) && !/gripper|end-effector|component/.test(haystack)) return false;
    if (intents.research && !(specs.ros2 || /ros2|research/.test(haystack))) return false;
    if (intents.beginner && !(/beginner|education|diy|starter/.test(haystack) || (p.price || 0) < 100000)) return false;
    if (minPayload && specs.payload_kg && parseFloat(specs.payload_kg) < parseFloat(minPayload)) return false;
    if (minDof && specs.dof && parseFloat(specs.dof) < parseFloat(minDof)) return false;
    if (maxPrice) {
      const max = parseInt(maxPrice) * (maxPrice.length === 1 ? 1000 : 1);
      if (p.price && p.price > max * 100) return false;
    }
    return true;
  });

  if (candidates.length === 0) candidates = products.slice(0, 5);
  candidates = candidates.slice(0, 3);

  const recommendations = candidates.map((p) => ({
    productId: p.id,
    name: p.name,
    reason: (p.tagline || '').slice(0, 100) || `${p.brand_name || ''} — ${p.category_name || 'robot'}`,
    url: `${prefix}/products/${p.slug}`,
  }));

  const summary = recommendations.length > 0
    ? (locale === 'zh'
        ? `我为你找到 ${recommendations.length} 个匹配项。建议从左侧推荐开始,每个都有详细规格和品牌对比。`
        : `I found ${recommendations.length} matches for you. Start with the top recommendation — each card has full specs and brand context.`)
    : (locale === 'zh'
        ? '没有完全匹配项。我推荐一些热门产品,你可以从中了解大致范围。'
        : "No exact match. Here are some popular picks so you can see what's available.");

  return { content: summary, recommendations };
}

export function AIAssistantClient({ locale, products }: { locale: string; products: ProductForAI[] }) {
  const prefix = `/${locale}`;
  const [queryText, setQueryText] = useState('');
  const [messages, setMessages] = useState<AIMessage[]>([
    {
      role: 'assistant',
      content: locale === 'zh'
        ? '你好！我是 RoboHub AI 助手。问我任何关于机器人的问题,比如"我需要一台 6 轴 5kg 负载的协作臂,预算 2 万美元"或"Unitree G1 怎么用 ROS2 控制?"'
        : "Hi! I'm RoboHub AI. Ask me anything about robots — e.g. 'I need a 6-DOF cobot with 5kg payload under $20k' or 'How do I control Unitree G1 with ROS2?'",
    },
  ]);
  const [busy, setBusy] = useState(false);

  const examples = locale === 'zh'
    ? ['6 轴 5kg 协作臂, 预算 2 万美元', '适合研究的人形机器人', 'Unitree G1 怎么用 ROS2 控制?', '4kg 负载的工业臂', '入门级机械臂给初学者']
    : ['6-DOF cobot, 5kg payload, under $20k', 'Best humanoid for embodied AI research', 'How to control Unitree G1 with ROS2?', 'Industrial arm with 4kg payload', 'Beginner-friendly 3D-printable arm'];

  const productLookup = useMemo(() => {
    const m = new Map<string, ProductForAI>();
    products.forEach((p) => m.set(p.id, p));
    return m;
  }, [products]);

  function send(q?: string) {
    const text = (q ?? queryText).trim();
    if (!text || busy) return;
    setQueryText('');
    setMessages((m) => [...m, { role: 'user', content: text }]);
    setBusy(true);
    setTimeout(() => {
      const result = runRuleEngine(text, products, locale);
      setMessages((m) => [...m, { role: 'assistant', content: result.content, recommendations: result.recommendations }]);
      setBusy(false);
    }, 250);
  }

  return (
    <div className="container py-8 max-w-4xl">
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-primary" />
          {locale === 'zh' ? 'RoboHub AI 助手' : 'RoboHub AI Assistant'}
        </h1>
        <p className="text-muted-foreground mt-1 text-sm">
          {locale === 'zh'
            ? '基于规则引擎的本地助手 · 立即响应 · 无需 API key · 可选 LLM 升级'
            : 'Local rule-based engine · Instant response · No API key needed · Optional LLM upgrade'}
        </p>
      </div>

      <Card className="mb-4">
        <CardContent className="p-4 space-y-3">
          {messages.map((m, idx) => (
            <div key={idx} className={`flex gap-3 ${m.role === 'user' ? 'justify-end' : ''}`}>
              {m.role === 'assistant' && (
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4 text-primary" />
                </div>
              )}
              <div className={`max-w-[80%] rounded-lg p-3 ${m.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                <p className="text-sm whitespace-pre-line">{m.content}</p>
                {m.recommendations && m.recommendations.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {m.recommendations.map((r) => {
                      const p = productLookup.get(r.productId);
                      return (
                        <Link key={r.productId} href={r.url} className="block p-3 rounded-md bg-background hover:bg-background/70 border transition-colors">
                          <div className="flex items-start gap-2">
                            <ShoppingCart className="w-4 h-4 text-cyan-600 mt-0.5 shrink-0" />
                            <div className="flex-1 min-w-0">
                              <div className="font-medium text-sm">{r.name}</div>
                              {p && <div className="text-xs text-muted-foreground">{p.brand_name} · {p.category_name}</div>}
                              <p className="text-xs text-muted-foreground mt-1">{r.reason}</p>
                            </div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
              {m.role === 'user' && (
                <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center shrink-0">
                  <UserIcon className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          {examples.map((ex, i) => (
            <button key={i} onClick={() => send(ex)} className="text-xs px-3 py-1.5 rounded-full border hover:bg-muted transition-colors">
              {ex}
            </button>
          ))}
        </div>
        <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex gap-2">
          <input
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder={locale === 'zh' ? '问我任何关于机器人的问题…' : 'Ask me anything about robots…'}
            className="flex-1 px-4 py-2 rounded-lg border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <Button type="submit" disabled={busy}>
            <Send className="w-4 h-4" />
          </Button>
        </form>
      </div>
    </div>
  );
}
