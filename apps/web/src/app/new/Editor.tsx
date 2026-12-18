'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { PostSource } from '@devto/contract';
import { browserApi } from '../../lib/browserApi';
import { MarkdownToolbar } from './MarkdownToolbar';
import { FORMATTERS, applyFormat } from './formatters';
import { useMediaQuery } from './useMediaQuery';
import { CoverImage } from './CoverImage';
import { Snackbar, useSnackbar } from './Snackbar';

// dev.to's footer icons (Forem: robot.svg, cog.svg)
const ROBOT_ICON = 'M12 2a2 2 0 100 4 2 2 0 000-4zm-1 3.5h2v3.5h-2V5.5zM6 9h12a3 3 0 013 3v6a3 3 0 01-3 3H6a3 3 0 01-3-3v-6a3 3 0 013-3zm0 2a1 1 0 00-1 1v6a1 1 0 001 1h12a1 1 0 001-1v-6a1 1 0 00-1-1H6zm2.5 2.25a1.25 1.25 0 110 2.5 1.25 1.25 0 010-2.5zm7 0a1.25 1.25 0 110 2.5 1.25 1.25 0 010-2.5z';
const COG_ICON = 'M12 1l9.5 5.5v11L12 23l-9.5-5.5v-11L12 1zm0 2.311L4.5 7.653v8.694l7.5 4.342 7.5-4.342V7.653L12 3.311zM12 16a4 4 0 110-8 4 4 0 010 8zm0-2a2 2 0 100-4 2 2 0 000 4z';

type Field = 'title' | 'tags' | 'body' | 'actions'; // actions = the footer buttons (dev.to: "editor-actions")

// "JavaScript, Web Dev, js" -> ["javascript", "webdev", "js"] (max 4, no repeats)
function parseTags(text: string) {
  const tags = text
    .split(',')
    .map((t) => t.toLowerCase().replace(/[^a-z0-9]/g, ''))
    .filter(Boolean);
  return [...new Set(tags)].slice(0, 4);
}

// Make a textarea exactly as tall as its text (so the card scrolls, not the textarea)
function autoGrow(el: HTMLTextAreaElement | null) {
  if (!el) return;
  el.style.height = 'auto'; // shrink first, so deleting text makes it smaller again
  el.style.height = `${el.scrollHeight}px`;
}

