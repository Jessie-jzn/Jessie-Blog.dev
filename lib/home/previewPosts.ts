import descriptions from '../seo/articleDescriptions.json';
import type { Post } from '../type';

// Local development only. Use published routes and summaries from the SEO index.
const highlights = {
  zh: [
    ['/technical-zh/personal-website-notion-database-full-stack-development/', '用 Notion 搭建个人网站'],
    ['/technical-zh/python-australia-postcode-map-tool/', '用 Python 制作澳洲邮编地图'],
    ['/technical-zh/personal-website-i18n-next-internationalization/', 'Next.js 双语网站实践'],
    ['/technical-zh/deepseek-r1-deployment/', '部署 DeepSeek R1'],
    ['/whv-zh/australia-whv-application-guide/', '澳洲打工度假申请须知'],
    ['/travel-zh/australia-whitsunday-islands-guide/', '澳洲圣灵群岛'],
    ['/travel-zh/kansai-trip-guide/', '日本关西自由行'],
    ['/travel-zh/jeju-island-3-day-itinerary-guide/', '济州岛三日行程'],
  ],
  en: [
    ['/whv-en/australia-whv-application-guide-en/', 'Applying for an Australian working holiday'],
    ['/travel-en/shanghai-happy-valley-guide-en/', 'Shanghai Happy Valley'],
    ['/travel-en/china-144-hour-visa-application-guide-2025/', 'Transit in China'],
  ],
} as const;

export function previewPosts(locale?: string): Post[] {
  return highlights[locale === 'en' ? 'en' : 'zh'].map(([path, title]) => {
    const [, category, slug] = path.split('/');
    return { id: path, title, category, slug, tags: [], summarize: descriptions[path],
      pageCover: '', pageCoverThumbnail: '' };
  });
}
