'use client';

import type { Tag } from '@devto/contract';
import { TagLink } from '../TagLink';
import { useFollowTag } from '../useFollowTag';
import { CheckIcon, EyeOffIcon } from './icons';
import { RowMenu } from './RowMenu';

// One card on /dashboard/following_tags (Forem dashboards/_tag.html.erb). Clicking "Following" unfollows.
export function FollowedTag({ tag }: { tag: Tag }) {
  const update = useFollowTag(tag.name);

  return (
    <div className="dashboard-panel dashboard-tag" aria-busy={update.isPending}>
      <div className="dashboard-tag__header">
        <h2>
          <TagLink name={tag.name} color={tag.color} />
        </h2>
        <span>{tag.postsCount === 1 ? '1 post' : `${tag.postsCount.toLocaleString('en-US')} posts`}</span>
      </div>
      {tag.summary && <p>{tag.summary}</p>}
      <div className="dashboard-tag__actions">
        <button
          type="button"
          className="dashboard-action dashboard-tag__follow"
          aria-label={`Following tag: ${tag.name}`}
          disabled={update.isPending}
          onClick={() => update.mutate('unfollow')}
        >
          <CheckIcon size={16} />
          Following
        </button>
        <RowMenu label="Options">
          {/* only for show */}
          <button type="button" className="crayons-link crayons-link--block">
            <EyeOffIcon size={18} />
            Hide tag
          </button>
        </RowMenu>
      </div>
    </div>
  );
}