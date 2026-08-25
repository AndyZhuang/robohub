'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { Search, Bot, Menu, X, User, LogIn, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { Locale, localeNames } from '@/lib/i18n';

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
  const [query, setQuery] = useState('');

  const prefix = `/${locale}`;
  const nav: NavItem[] = [
    { href: `${prefix}/products`, label: messages.nav.products },
    { href: `${prefix}/qa`, label: messages.nav.qa },
    { href: `${prefix}/wiki`, label: messages.nav.wiki },
    { href: `${prefix}/projects`, label: messages.nav.projects },
    { href: `${prefix}/community`, label: messages.nav.community },
    { href: `${prefix}/ai`, label: messages.nav.ai },
  ];

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + '/');

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`${prefix}/search?q=${encodeURIComponent(query.trim())}`);
      setSearchOpen(false);
    }
  };

  const switchLocale = (newLocale: Locale) => {
    const segs = pathname.split('/').filter(Boolean);
    if (isLocale(segs[0])) segs.shift();
    router.push(`/${newLocale}${segs.length ? '/' + segs.join('/') : ''}`);
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center gap-4">
        <Link href={prefix} className="flex items-center gap-2 font-bold text-xl shrink-0">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white">
            <Bot className="w-5 h-5" />
          </div>
          <span className="hidden sm:inline">{messages.site.name}</span>
        </Link>

        <nav className="hidden lg:flex items-center gap-1 flex-1">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'px-3 py-2 rounded-md text-sm font-medium transition-colors',
                isActive(item.href)
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted'
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 ml-auto">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSearchOpen(!searchOpen)}
            aria-label="Search"
          >
            <Search className="w-4 h-4" />
          </Button>

          <div className="hidden md:flex items-center gap-1">
            <Globe className="w-4 h-4 text-muted-foreground" />
            {(['en', 'zh'] as Locale[]).map((l) => (
              <button
                key={l}
                onClick={() => switchLocale(l)}
                className={cn(
                  'px-2 py-1 text-xs rounded font-medium',
                  locale === l ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {localeNames[l]}
              </button>
            ))}
          </div>

          {user ? (
            <Link href={`${prefix}/dashboard`}>
              <Button variant="ghost" size="sm" className="gap-2">
                <User className="w-4 h-4" />
                <span className="hidden sm:inline">{user.name || user.email}</span>
              </Button>
            </Link>
          ) : (
            <Link href={`${prefix}/auth/login`}>
              <Button size="sm" className="gap-2">
                <LogIn className="w-4 h-4" />
                <span className="hidden sm:inline">{messages.nav.signin}</span>
              </Button>
            </Link>
          )}

          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </Button>
        </div>
      </div>

      {searchOpen && (
        <div className="border-t bg-background p-4">
          <form onSubmit={onSearch} className="container flex gap-2">
            <Input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={messages.common.search_placeholder}
              className="flex-1"
            />
            <Button type="submit">Search</Button>
          </form>
        </div>
      )}

      {mobileOpen && (
        <nav className="lg:hidden border-t p-4 space-y-1">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                'block px-3 py-2 rounded-md text-sm font-medium',
                isActive(item.href)
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted-foreground hover:bg-muted'
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}

function isLocale(v: string): v is Locale {
  return v === 'en' || v === 'zh';
}
