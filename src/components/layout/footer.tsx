import Link from 'next/link';
import { Bot, Github, Twitter, Linkedin, Mail, Heart, Sparkles } from 'lucide-react';

interface FooterProps {
  locale: string;
  messages: any;
}

export function Footer({ locale, messages }: FooterProps) {
  const prefix = `/${locale}`;
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-border/40 bg-gradient-to-b from-muted/20 to-muted/40 mt-20">
      <div className="container py-14">
        <div className="grid grid-cols-2 md:grid-cols-12 gap-8">
          <div className="col-span-2 md:col-span-4">
            <Link href={prefix} className="flex items-center gap-2.5 font-bold text-xl mb-4 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 via-blue-600 to-violet-600 flex items-center justify-center text-white shadow-lg shadow-cyan-500/25 group-hover:shadow-cyan-500/50 transition-shadow">
                <Bot className="w-5 h-5" />
              </div>
              <span className="bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                {messages.site.name}
              </span>
            </Link>
            <p className="text-sm text-muted-foreground max-w-sm leading-relaxed mb-5">
              {messages.site.description}
            </p>
            <div className="flex gap-2">
              {[
                { Icon: Github, href: 'https://github.com', label: 'GitHub' },
                { Icon: Twitter, href: 'https://twitter.com', label: 'Twitter' },
                { Icon: Linkedin, href: 'https://linkedin.com', label: 'LinkedIn' },
                { Icon: Mail, href: 'mailto:hello@robohub.example', label: 'Email' },
              ].map(({ Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="w-9 h-9 rounded-lg border bg-card hover:bg-primary hover:text-primary-foreground hover:border-primary flex items-center justify-center transition-colors"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          <div className="col-span-1 md:col-span-2">
            <h4 className="font-semibold text-sm mb-4">{messages.nav.products}</h4>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <li><Link href={`${prefix}/products`} className="hover:text-foreground transition-colors">{messages.nav.products}</Link></li>
              <li><Link href={`${prefix}/qa`} className="hover:text-foreground transition-colors">{messages.nav.qa}</Link></li>
              <li><Link href={`${prefix}/wiki`} className="hover:text-foreground transition-colors">{messages.nav.wiki}</Link></li>
              <li><Link href={`${prefix}/projects`} className="hover:text-foreground transition-colors">{messages.nav.projects}</Link></li>
              <li><Link href={`${prefix}/community`} className="hover:text-foreground transition-colors">{messages.nav.community}</Link></li>
            </ul>
          </div>

          <div className="col-span-1 md:col-span-2">
            <h4 className="font-semibold text-sm mb-4">{messages.nav.ai}</h4>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <li><Link href={`${prefix}/ai`} className="hover:text-foreground transition-colors flex items-center gap-1.5"><Sparkles className="w-3.5 h-3.5" /> {messages.nav.ai}</Link></li>
              <li><Link href={`${prefix}/search`} className="hover:text-foreground transition-colors">{messages.common.search_placeholder}</Link></li>
              <li><Link href={`${prefix}/about`} className="hover:text-foreground transition-colors">{messages.about.title}</Link></li>
              <li><Link href={`${prefix}/about/help`} className="hover:text-foreground transition-colors">{messages.about.help_title}</Link></li>
              <li><Link href={`${prefix}/about/contact`} className="hover:text-foreground transition-colors">{messages.about.contact_title}</Link></li>
            </ul>
          </div>

          <div className="col-span-2 md:col-span-2">
            <h4 className="font-semibold text-sm mb-4">{messages.about.partners_title}</h4>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <li><Link href={`${prefix}/dashboard/products/new`} className="hover:text-foreground transition-colors">{messages.nav.sell}</Link></li>
              <li><Link href={`${prefix}/about/partners`} className="hover:text-foreground transition-colors">{messages.about.partners_title}</Link></li>
              <li><Link href={`${prefix}/about/api`} className="hover:text-foreground transition-colors">{messages.about.api_title}</Link></li>
              <li><Link href={`${prefix}/about/advertise`} className="hover:text-foreground transition-colors">{messages.about.advertise_title}</Link></li>
            </ul>
          </div>

          <div className="col-span-2 md:col-span-2">
            <h4 className="font-semibold text-sm mb-4">Stay updated</h4>
            <p className="text-sm text-muted-foreground mb-3">
              {locale === 'zh' ? '订阅我们的 newsletter,获取行业最新动态。' : 'Subscribe to our newsletter for industry updates.'}
            </p>
            <form className="flex gap-2" onSubmit={(e) => e.preventDefault()}>
              <input
                type="email"
                placeholder="you@example.com"
                className="flex-1 px-3 py-2 text-sm rounded-lg border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <button type="submit" className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity">
                →
              </button>
            </form>
          </div>
        </div>

        <div className="border-t border-border/40 mt-10 pt-6 flex flex-col sm:flex-row justify-between gap-3 text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <span>© {year} {messages.site.name}. All rights reserved.</span>
            <span className="hidden sm:inline">·</span>
            <span className="hidden sm:flex items-center gap-1">Made with <Heart className="w-3 h-3 text-red-500 fill-red-500" /> for the robotics community</span>
          </div>
          <div className="flex gap-5">
            <Link href={`${prefix}/about/privacy`} className="hover:text-foreground transition-colors">{messages.about.privacy_title}</Link>
            <Link href={`${prefix}/about/terms`} className="hover:text-foreground transition-colors">{messages.about.terms_title}</Link>
            <Link href={`${prefix}/about/cookies`} className="hover:text-foreground transition-colors">{messages.about.cookies_title}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
