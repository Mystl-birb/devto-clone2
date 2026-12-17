import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getMe } from '../../lib/api';
import { Editor } from './Editor';

export const metadata: Metadata = { title: 'New Post - DEV Community' };

export default async function NewPostPage() {
  if (!(await getMe())) redirect('/login'); // logged out? log in first
  return <Editor />;
}