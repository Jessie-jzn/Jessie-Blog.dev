/**
 * 首页：从 Notion 读取首页或文章库数据，按内容世界组织首页展示与国际化文案。
 */
import { GetStaticProps } from 'next';
import { NOTION_HOME_ID, NOTION_POST_ID } from '@/lib/constants';
import SiteConfig from '@/site.config';
import HomeLayout from '@/components/layouts/HomeLayout';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import { CommonSEO } from '@/components/SEO';
import * as Types from '@/lib/type';
import styles from '@/components/home/grove/Journal.module.css';
import HomeHero from '@/components/home/HomeHero';
import TechnicalGuideSection from '@/components/home/TechnicalGuideSection';
import WhvGuideSection from '@/components/home/WhvGuideSection';
import TravelGuideSection from '@/components/home/TravelGuideSection';
import HomeConsultCta from '@/components/home/HomeConsultCta';
import HomeContentWorlds from '@/components/home/HomeContentWorlds';
import HomeProjectsPreview from '@/components/home/HomeProjectsPreview';
import HomeAboutPreview from '@/components/home/HomeAboutPreview';
import { selectTechnicalPosts } from '@/lib/home/selectTechnicalPosts';
import { selectTravelPosts } from '@/lib/home/selectTravelPosts';
import { isLocalePost } from '@/lib/routing/localizedPosts';

export const getStaticProps: GetStaticProps = async ({ locale }) => {
  let posts = [] as Types.Post[];
  let technicalPosts: Types.Post[] = [];
  let whvPosts: Types.Post[] = [];
  let travelPosts: Types.Post[] = [];

  if (!SiteConfig.useCustomHomeLayout) {
    const { default: NotionService } = await import('@/lib/notion/NotionServer');
    const notionService = new NotionService();
    posts = (await notionService.getPage(NOTION_HOME_ID)) as unknown as Types.Post[];
  } else {
    const development = process.env.NODE_ENV === 'development';
    const loadArticles = async () => {
      const { default: getDataBaseList } = await import('@/lib/notion/getDataBaseList');
      const response = await getDataBaseList({ pageId: NOTION_POST_ID, from: 'home-index' });
      return ((response?.allPages || []) as Types.Post[]).filter(post =>
        isLocalePost(post, locale || 'zh')
      );
    };
    if (development) {
      const { previewPosts } = await import('@/lib/home/previewPosts');
      let timer: ReturnType<typeof setTimeout> | undefined;
      try {
        posts = process.env.NOTION_API_KEY ? await Promise.race([
          loadArticles(),
          new Promise<never>((_, reject) => {
            timer = setTimeout(() => reject(new Error('Preview timeout')), 4500);
          }),
        ]) : previewPosts(locale);
      } catch (error) {
        console.warn('Notion unavailable. Using local article previews.', error);
        posts = previewPosts(locale);
      } finally {
        clearTimeout(timer);
      }
    } else {
      posts = await loadArticles();
    }

    whvPosts = posts
      .filter(
        (p) =>
          (p.category || '').toLowerCase().includes('whv') ||
          (p.category || '').toLowerCase().includes('job')
      )
      .slice(0, 6);

    if (whvPosts.length === 0) whvPosts = posts.slice(0, 4);
    travelPosts = selectTravelPosts(posts, whvPosts);
  }

  technicalPosts = selectTechnicalPosts(posts);

  return {
    props: {
      technicalPosts,
      whvPosts,
      travelPosts,
      ...(await serverSideTranslations(locale || 'en', ['common', 'home'])),
    },
    revalidate: 300,
  };
};

interface HomeProps {
  technicalPosts: Types.Post[];
  whvPosts: Types.Post[];
  travelPosts: Types.Post[];
}

const Home = ({ technicalPosts, whvPosts, travelPosts }: HomeProps) => {
  const { t } = useTranslation('home');

  return (
    <div className='min-h-screen bg-canvas text-ink'>
      <CommonSEO
        title={t('landing.seoTitle')}
        description={t('landing.seoDescription')}
      />

      <div>
        <HomeHero email={SiteConfig.email} />

        <div className={styles.journal}>
          <HomeContentWorlds />

          <HomeProjectsPreview />

          <HomeAboutPreview />

          <TechnicalGuideSection posts={technicalPosts} />

          <WhvGuideSection posts={whvPosts} />

          <TravelGuideSection sectionId='travel-guides' posts={travelPosts} />

          <HomeConsultCta />
        </div>
      </div>
    </div>
  );
};

Home.getLayout = (page: React.ReactElement) => {
  return <HomeLayout>{page}</HomeLayout>;
};

export default Home;
