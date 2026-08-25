import Link from 'next/link';
import { Bot, Github, Twitter, Linkedin } from 'lucide-react';

interface FooterProps {
  locale: string;
  messages: any;
}

export function Footer({ locale, messages }: FooterProps) {
  const prefix = `/${locale}`;
  return (
    <footer className="border-t bg-muted/30 mt-16">
      <div className="container py-12">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
          <div className="col-span-2">
            <Link href={prefix} className="flex items-center gap-2 font-bold text-xl mb-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white">
                <Bot className="w-5 h-5" />
              </div>
              {messages.site.name}
            </Link>
            <p className="text-sm text-muted-foreground max-w-md">
              {messages.site.description}
            </p>
            <div className="flex gap-2 mt-4">
              <a href="https://github.com" className="text-muted-foreground hover:text-foreground">
                <Github className="w-5 h-5" />
              </a>
              <a href="https://twitter.com" className="text-muted-foreground hover:text-foreground">
                <Twitter className="w-5 h-5" />
              </a>
              <a href="https://linkedin.com" className="text-muted-foreground hover:text-foreground">
                <Linkedin className="w-5 h-5" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-sm mb-3">Platform</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href={`${prefix}/products`} className="hover:text-foreground">{messages.nav.products}</Link></li>
              <li><Link href={`${prefix}/qa`} className="hover:text-foreground">{messages.nav.qa}</Link></li>
              <li><Link href={`${prefix}/wiki`} className="hover:text-foreground">{messages.nav.wiki}</Link></li>
              <li><Link href={`${prefix}/projects`} className="hover:text-foreground">{messages.nav.projects}</Link></li>
              <li><Link href={`${prefix}/community`} className="hover:text-foreground">{messages.nav.community}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-sm mb-3">Resources</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href={`${prefix}/ai`} className="hover:text-foreground">{messages.nav.ai}</Link></li>
              <li><Link href={`${prefix}/about`} className="hover:text-foreground">About</Link></li>
              <li><Link href={`${prefix}/about/help`} className="hover:text-foreground">Help</Link></li>
              <li><Link href={`${prefix}/about/contact`} className="hover:text-foreground">Contact</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-sm mb-3">For Business</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href={`${prefix}/dashboard/products/new`} className="hover:text-foreground">List a robot</Link></li>
              <li><Link href={`${prefix}/about/partners`} className="hover:text-foreground">Partner program</Link></li>
              <li><Link href={`${prefix}/about/api`} className="hover:text-foreground">Data API</Link></li>
              <li><Link href={`${prefix}/about/advertise`} className="hover:text-foreground">Advertise</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t mt-8 pt-6 flex flex-col sm:flex-row justify-between gap-4 text-xs text-muted-foreground">
          <div>© {new Date().getFullYear()} RoboHub. All rights reserved.</div>
          <div className="flex gap-4">
            <Link href={`${prefix}/about/privacy`} className="hover:text-foreground">Privacy</Link>
            <Link href={`${prefix}/about/terms`} className="hover:text-foreground">Terms</Link>
            <Link href={`${prefix}/about/cookies`} className="hover:text-foreground">Cookies</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
