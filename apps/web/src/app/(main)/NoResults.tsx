import Link from 'next/link';

// dev.to's empty feed card (Forem: shared/components/NoResults.jsx + config/locales/views/stories/en.yml)
const TEXTS = {
  discover: {
    title: 'No posts found',
    description: 'Check back later for or make your own post!', // sic: dev.to's own typo
    actionText: 'Create Post',
    actionHref: '/new',
  },
  following: {
    title: 'No posts from people you follow',
    description: 'Follow some members to see their latest posts in your feed.',
    actionText: 'Back to discover tab',
    actionHref: '/discover',
  },
  curated: {
    title: 'No curated posts found',
    description: 'Check back later to see posts favorited by the community!',
    actionText: 'Back to discover tab',
    actionHref: '/discover',
  },
};

export function NoResults({ feedType }: { feedType: keyof typeof TEXTS }) {
  const t = TEXTS[feedType];
  return (
    <div className="no-results">
      <div>
        <h2 className="no-results-title">{t.title}</h2>
        <p className="no-results-text">{t.description}</p>
        <p>
          <Link href={t.actionHref} className="no-results-btn">
            {t.actionText}
          </Link>
        </p>
      </div>
    </div>
  );
}