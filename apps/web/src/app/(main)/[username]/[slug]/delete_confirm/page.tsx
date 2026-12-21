import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { getMe, serverApi } from '../../../../../lib/api';
import { DeletePostButton } from './DeletePostButton';

export const metadata: Metadata = { title: 'Delete Post - DEV Community' };

type Props = { params: Promise<{ username: string; slug: string }> };

// /:username/:slug/delete_confirm (Forem articles/delete_confirm.html.erb, texts word for word)
export default async function DeletePostPage({ params }: Props) {
  const { username, slug } = await params;
  const api = await serverApi();
  const [me, res] = await Promise.all([getMe(), api.posts.get({ params: { username, slug } })]);
  if (!me) redirect('/login');
  if (res.status !== 200 || res.body.author.username !== me.username) notFound();
  const post = res.body;
  const editHref = `/${username}/${slug}/edit`;

  return (
    <div className="comment-page">
      <div className="crayons-card crayons-card--secondary text-styles text-styles--secondary text-padding comment-delete-preview">
        {post.title}
      </div>
      <div className="crayons-card text-padding">
        <h1 className="crayons-subtitle-1 comment-delete-heading">Are you sure you want to delete this article?</h1>
        <p className="comment-delete-text">
          You cannot undo this action, perhaps you just want to{' '}
          <Link href={editHref}>{post.published ? 'unpublish' : 'edit'}</Link> instead?
        </p>
        <div>
          <DeletePostButton postId={post.id} />{' '}
          <Link href={editHref} className="crayons-btn crayons-btn--secondary">
            {post.published ? 'Unpublish' : 'Edit'}
          </Link>{' '}
          <Link href="/dashboard" className="crayons-btn crayons-btn--ghost">Dismiss</Link>
        </div>
      </div>
    </div>
  );
}