// initial = the post being edited (from /username/slug/edit). Missing = a brand-new post (/new).
export function Editor({ initial }: { initial?: PostSource }) {
  const router = useRouter();
  const queryClient = useQueryClient();
    // the last saved version (for /new: empty). The form starts from it, and "Revert" goes back to it.
    const saved = {
    title: initial?.title ?? '',
    tags: initial?.tags.join(', ') ?? '',
    body: initial?.bodyMarkdown ?? '',
    cover: initial?.coverImageUrl ?? null,
  };
  const [title, setTitle] = useState(saved.title);
  const [tags, setTags] = useState(saved.tags);
  const [body, setBody] = useState(saved.body);
  const [cover, setCover] = useState<string | null>(saved.cover); // the cover image's URL
  const edited = title !== saved.title || tags !== saved.tags || body !== saved.body || cover !== saved.cover; // computed, not stored
  const { snacks, addSnack, removeSnack } = useSnackbar(); // upload error messages
  const [focused, setFocused] = useState<Field | null>(null); // which help box to show
  const [helpTop, setHelpTop] = useState(0); // the help box lines up with that field
  const [mode, setMode] = useState<'edit' | 'preview'>('edit'); // the Edit / Preview tabs
  const mobile = useMediaQuery('(max-width: 767px)'); // dev.to shows fewer cover buttons on phones
  const titleRef = useRef<HTMLTextAreaElement>(null);
  const bodyRef = useRef<HTMLTextAreaElement>(null);

  // after React updates the text, but before the browser paints: resize
  // (mode too: coming back from Preview creates new, un-sized textareas)
  useLayoutEffect(() => autoGrow(titleRef.current), [title, mode]);
  useLayoutEffect(() => autoGrow(bodyRef.current), [body, mode]);

  function showHelp(field: Field) {
    return (e: React.SyntheticEvent<HTMLElement>) => {
      setFocused(field);
      setHelpTop(e.currentTarget.getBoundingClientRect().top);
    };
  }

  // Ctrl+B, Ctrl+I, Ctrl+K, Ctrl+Shift+K, Ctrl+U, Ctrl+Shift+X (Cmd on Mac) in the body
  function onBodyKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (!(e.ctrlKey || e.metaKey)) return;
    const formatter = FORMATTERS.find(
      (f) => f.shortcut && f.shortcut.key === e.key.toLowerCase() && !!f.shortcut.shift === e.shiftKey,
    );
    if (!formatter) return;
    e.preventDefault(); // stop the browser's own Ctrl+B / Ctrl+K
    applyFormat(e.currentTarget, formatter);
  }

  // Preview = the API renders the body exactly like Publish will. Only asked while the Preview tab is open;
  // the same body text always gives the same HTML, so a cached answer never goes stale.
  const preview = useQuery({
    queryKey: ['preview', body],
    queryFn: async () => {
      const res = await browserApi.posts.preview({ body: { bodyMarkdown: body } });
      if (res.status !== 200) throw new Error('Could not load the preview');
      return res.body.bodyHtml;
    },
    enabled: mode === 'preview',
    staleTime: Infinity,
  });

  // "Revert new changes": dev.to asks first, then puts back the last saved version
  function revert() {
    if (!window.confirm('Are you sure you want to revert to the previous save?')) return;
    setTitle(saved.title);
    setTags(saved.tags);
    setBody(saved.body);
    setCover(saved.cover);
    setFocused(null);
  }

  function switchTo(next: 'edit' | 'preview') {
    setMode(next);
    setFocused(null); // no help box until you click into a field again
  }

  // One mutation for both buttons: save.mutate(true) = Publish, save.mutate(false) = Save Draft.
  // A new post is created (POST); an existing one is updated (PUT).
  const save = useMutation({
    mutationFn: async (published: boolean) => {
      const input = { title, bodyMarkdown: body, tags: parseTags(tags), published, coverImageUrl: cover };
      if (initial) {
        const res = await browserApi.posts.update({ params: { id: initial.id }, body: input });
        if (res.status === 200) return res.body;
        if (res.status === 401 || res.status === 403 || res.status === 404) throw new Error(res.body.message);
      } else {
        const res = await browserApi.posts.create({ body: input });
        if (res.status === 201) return res.body;
        if (res.status === 401 || res.status === 403) throw new Error(res.body.message);
      }
      throw new Error('Could not save: the title must be 1–128 characters.'); // 400: the API rejected the input
    },
    onSuccess: ({ username, slug }) => {
      queryClient.invalidateQueries({ queryKey: ['posts'] }); // the cached feed is now out of date
      router.push(`/${username}/${slug}`);
    },
  });

  return (
    <div className="editor">
      <header className="editor-header">
        <Link href="/" className="editor-logo" aria-label="Home">
          <img src="/devto-logo.webp" alt="DEV Community" width={50} height={40} />
        </Link>
        <div className="editor-label">
          <span>Create Post</span>
        </div>
        <nav className="editor-tabs" aria-label="View post modes">
          <ul>
            <li>
              <button
                type="button"
                className={`editor-tab${mode === 'edit' ? ' editor-tab-current' : ''}`}
                aria-current={mode === 'edit' ? 'page' : undefined}
                onClick={() => switchTo('edit')}
              >
                Edit
              </button>
            </li>
            <li>
              <button
                type="button"
                className={`editor-tab${mode === 'preview' ? ' editor-tab-current' : ''}`}
                aria-current={mode === 'preview' ? 'page' : undefined}
                onClick={() => switchTo('preview')}
              >
                Preview
              </button>
            </li>
          </ul>
        </nav>
        <div className="editor-close">
          <Link href="/" className="editor-icon-btn" aria-label="Close the editor" title="Close the editor">
            <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 10.586l4.95-4.95 1.414 1.414-4.95 4.95 4.95 4.95-1.414 1.414-4.95-4.95-4.95 4.95-1.414-1.414 4.95-4.95-4.95-4.95L7.05 5.636l4.95 4.95z" />
            </svg>
          </Link>
        </div>
      </header>

      {mode === 'preview' ? (
        // dev.to's preview: the same article markup as the post page, inside the editor's card
        <div className="editor-content editor-preview">
          <article className="crayons-article">
            <header className="crayons-article__header">
                {cover && (
                <div className="crayons-article__cover">
                  <img className="crayons-article__cover__image" src={cover} width={1000} alt="Post preview cover" />
                </div>
              )}
              <div className="crayons-article__header__meta">
                <h1 className="article-title">{title}</h1>
                <div className="article-tags">
                  {parseTags(tags).map((tag) => (
                    <span key={tag} className="crayons-tag">
                      <span className="crayons-tag__prefix">#</span>
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </header>
            <div className="crayons-article__main">
              {preview.isError && <p className="editor-error">{preview.error.message}</p>}
              {/* the API cleaned this HTML (cleanHtml), like the post page */}
              <div className="crayons-article__body text-styles" dangerouslySetInnerHTML={{ __html: preview.data ?? '' }} />
            </div>
          </article>
        </div>
      ) : (
        <div className="editor-content">
            <div className="editor-top">
            <CoverImage url={cover} onChange={setCover} mobile={mobile} onInvalid={addSnack} />
            <div className="editor-title-wrap">
              <textarea
                ref={titleRef}
                className="editor-ghost editor-title"
                rows={1}
                maxLength={128}
                autoFocus
                aria-label="Post Title"
                placeholder="New post title here..."
                value={title}
                onChange={(e) => setTitle(e.target.value.replace(/\n/g, ' '))} // a title is one line
                onFocus={showHelp('title')}
              />
            </div>
            <input
              className="editor-tags"
              aria-label="Add up to 4 tags"
              placeholder="Add up to 4 tags..."
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              onFocus={showHelp('tags')}
            />
          </div>

          <div className="editor-body">
            <div className="editor-toolbar-wrap">
            <MarkdownToolbar textareaRef={bodyRef} onError={addSnack} />
            </div>
            <textarea
              ref={bodyRef}
              className="editor-ghost editor-body-field"
              aria-label="Post Content"
              placeholder="Write your post content here..."
              value={body}
              onChange={(e) => setBody(e.target.value)}
              onKeyDown={onBodyKeyDown}
              onFocus={showHelp('body')}
            />
          </div>
        </div>
      )}

      <aside className="editor-aside">
        {focused && mode === 'edit' && (
          <div className="editor-help-sticky" style={{ top: helpTop }}>
            <div className="editor-help">{HELP[focused]}</div>
          </div>
        )}
      </aside>

      <footer className="editor-footer" onMouseEnter={showHelp('actions')} onFocus={showHelp('actions')}>
        <button
          type="button"
          className="editor-btn editor-btn-primary"
          disabled={save.isPending}
          onClick={() => save.mutate(true)}
        >
          {/* dev.to: an already-published post says "Save changes" */}
          {initial?.published ? 'Save changes' : 'Publish'}
        </button>
        {/* dev.to shows Save Draft only while the post isn't published */}
        {!initial?.published && (
          <button
            type="button"
            className="editor-btn editor-btn-secondary"
            disabled={save.isPending}
            onClick={() => save.mutate(false)}
          >
            Save <span className="editor-btn-draft-word">Draft</span>
          </button>
        )}
        {/* placeholders: dev.to's AI Disclosure and Advanced Options buttons, no function */}
        <button type="button" className="editor-btn editor-btn-ghost" title="AI Disclosure options" aria-label="AI Disclosure options">
          <svg className="editor-btn-icon" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
            <path fillRule="evenodd" clipRule="evenodd" d={ROBOT_ICON} />
          </svg>
          <span className="editor-btn-label">AI Disclosure</span>
        </button>
        <button type="button" className="editor-btn editor-btn-ghost" title="Advanced Post options" aria-label="Advanced Post options">
          <svg className="editor-btn-icon" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
            <path d={COG_ICON} />
          </svg>
          <span className="editor-btn-label">Advanced Options</span>
        </button>
        {edited && (
          <button type="button" className="editor-btn editor-btn-revert" disabled={save.isPending} onClick={revert}>
            Revert <span className="editor-btn-revert-words">new changes</span>
          </button>
        )}
        {save.isError && <p className="editor-error">{save.error.message}</p>}
      </footer>
      <Snackbar snacks={snacks} onDismiss={removeSnack} />
    </div>
  );
}

// dev.to's help texts, word for word
const HELP: Record<Field, React.ReactNode> = {
      actions: (
    <>
      <h4>Publishing Tips</h4>
      <ul>
        <li>Ensure your post has a cover image set to make the most of the home feed and social media platforms.</li>
        <li>Share your post on social media platforms or with your co-workers or local communities.</li>
        <li>
          Ask people to leave questions for you in the comments. It&apos;s a great way to spark additional discussion
          describing personally why you wrote it or why people might find it helpful.
        </li>
      </ul>
    </>
  ),
  title: (
    <>
      <h4>Writing a Great Post Title</h4>
      <ul>
        <li>Think of your post title as a super short (but compelling!) description — like an overview of the actual post in one short sentence.</li>
        <li>Use keywords where appropriate to help ensure people can find your post by search.</li>
      </ul>
    </>
  ),
  tags: (
    <>
      <h4>Tagging Guidelines</h4>
      <ul>
        <li>Tags help people find your post - think of them as the topics or categories that best describe your post.</li>
        <li>Add up to four comma-separated tags per post. Use existing tags whenever possible.</li>
        <li>Some tags have special posting guidelines - double check to make sure your post complies with them.</li>
      </ul>
    </>
  ),
  body: (
    <>
      <h4>Editor Basics</h4>
      <ul>
        <li>
          Use <a href="#">Markdown</a> to write and format posts.
          <details>
            <summary>Commonly used syntax</summary>
            <table>
              <tbody>
                <tr><td className="mono"># Header<br />...<br />###### Header</td><td>H1 Header<br />...<br />H6 Header</td></tr>
                <tr><td className="mono">*italics* or _italics_</td><td><em>italics</em></td></tr>
                <tr><td className="mono">**bold**</td><td><strong>bold</strong></td></tr>
                <tr><td className="mono">[Link](https://...)</td><td><a href="#">Link</a></td></tr>
                <tr><td className="mono">* item 1<br />* item 2</td><td><ul style={{ listStyle: 'disc' }}><li>item 1</li><li>item 2</li></ul></td></tr>
                <tr><td className="mono">1. item 1<br />2. item 2</td><td><ul style={{ listStyle: 'decimal' }}><li>item 1</li><li>item 2</li></ul></td></tr>
                <tr><td className="mono">&gt; quoted text</td><td><span className="quote">quoted text</span></td></tr>
                <tr><td className="mono">`inline code`</td><td><code>inline code</code></td></tr>
                <tr>
                  <td className="mono"><span className="small">```</span><br />code block<br /><span className="small">```</span></td>
                  <td><div className="codeblock"><code>code block</code></div></td>
                </tr>
              </tbody>
            </table>
          </details>
        </li>
        <li>
          Embed rich content such as Tweets, YouTube videos, etc. Use the complete URL: <code>{'{% embed https://... %}.'}</code>{' '}
          <a href="#">See a list of supported embeds</a>.
        </li>
        <li>In addition to images for the post&apos;s content, you can also drag and drop a cover image.</li>
        <li>
          Embed coding agent sessions from Claude Code, Codex, Gemini CLI, and more: <code>{'{% agent_session ID %}'}</code>. Use
          named slices to embed different parts throughout your post: <code>{'{% agent_session ID planning %}'}</code>.{' '}
          <a href="#">Upload a session</a>.
        </li>
      </ul>
    </>
  ),
};