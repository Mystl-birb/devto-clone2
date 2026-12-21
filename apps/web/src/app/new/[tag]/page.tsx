import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getMe } from '../../../lib/api';
import { Editor } from '../Editor';

export const metadata: Metadata = { title: 'New Post - DEV Community' };

// "/new/webdev": the editor with that tag already typed
export default async function NewTaggedPostPage({ params }: { params: Promise<{ tag: string }> }) {
  if (!(await getMe())) redirect('/login');
  return <Editor initialTag={decodeURIComponent((await params).tag)} />;
}