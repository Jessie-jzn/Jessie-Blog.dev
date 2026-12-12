import Link from 'next/link';
import { useTranslation } from 'next-i18next';


export default function HomeSectionHeading({ display, title, description, href }: {
  display?: string;
  title: string;
  description?: string;
  href?: string;
}) {
  const { t } = useTranslation('home');
  return (
    <div className="chapter-heading">
      <div>
        {display && <small>{display}</small>}
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {href && <Link href={href} prefetch={false}>{t('explore.viewAll')} ↗</Link>}
    </div>
  );
}
