/** 将 Notion 记录渲染为文章页，组合 SEO、目录、相关内容、广告与阅读互动数据。 */
import React, { useMemo, useEffect } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/router';
import SiteConfig from '@/site.config';
import { searchNotion } from '@/lib/notion/searchNotion';
import { NotionComponents, NotionRenderer } from 'react-notion-x';
import { Block, ExtendedRecordMap } from 'notion-types';
import * as Types from '@/lib/type';
import type { RelatedPost } from '@/lib/services/RelatedPostsService';
import styles from './styles.module.css';
import NotionPropertyValue from './NotionPropertyValue';
import { Breadcrumbs } from './NotionPageHeader';
import ArticleAside from './ArticleAside';

import { BlogSEO } from '@/components/SEO';
import { mapPageUrl, mapImageUrl } from '@/lib/notion-utils';
import AdSense from '@/components/AdSense';
import PostEngagementBar from '@/components/stats/PostEngagementBar';
import { isWhvJobPost, WHV_TOOL_URL } from '@/lib/home/whvToolPromotion';
import { useTranslation } from 'next-i18next';

const Code = dynamic(() =>
  import('react-notion-x/build/third-party/code').then(async (m) => {
    // add / remove any prism syntaxes here
    await Promise.allSettled([
      import('prismjs/components/prism-markup-templating.js'),
      import('prismjs/components/prism-markup.js'),
      import('prismjs/components/prism-bash.js'),
      import('prismjs/components/prism-c.js'),
      import('prismjs/components/prism-cpp.js'),
      import('prismjs/components/prism-csharp.js'),
      import('prismjs/components/prism-docker.js'),
      import('prismjs/components/prism-java.js'),
      import('prismjs/components/prism-js-templates.js'),
      import('prismjs/components/prism-coffeescript.js'),
      import('prismjs/components/prism-diff.js'),
      import('prismjs/components/prism-git.js'),
      import('prismjs/components/prism-go.js'),
      import('prismjs/components/prism-graphql.js'),
      import('prismjs/components/prism-handlebars.js'),
      import('prismjs/components/prism-less.js'),
      import('prismjs/components/prism-makefile.js'),
      import('prismjs/components/prism-markdown.js'),
      import('prismjs/components/prism-objectivec.js'),
      import('prismjs/components/prism-ocaml.js'),
      import('prismjs/components/prism-python.js'),
      import('prismjs/components/prism-reason.js'),
      import('prismjs/components/prism-rust.js'),
      import('prismjs/components/prism-sass.js'),
      import('prismjs/components/prism-scss.js'),
      import('prismjs/components/prism-solidity.js'),
      import('prismjs/components/prism-sql.js'),
      import('prismjs/components/prism-stylus.js'),
      import('prismjs/components/prism-swift.js'),
      import('prismjs/components/prism-wasm.js'),
      import('prismjs/components/prism-yaml.js'),
    ]);
    return m.Code;
  })
);

const Collection = dynamic(() =>
  import('react-notion-x/build/third-party/collection').then(
    (m) => m.Collection
  )
);
const Equation = dynamic(() =>
  import('react-notion-x/build/third-party/equation').then((m) => m.Equation)
);
const Modal = dynamic(() =>
  import('react-notion-x/build/third-party/modal').then((m) => m.Modal)
);
// const Pdf = dynamic(
//   () => import('react-notion-x/build/third-party/pdf').then((m) => m.Pdf),
//   {
//     ssr: false,
//   },
// );

const minTableOfContentsItems = 3;

const propertyLastEditedTimeValue = (
  { block, pageHeader }: { pageHeader: boolean; block: Block },
  defaultFn: () => React.ReactNode
) =>
  NotionPropertyValue(
    {
      type: 'lastEdited',
      block,
      pageHeader,
    },
    defaultFn
  );

const propertyDateValue = (
  {
    pageHeader,
    schema,
    block,
  }: { pageHeader: boolean; schema: any; block: Block },
  defaultFn: () => React.ReactNode
) =>
  NotionPropertyValue(
    {
      type: 'published',
      block,
      schema,
      pageHeader,
    },
    defaultFn
  );

const propertyCreatedTimeValue = (
  { pageHeader, block }: { pageHeader: boolean; block: Block },
  defaultFn: () => React.ReactNode
) =>
  NotionPropertyValue(
    {
      type: 'created',
      block,
      pageHeader,
    },
    defaultFn
  );

interface NotionPageProps {
  recordMap: ExtendedRecordMap;
  postData?: Types.PostData;
  relatedPosts?: RelatedPost[];
  seoDescription?: string | null;
}

