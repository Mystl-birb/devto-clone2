import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { getMe, serverApi } from '../../../../../../lib/api';
import { EditCommentForm } from '../EditCommentForm';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Editing Comment - DEV Community' }; // Forem: title "Editing Comment"

type Props = { params: Promise<{ username: string; code: string }> };

// /:username/comment/:code/edit (Forem comments/edit.html.erb)
export default async function EditCommentPage({ params }: Props) {
  const { username, code } = await params;
  const api = await serverApi();
  const [res, me] = await Promise.all([api.comments.source({ params: { username, code } }), getMe()]);
  if (res.status === 401) redirect('/login'); // logged out
  if (res.status !== 200) notFound(); // no such comment, or someone else's
  const comment = res.body;

  return (
    <div className="comment-page">
      <div className="comments-container crayons-card min-w-0 text-padding">
        <h1 className="crayons-title">Editing comment</h1>
        <EditCommentForm
          commentId={comment.id}
          initialMarkdown={comment.bodyMarkdown}
          avatarUrl={me?.avatarUrl ?? null}
          backHref={`${comment.postPath}#comment-${comment.code}`}
        />
      </div>
    </div>
  );
}