/** 组合文章页的作者资料与相关推荐，使它们在同一个 Notion 侧栏中纵向排列。 */
import React from 'react';
import type { RelatedPost } from '@/lib/services/RelatedPostsService';
import NotionPageAside from './NotionPageAside';
import Sidebar from '@/components/Sidebar';

interface ArticleAsideProps {
  relatedPosts?: RelatedPost[];
}

const ArticleAside: React.FC<ArticleAsideProps> = ({ relatedPosts }) => {
  return (
    <aside className='editorial-surface divide-y divide-line overflow-hidden rounded-2xl'>
      <Sidebar flat />
      <NotionPageAside relatedPosts={relatedPosts} />
    </aside>
  );
};

export default React.memo(ArticleAside);
