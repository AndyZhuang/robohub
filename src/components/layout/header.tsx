'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { Search, Bot, Menu, X, User, LogIn, Globe, ChevronDown, Sun, Moon, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { locales, localeNames, localeFlags, type Locale, isLocale } from '@/lib/i18n';

interface NavItem {
  href: string;
  label: string;
}

interface HeaderProps {
  locale: Locale;
  messages: any;
  user?: { name?: string | null; email?: string | null; image?: string | null } | null;
}

export function Header({ locale, messages, user }: HeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [query, setQuery] = useState('');

  useEffect(() => {
    const saved = (typeof document !== 'undefined' && document.documentElement.classList.contains('dark')) ? 'dark' : 'light';
    setTheme(saved as any);
  }, []);

  const prefix = `/${locale}`;
  const nav: NavItem[] = [
    { href: `${prefix}`, label: messages.nav.home },
    { href: `${prefix}/products`, label: messages.nav.products },
    { href: `${prefix}/qa`, label: messages.nav.qa },
    { href: `${prefix}/wiki`, label: messages.nav.wiki },
    { href: `${prefix}/projects`, label: messages.nav.projects },
    { href: `${prefix}/ai`, label: messages.nav.ai },
  ];

  const isActive = (href: string) => {
    if (href === prefix) return pathname === prefix;
    return pathname === href || pathname.startsWith(href + '/');
  };

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`${prefix}/search?q=${encodeURIComponent(query.trim())}`);
      setSearchOpen(false);
    }
  };

  const localizedPath = (newLocale: Locale) => {
    const segs = pathname.split('/').filter(Boolean);
    if (isLocale(segs[0])) segs.shift();
    return `/${newLocale}${segs.length ? '/' + segs.join('/') : ''}`;
  };

  const switchLocale = (newLocale: Locale) => {
    // persist cookie
    document.cookie = `NEXT_LOCALE=${newLocale}; path=/; max-age=${60 * 60 * 24 * 365}`;
    router.push(localizedPath(newLocale));
    setLangOpen(false);
  };

  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    if (next === 'dark') document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
    document.cookie = `theme=${next}; path=/; max-age=${60 * 60 * 24 * 365}`;
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center gap-4">
        <Link href={prefix} className="flex items-center gap-2 font-bold text-xl shrink-0 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-500 via-blue-600 to-violet-600 flex items-center justify-center text-white shadow-lg shadow-cyan-500/25 group-hover:shadow-cyan-500/50 transition-shadow">
            <Bot className="w-5 h-5" />
          </div>
          <span className="hidden sm:inline bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
            {messages.site.name}
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-0.5 flex-1">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'px-3 py-1.5 rounded-md text-sm font-medium transition-all',
                isActive(item.href)
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1 ml-auto">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSearchOpen(!searchOpen)}
            aria-label={messages.common.search_placeholder}
            className="hidden sm:inline-flex"
          >
            <Search className="w-4 h-4" />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="hidden sm:inline-flex"
          >
            {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </Button>

          {/* Language dropdown */}
          <div className="relative hidden md:block">
            <button
              onClick={() => setLangOpen(!langOpen)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-sm font-medium hover:bg-muted/60 transition-colors"
              aria-label={messages.common.language}
            >
              <span className="text-base leading-none">{localeFlags[locale]}</span>
              <span className="hidden lg:inline">{localeNames[locale]}</span>
              <ChevronDown className="w-3 h-3 opacity-60" />
            </button>
            {langOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setLangOpen(false)} />
                <div className="absolute right-0 top-full mt-1 w-44 rounded-lg border bg-popover shadow-xl z-50 overflow-hidden">
                  {locales.map((l) => (
                    <button
                      key={l}
                      onClick={() => switchLocale(l)}
                      className={cn(
                        'w-full flex items-center gap-2.5 px-3 py-2 text-sm hover:bg-muted/60 transition-colors text-left',
                        locale === l && 'bg-primary/10 text-primary font-medium'
                      )}
                    >
                      <span className="text-base leading-none">{localeFlags[l]}</span>
                      <span className="flex-1">{localeNames[l]}</span>
                      {locale === l && <span className="text-primary text-xs">✓</span>}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          {user ? (
            <Link href={`${prefix}/dashboard`}>
              <Button variant="ghost" size="sm" className="gap-2">
                <User className="w-4 h-4" />
                <span className="hidden sm:inline">{user.name || user.email}</span>
              </Button>
            </Link>
          ) : (
            <Link href={`${prefix} className="hidden sm:inline-flex gap-2 inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50"/auth/login`}>
                <LogIn className="w-4 h-4" />
                {messages.nav.signin}
              </Link>
          )}

          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </Button>
        </div>
      </div>

      {searchOpen && (
        <div className="border-t bg-background/95 backdrop-blur p-4 animate-in slide-in-from-top-2">
          <form onSubmit={onSearch} className="container flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={messages.common.search_placeholder}
                className="pl-9"
              />
            </div>
            <Button type="submit">{messages.common.search_button}</Button>
          </form>
        </div>
      )}

      {mobileOpen && (
        <nav className="lg:hidden border-t p-4 space-y-1 bg-background/95 backdrop-blur">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                'block px-3 py-2.5 rounded-md text-sm font-medium transition-colors',
                isActive(item.href)
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted-foreground hover:bg-muted/60'
              )}
            >
              {item.label}
            </Link>
          ))}
          <div className="pt-3 mt-3 border-t space-y-1">
            <div className="px-3 py-1 text-xs text-muted-foreground uppercase tracking-wider flex items-center gap-1">
              <Globe className="w-3 h-3" /> {messages.common.language}
            </div>
            {locales.map((l) => (
              <button
                key={l}
                onClick={() => { switchLocale(l); setMobileOpen(false); }}
                className={cn(
                  'w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm',
                  locale === l ? 'bg-primary/10 text-primary font-medium' : 'text-muted-foreground hover:bg-muted/60'
                )}
              >
                <span className="text-base leading-none">{localeFlags[l]}</span>
                {localeNames[l]}
              </button>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
