import Link from 'next/link';
import { ArrowLeft, Construction } from 'lucide-react';
import { getMessages } from '@/lib/messages';
import { isLocale, type Locale } from '@/lib/i18n';
import { notFound } from 'next/navigation';

export const dynamic = 'force-static';

export function generateStaticParams() {
  return ['help', 'contact', 'partners', 'api', 'advertise', 'privacy', 'terms', 'cookies'].flatMap((slug) =>
    [{ slug: [slug] }]
  );
}

const TITLES: Record<string, Record<Locale, string>> = {
  help: { en: 'Help Center', zh: '帮助中心', ja: 'ヘルプセンター', ko: '도움말 센터' },
  contact: { en: 'Contact Us', zh: '联系我们', ja: 'お問い合わせ', ko: '문의하기' },
  partners: { en: 'Partner Program', zh: '合作伙伴', ja: 'パートナープログラム', ko: '파트너 프로그램' },
  api: { en: 'Data API', zh: '数据 API', ja: 'データ API', ko: '데이터 API' },
  advertise: { en: 'Advertise', zh: '广告合作', ja: '広告掲載', ko: '광고' },
  privacy: { en: 'Privacy Policy', zh: '隐私政策', ja: 'プライバシーポリシー', ko: '개인정보 처리방침' },
  terms: { en: 'Terms of Service', zh: '服务条款', ja: '利用規約', ko: '이용약관' },
  cookies: { en: 'Cookie Policy', zh: 'Cookie 政策', ja: 'Cookie ポリシー', ko: '쿠키 정책' },
};

const DESCRIPTIONS: Record<string, Record<Locale, string>> = {
  help: { en: 'Browse help articles or contact support.', zh: '浏览帮助文章,或联系支持团队。', ja: 'ヘルプ記事を見るか、サポートにお問い合わせください。', ko: '도움말 글 확인 또는 지원팀 문의.' },
  contact: { en: 'We are here to help. Reach out any time.', zh: '我们随时为你服务。', ja: 'いつでもお問い合わせください。', ko: '언제든 문의하세요.' },
  partners: { en: 'Grow with the global robotics community.', zh: '与全球机器人社区共同成长。', ja: 'グローバルロボットコミュニティと共に成長。', ko: '글로벌 로봇 커뮤니티와 함께 성장.' },
  api: { en: 'Public REST API. Coming soon.', zh: '公开 REST API。即将推出。', ja: '公開 REST API。近日公開。', ko: '공개 REST API. 곧 출시.' },
  advertise: { en: 'Reach 50,000+ robotics professionals.', zh: '触达 5 万+ 行业用户。', ja: '5万人以上のロボット業界にリーチ。', ko: '5만 명 이상 도달.' },
  privacy: { en: 'How we handle your data.', zh: '我们如何处理你的数据。', ja: 'データの取り扱いについて。', ko: '데이터 처리 방법.' },
  terms: { en: 'Rules of using the platform.', zh: '使用平台规则。', ja: 'プラットフォーム利用ルール。', ko: '플랫폼 이용 규칙.' },
  cookies: { en: 'How we use cookies.', zh: '我们如何使用 Cookie。', ja: 'Cookie の使用方法。', ko: '쿠키 사용 방법.' },
};

const BACK_LABEL: Record<Locale, string> = {
  en: 'Back to Home', zh: '返回首页', ja: 'ホームへ', ko: '홈으로',
};

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string; slug?: string[] }>;
}) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const safeLocale = locale as Locale;
  const messages = getMessages(safeLocale);
  const key = (slug && slug[0]) || '';
  const title = TITLES[key]?.[safeLocale] || (slug ? slug.join('/') : messages.about.title);
  const desc = DESCRIPTIONS[key]?.[safeLocale] || (safeLocale === 'zh' ? '此页面正在准备中。' : 'This page is being prepared.');

  return (
    <div className="container py-16 max-w-3xl">
      <Link href={`/${safeLocale}`} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft className="w-4 h-4" /> {messages.site.name}
      </Link>
      <div className="rounded-lg border bg-card text-card-foreground shadow-sm p-12 text-center">
        <Construction className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
        <h1 className="text-3xl font-bold mb-2">{title}</h1>
        <p className="text-muted-foreground mb-6">{desc}</p>
        <Link
          href={`/${safeLocale}`}
          className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2"
        >
          {BACK_LABEL[safeLocale]}
        </Link>
      </div>
    </div>
  );
}