const NotionPage: React.FC<NotionPageProps> = ({
  recordMap,
  postData,
  relatedPosts,
  seoDescription,
}) => {
  const router = useRouter();
  const { locale } = router;
  const { t } = useTranslation('home');

  useEffect(() => {
    if (!recordMap || !recordMap.block) {
      console.warn('Page not found, redirecting to home...');
      router.push('/');
      return;
    }
  }, [recordMap, router]);

  // 官方 API（notion-compat）返回的 block 保证有 id；
  // 若 fallback 到旧版 api/v3，仍可能有 value.id 缺失的 block，用 key 补齐。
  const safeRecordMap = useMemo(() => {
    if (!recordMap?.block) return recordMap;
    for (const [key, entry] of Object.entries(recordMap.block)) {
      if (entry?.value && !entry.value.id) {
        entry.value.id = key;
      }
    }
    return recordMap;
  }, [recordMap]);

  const keys = Object.keys(safeRecordMap?.block || {});
  const block = safeRecordMap?.block?.[keys[0]]?.value;

  const statsPostId = React.useMemo(() => {
    if (postData?.id) return String(postData.id).replace(/-/g, '');
    if (block?.id) return String(block.id).replace(/-/g, '');
    const k = Object.keys(safeRecordMap?.block || {})[0];
    return k ? String(k).replace(/-/g, '') : '';
  }, [postData?.id, block?.id, safeRecordMap]);

  const isBlogPost =
    block?.type === 'page' && block?.parent_table === 'collection';

  const showTableOfContents = !!isBlogPost;
  const showWhvToolPromotion = !!postData && isWhvJobPost(postData);

  const siteMapPageUrl = React.useMemo(() => {
    const params: any = {};
    const searchParams = new URLSearchParams(params);
    return mapPageUrl(safeRecordMap, searchParams);
  }, [safeRecordMap]);

  const components = useMemo(
    () => ({
      nextImage: (props: any) => (
        <Image
          {...props}
          alt={props.alt || ''}
          placeholder='blur'
          // 使用 notion-utils 提供的 shimer 或者是 base64 占位
          blurDataURL='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='
          style={{ width: '100%', height: 'auto' }}
          loading='lazy'
        />
      ),
      nextLink: Link,
      Code,
      Collection,
      Equation,
      //   Pdf,
      Modal,
      //   Tweet,
      Header: () => null,
      propertyLastEditedTimeValue,
      propertyDateValue,
      propertyCreatedTimeValue,
    }),
    []
  );
  return (
    <>
      <BlogSEO
        title={postData?.title}
        description={seoDescription ?? (postData?.summarize || SiteConfig.description)}
        createdTime={postData?.publishDay || postData?.lastEditedDay || new Date()}
        lastEditTime={postData?.lastEditedDate || new Date()}
        image={postData?.pageCover || SiteConfig.defaultPageCover}
        keywords={postData?.keywords}
        category={postData?.category}
      />
      <div className="mb-8 space-y-3">
        <Breadcrumbs postData={postData} />
        {statsPostId ? <PostEngagementBar postId={statsPostId} /> : null}
      </div>
      <div className="notion-custom-container">
        <NotionRenderer
          bodyClassName={styles.notion}
          components={components as Partial<NotionComponents>}
          recordMap={safeRecordMap}
          isShowingSearch={false}
          onHideSearch={() => {}}
          rootDomain={SiteConfig.domain}
          fullPage={true}
          previewImages={!!safeRecordMap?.preview_images}
          showCollectionViewDropdown={false}
          showTableOfContents={showTableOfContents}
          minTableOfContentsItems={minTableOfContentsItems}
          defaultPageIcon={SiteConfig.defaultPageIcon}
          defaultPageCover={SiteConfig.defaultPageCover}
          defaultPageCoverPosition={SiteConfig.defaultPageCoverPosition}
          mapPageUrl={siteMapPageUrl}
          mapImageUrl={mapImageUrl}
          searchNotion={searchNotion}
          pageAside={<ArticleAside relatedPosts={relatedPosts} />}
          // footer={footer}
        />
      </div>

      {showWhvToolPromotion ? (
        <aside className='mt-8 rounded-xl border border-line bg-primarySoft p-5 md:p-6'>
          <p className='font-semibold text-ink'>{t('landing.whv.tool.title')}</p>
          <p className='mt-2 text-sm leading-relaxed text-subtle'>
            {t('landing.whv.tool.description')}
          </p>
          <a
            href={WHV_TOOL_URL}
            className='editorial-focus mt-3 inline-block rounded-md text-sm font-medium text-primaryStrong hover:underline'
          >
            {t('landing.whv.tool.cta')}
          </a>
        </aside>
      ) : null}

      <AdSense />
    </>
  );
};
export default NotionPage;
