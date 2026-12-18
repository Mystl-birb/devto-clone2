import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { serverApi } from '../../../../../../lib/api';
import { DeleteCommentButton } from '../DeleteCommentButton';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ username: string; code: string }> };

// Forem's sanitized_text_preview(processed_html, length: 200): the comment's text without HTML, at most 200 characters
function textPreview(html: string) {
  const text = html
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')
    .trim();
  return text.length > 200 ? `${text.slice(0, 197)}...` : text;
}

// /:username/comment/:code/delete_confirm (Forem comments/delete_confirm.html.erb, texts word for word)
export default async function DeleteCommentPage({ params }: Props) {
  const { username, code } = await params;
  const api = await serverApi();
  const res = await api.comments.source({ params: { username, code } });
  if (res.status === 401) redirect('/login');
  if (res.status !== 200) notFound();
  const comment = res.body;
  const editHref = `/${username}/comment/${code}/edit`;

  return (
    <div className="comment-page">
      <div className="crayons-card crayons-card--secondary text-styles text-styles--secondary text-padding comment-delete-preview">
        {textPreview(comment.bodyHtml)}
      </div>
      <div className="crayons-card text-padding">
        <h1 className="crayons-subtitle-1 comment-delete-heading">Are you sure you want to delete this comment?</h1>
        <p className="comment-delete-text">
          You cannot undo this action, perhaps you just want to <Link href={editHref}>Edit</Link> instead?
        </p>
        <div>
          <DeleteCommentButton commentId={comment.id} />{' '}
          <Link href={editHref} className="crayons-btn crayons-btn--secondary">
            Edit
          </Link>{' '}
          <Link href={`${comment.postPath}#comment-${comment.code}`} className="crayons-btn crayons-btn--ghost">
            Dismiss
          </Link>
        </div>
      </div>
    </div>
  );
}