const fs = require('node:fs');

// 1) add short pillar descriptions + footer section titles to all 4 locales
const add = {
  en: {
    home: {
      pillar_marketplace: 'New, used & refurbished robots',
      pillar_qa: 'Technical Q&A from practitioners',
      pillar_wiki: 'Encyclopedia of robots & standards',
      pillar_projects: 'Open-source you can fork',
      pillar_community: 'Discussions, jobs & showcases',
      pillar_ai: 'Get a matched shortlist instantly',
    },
    footer: { platform: 'Platform', resources: 'Resources', business: 'For Business', subscribe: 'Stay updated', subscribe_text: 'Robot industry news, straight to your inbox.' },
  },
  zh: {
    home: {
      pillar_marketplace: '全新、二手、翻新机器人',
      pillar_qa: '一线工程师的技术问答',
      pillar_wiki: '机器人与标准百科全书',
      pillar_projects: '可直接 Fork 的开源项目',
      pillar_community: '讨论、招聘与作品展示',
      pillar_ai: '秒出匹配的选型清单',
    },
    footer: { platform: '平台', resources: '资源', business: '商业合作', subscribe: '订阅更新', subscribe_text: '机器人行业动态,直达邮箱。' },
  },
  ja: {
    home: {
      pillar_marketplace: '新品・中古・整備済ロボット',
      pillar_qa: '実践者による技術Q&A',
      pillar_wiki: 'ロボットと規格の百科事典',
      pillar_projects: 'Forkできるオープンソース',
      pillar_community: '議論・求人・作品展示',
      pillar_ai: '最適な候補を瞬時に提示',
    },
    footer: { platform: 'プラットフォーム', resources: 'リソース', business: '法人向け', subscribe: '最新情報', subscribe_text: 'ロボット業界のニュースを毎週お届け。' },
  },
  ko: {
    home: {
      pillar_marketplace: '신품·중고·리퍼 로봇',
      pillar_qa: '현업 엔지니어의 기술 Q&A',
      pillar_wiki: '로봇·표준 백과사전',
      pillar_projects: '즉시 Fork 가능한 오픈소스',
      pillar_community: '토론·채용·쇼케이스',
      pillar_ai: '딱 맞는 후보를 즉시',
    },
    footer: { platform: '플랫폼', resources: '리소스', business: '비즈니스', subscribe: '업데이트 받기', subscribe_text: '로봇 산업 뉴스를 매주 받아보세요.' },
  },
};

for (const [loc, patch] of Object.entries(add)) {
  const p = `D:/export/robohub/src/i18n/${loc}.json`;
  const j = JSON.parse(fs.readFileSync(p, 'utf8'));
  if (!j.footer) j.footer = {};
  Object.assign(j.home, patch.home);
  Object.assign(j.footer, patch.footer);
  fs.writeFileSync(p, JSON.stringify(j, null, 2) + '\n', 'utf8');
  console.log('i18n updated:', loc);
}
