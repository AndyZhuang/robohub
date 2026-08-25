'use client';

import { useState } from 'react';
import { Sparkles, Send, Bot, User as UserIcon, ShoppingCart, BookOpen, Code2, Wrench } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface AIMessage {
  role: 'user' | 'assistant';
  content: string;
  recommendations?: Array<{ productId: string; name: string; reason: string; url: string }>;
  relatedWiki?: Array<{ title: string; slug: string }>;
  relatedProjects?: Array<{ name: string; slug: string }>;
  engine?: 'llm' | 'rules';
}

export function AIAssistantClient({ locale }: { locale: string }) {
  const prefix = `/${locale}`;
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState<AIMessage[]>([
    {
      role: 'assistant',
      content: locale === 'zh'
        ? '你好！我是 RoboHub AI 助手。问我任何关于机器人的问题，比如"我需要一台 6 轴 5kg 负载的协作臂，预算 2 万美元"或"Unitree G1 怎么用 ROS2 控制？"'
        : "Hi! I'm RoboHub AI. Ask me anything about robots — e.g. 'I need a 6-DOF cobot with 5kg payload under $20k' or 'How do I control Unitree G1 with ROS2?'",
    },
  ]);
  const [busy, setBusy] = useState(false);

  const examples = locale === 'zh'
    ? [
        '6 轴 5kg 协作臂，预算 2 万美元',
        '适合研究的人形机器人',
        'Unitree G1 怎么用 ROS2 控制？',
        '4kg 负载的工业臂',
        '入门级机械臂给初学者',
      ]
    : [
        '6-DOF cobot, 5kg payload, under $20k',
        'Best humanoid for embodied AI research',
        'How to control Unitree G1 with ROS2?',
        'Industrial arm with 4kg payload',
        'Beginner-friendly 3D-printable arm',
      ];

  async function send(q?: string) {
    const text = (q ?? query).trim();
    if (!text || busy) return;
    setQuery('');
    setMessages((m) => [...m, { role: 'user', content: text }]);
    setBusy(true);
    try {
      const r = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: text, locale }),
      });
      const data = await r.json();
      setMessages((m) => [...m, {
        role: 'assistant',
        content: data.message || 'No response',
        recommendations: data.recommendations,
        relatedWiki: data.relatedWiki,
        relatedProjects: data.relatedProjects,
        engine: data.engine,
      }]);
    } catch (e: any) {
      setMessages((m) => [...m, { role: 'assistant', content: 'Error: ' + (e?.message || e) }]);
    }
    setBusy(false);
  }

  return (
    <div className="container py-8 max-w-4xl">
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-primary" />
          {locale === 'zh' ? 'RoboHub AI 助手' : 'RoboHub AI Assistant'}
        </h1>
        <p className="text-muted-foreground mt-1">
          {locale === 'zh' ? '问任何关于机器人的问题。获得智能推荐。' : 'Ask anything about robots. Get smart recommendations.'}
        </p>
      </div>

      <div className="space-y-4 mb-6 max-h-[600px] overflow-y-auto">
        {messages.map((m, i) => (
          <div key={i} className={`flex gap-3 ${m.role === 'user' ? 'justify-end' : ''}`}>
            {m.role === 'assistant' && (
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white shrink-0">
                <Bot className="w-5 h-5" />
              </div>
            )}
            <div className={`flex-1 max-w-2xl ${m.role === 'user' ? 'order-2' : ''}`}>
              <Card className={m.role === 'user' ? 'bg-primary text-primary-foreground' : ''}>
                <CardContent className="p-4">
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{m.content}</p>

                  {m.recommendations && m.recommendations.length > 0 && (
                    <div className="mt-4 space-y-2">
                      <div className="text-xs font-medium opacity-70">Recommended products:</div>
                      {m.recommendations.map((r) => (
                        <Link key={r.productId} href={`${prefix}${r.url}`} className="block p-2 rounded bg-background/50 hover:bg-background/80">
                          <div className="flex items-center gap-2">
                            <ShoppingCart className="w-4 h-4 text-cyan-600" />
                            <span className="font-medium text-foreground text-sm">{r.name}</span>
                          </div>
                          <div className="text-xs text-muted-foreground mt-1">{r.reason}</div>
                        </Link>
                      ))}
                    </div>
                  )}

                  {m.relatedWiki && m.relatedWiki.length > 0 && (
                    <div className="mt-4 space-y-2">
                      <div className="text-xs font-medium opacity-70 flex items-center gap-1"><BookOpen className="w-3 h-3" /> Related Wiki:</div>
                      {m.relatedWiki.map((w) => (
                        <Link key={w.slug} href={`${prefix}/wiki/${w.slug}`} className="block p-2 rounded bg-background/50 hover:bg-background/80 text-sm">
                          {w.title}
                        </Link>
                      ))}
                    </div>
                  )}

                  {m.relatedProjects && m.relatedProjects.length > 0 && (
                    <div className="mt-4 space-y-2">
                      <div className="text-xs font-medium opacity-70 flex items-center gap-1"><Code2 className="w-3 h-3" /> Open-source Projects:</div>
                      {m.relatedProjects.map((p) => (
                        <Link key={p.slug} href={`${prefix}/projects/${p.slug}`} className="block p-2 rounded bg-background/50 hover:bg-background/80 text-sm">
                          {p.name}
                        </Link>
                      ))}
                    </div>
                  )}

                  {m.engine && (
                    <div className="mt-3 pt-3 border-t border-current/10 text-xs opacity-50">
                      {m.engine === 'llm' ? 'Powered by LLM' : 'Rule-based engine'}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
            {m.role === 'user' && (
              <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center shrink-0">
                <UserIcon className="w-5 h-5" />
              </div>
            )}
          </div>
        ))}
        {busy && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white shrink-0">
              <Bot className="w-5 h-5" />
            </div>
            <Card>
              <CardContent className="p-4 text-sm text-muted-foreground">
                {locale === 'zh' ? '思考中...' : 'Thinking...'}
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      {messages.length === 1 && (
        <div className="mb-6">
          <div className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1">
            <Wrench className="w-3 h-3" /> {locale === 'zh' ? '试试这些问题' : 'Try asking'}
          </div>
          <div className="flex flex-wrap gap-2">
            {examples.map((e) => (
              <button
                key={e}
                onClick={() => send(e)}
                className="px-3 py-1.5 text-sm rounded-full border bg-card hover:bg-muted transition-colors"
                disabled={busy}
              >
                {e}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="sticky bottom-4 flex gap-2">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && send()}
          placeholder={locale === 'zh' ? '问任何关于机器人的问题...' : 'Ask anything about robots...'}
          className="flex-1 px-4 py-3 rounded-lg border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
          disabled={busy}
        />
        <Button onClick={() => send()} disabled={!query.trim() || busy}>
          <Send className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
