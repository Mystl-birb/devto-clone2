import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { serverApi } from '../../../../lib/api';
import { Editor } from '../../../new/Editor';

// dev.to's tab title on its edit page
export const metadata: Metadata = { title: 'Edit Post - DEV Community' };

type Props = { params: Promise<{ username: string; slug: string }> };

// /username/slug/edit: the same editor as /new, filled with your post.
// Outside (main) on purpose, like /new: the editor has its own header.
export default async function EditPostPage({ params }: Props) {
  const { username, slug } = await params;
  const api = await serverApi();
  const res = await api.posts.source({ params: { username, slug } });

  if (res.status === 401) redirect('/login'); // logged out
  if (res.status !== 200) notFound(); // no such post, or someone else's
  return <Editor initial={res.body} />;
}