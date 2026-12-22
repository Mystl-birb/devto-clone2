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
import { Icon } from './icons';
import { TagsField } from './TagsField';

type Field = 'title' | 'tags' | 'body' | 'actions'; // actions = the footer buttons (dev.to: "editor-actions")

// "JavaScript, Web Dev, js" -> ["javascript", "webdev", "js"] (max 4, no repeats)
function parseTags(text: string) {
  const tags = text
    .split(',')
    .map((t) => t.toLowerCase().replace(/[^a-z0-9]/g, ''))
    .filter(Boolean);
  return [...new Set(tags)].slice(0, 4);
}

// Make a textarea at least as tall as its text (so the card scrolls, not the textarea).
// Like Forem's useTextAreaAutoResize we set min-height, not height: flexbox may still stretch
// the body field to fill the card, but a stretched size is never measured back in.
// exact = also never taller than the text (Forem's setConstrainToContentHeight, used for the title).
function autoGrow(el: HTMLTextAreaElement | null, exact = false) {
  if (!el) return;
  el.style.minHeight = '0px'; // measure the text alone: no old minimum,
  el.style.maxHeight = 'none'; // no old maximum,
  el.style.flex = 'none'; //     no flexbox stretching,
  el.style.height = '0px'; //    no rows; scrollHeight is then just the text (+ padding)
  const textHeight = el.scrollHeight;
  el.style.flex = '';
  el.style.height = '';
  el.style.minHeight = `${textHeight}px`;
  el.style.maxHeight = exact ? `${textHeight}px` : '';
}

// initial = the post being edited (from /username/slug/edit). Missing = a brand-new post (/new).
// initialTag = the tag of the page you came from (/new/webdev)
export function Editor({ initial, initialTag = '' }: { initial?: PostSource; initialTag?: string }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  // the last saved version (for /new: empty). The form starts from it, and "Revert" goes back to it.
  const saved = {
    title: initial?.title ?? '',
    tags: initial?.tags.join(', ') ?? initialTag,
    body: initial?.bodyMarkdown ?? '',
    cover: initial?.coverImageUrl ?? null,
  };
  const [title, setTitle] = useState(saved.title);
  const [tags, setTags] = useState(saved.tags);
  const [body, setBody] = useState(saved.body);
  const [cover, setCover] = useState<string | null>(saved.cover); // the cover image's URL
  // dev.to (articleForm.jsx toggleEdit): the first change turns "edited" on and it stays on, even if you
  // type the old text back by hand. Only Revert turns it off again (saving leaves the page anyway).
  const [edited, setEdited] = useState(false);
  // each field's change goes through change(): store the new value and mark the form edited
  function change<T>(set: (value: T) => void) {
    return (value: T) => {
      set(value);
      setEdited(true);
    };
  }
  const { snacks, addSnack, removeSnack } = useSnackbar(); // upload error messages
  const [focused, setFocused] = useState<Field | null>(null); // which tips card to show
  const [mode, setMode] = useState<'edit' | 'preview'>('edit'); // the Edit / Preview tabs
  const mobile = useMediaQuery('(max-width: 767px)'); // dev.to shows fewer cover buttons on phones
  const titleRef = useRef<HTMLTextAreaElement>(null);
  const bodyRef = useRef<HTMLTextAreaElement>(null);

  // after React updates the text, but before the browser paints: resize
  // (mode too: coming back from Preview creates new, un-sized textareas)
  useLayoutEffect(() => autoGrow(titleRef.current, true), [title, mode]);
  useLayoutEffect(() => autoGrow(bodyRef.current), [body, mode]);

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
    setEdited(false); // dev.to: back to the last save, so the Revert button goes away
    setFocused(null);
  }

  function switchTo(next: 'edit' | 'preview') {
    setMode(next);
    setFocused(null); // back to the default tips card
  }

  // One mutation for both buttons: save.mutate(true) = Publish, save.mutate(false) = Save draft.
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

  // Which tips card the right column shows (dev.to's Help component):
  // Preview -> publishing; body -> formatting; tags -> tags; footer -> publishing; otherwise -> title
  const tips =
    mode === 'preview' || focused === 'actions'
      ? TIPS.publishing
      : focused === 'body'
        ? TIPS.body
        : focused === 'tags'
          ? TIPS.tags
          : TIPS.title;

  return (
    <div className="editor">
      <header className="editor-header">
        <Link href="/" className="editor-logo" aria-label="Home">
          <img src="/devto-logo.webp" alt="DEV Community" width={50} height={40} />
        </Link>
        <div className="editor-identity">
          <h1>{initial ? 'Edit Post' : 'Create Post'}</h1>
        </div>
        <nav className="editor-tabs" aria-label="View post modes">
          <ul>
            <li>
              <button
                type="button"
                className="editor-tab"
                aria-current={mode === 'edit' ? 'page' : undefined}
                onClick={() => switchTo('edit')}
              >
                <Icon name="pencil" />
                Edit
              </button>
            </li>
            <li>
              <button
                type="button"
                className="editor-tab"
                aria-current={mode === 'preview' ? 'page' : undefined}
                onClick={() => switchTo('preview')}
              >
                <Icon name="eye" />
                Preview
              </button>
            </li>
          </ul>
        </nav>
        <div className="editor-close">
          <Link href="/" className="editor-icon-btn" aria-label="Close the editor" title="Close the editor">
            <Icon name="close" />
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
            <CoverImage url={cover} onChange={change(setCover)} mobile={mobile} onInvalid={addSnack} />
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
                onChange={(e) => change(setTitle)(e.target.value.replace(/\n/g, ' '))} // a title is one line
                onFocus={() => setFocused('title')}
              />
            </div>
            <TagsField value={tags} onChange={change(setTags)} onFocus={() => setFocused('tags')} />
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
              onChange={(e) => change(setBody)(e.target.value)}
              onKeyDown={onBodyKeyDown}
              onFocus={() => setFocused('body')}
            />
          </div>
        </div>
      )}

      {/* right column (768px+): a tips card for what you're doing, then "Quick reference" */}
      <aside className="editor-aside">
        <section className="editor-help">
          <h2>
            <Icon name={tips.icon} />
            {tips.heading}
          </h2>
          {tips.content}
        </section>
        {/* look only: on dev.to these open a searchable guide */}
        <section className="editor-reference">
          <h2>Quick reference</h2>
          {REFERENCE.map(({ icon, label }) => (
            <button key={label} type="button">
              <Icon name={icon} />
              {label}
              <Icon name="chevronRight" />
            </button>
          ))}
        </section>
      </aside>

      <footer className="editor-footer" onMouseEnter={() => setFocused('actions')}>
        <div className="editor-actions">
          <button
            type="button"
            className="editor-btn editor-btn-primary"
            disabled={save.isPending}
            onClick={() => save.mutate(true)}
            onFocus={() => setFocused('actions')}
          >
            {/* dev.to: an already-published post says "Save changes" (with a check mark) */}
            <Icon name={initial?.published ? 'checkmark' : 'send'} className="editor-btn-icon" />
            {initial?.published ? 'Save changes' : 'Publish'}
          </button>
          {/* dev.to shows Save draft only while the post isn't published */}
          {!initial?.published && (
            <button
              type="button"
              className="editor-btn editor-btn-secondary"
              disabled={save.isPending}
              onClick={() => save.mutate(false)}
              onFocus={() => setFocused('actions')}
            >
              Save draft
            </button>
          )}
          {/* placeholders: dev.to's AI Disclosure and Advanced Options buttons, no function */}
          <button type="button" className="editor-btn editor-btn-ghost editor-btn-ai" title="AI Disclosure options" aria-label="AI Disclosure options">
            <Icon name="robot" className="editor-btn-icon" />
            <span className="editor-btn-label">AI Disclosure</span>
          </button>
          <button type="button" className="editor-btn editor-btn-ghost" title="Advanced Post options" aria-label="Advanced Post options">
            <Icon name="cog" className="editor-btn-icon" />
            <span className="editor-btn-label">Advanced Options</span>
          </button>
          {edited && (
            <button
              type="button"
              className="editor-btn editor-btn-revert"
              aria-label="Revert new changes"
              title="Revert new changes"
              disabled={save.isPending}
              onClick={revert}
            >
              Revert
            </button>
          )}
          {save.isError && <p className="editor-error">{save.error.message}</p>}
        </div>
      </footer>

      {/* look only: on dev.to this opens an AI chat about your draft */}
      <button type="button" className="editor-assistant">
        <Icon name="spark" />
        Assistant
      </button>

      <Snackbar snacks={snacks} onDismiss={removeSnack} />
    </div>
  );
}

// dev.to's tips cards, word for word (Forem: config/locales/views/editor/en.yml)
type Tips = { icon: 'pencil' | 'tag' | 'send' | 'markdown'; heading: string; content: React.ReactNode };

function points(list: string[]) {
  return (
    <ul className="editor-help-list">
      {list.map((point) => (
        <li key={point}>{point}</li>
      ))}
    </ul>
  );
}

const TIPS: Record<'title' | 'tags' | 'publishing' | 'body', Tips> = {
  title: {
    icon: 'pencil',
    heading: 'Choosing a title',
    content: points([
      'Tell readers what they’ll learn or what problem you solved.',
      'Name the tool or technique they might search for.',
    ]),
  },
  tags: {
    icon: 'tag',
    heading: 'Choosing tags',
    content: points([
      'Add up to four tags, separated by commas.',
      'Choose existing tags that match your topic and check their posting guidelines.',
    ]),
  },
  publishing: {
    icon: 'send',
    heading: 'Before you publish',
    content: points([
      'Preview your post and check your links, images, and code examples.',
      'Add a cover image for the feed and social previews.',
      'Invite readers to share a question or their own experience.',
    ]),
  },
  // Forem: Help/EditorFormattingHelp.jsx (the links are look only here)
  body: {
    icon: 'markdown',
    heading: 'Formatting your post',
    content: (
      <ul className="editor-help-list">
        <li className="editor-help-plain">
          <a href="#">Common Markdown syntax</a>
          <br />
          <code>
            **<strong>Aa</strong>** · *<em>Aa</em>* · `x`
          </code>
        </li>
        <li>Paste or drag images into the body of your post.</li>
        <li>
          <a href="#">Supported embeds</a>
          <br />
          <code>{'{% embed https://... %}'}</code>
        </li>
        <li>
          <a href="#">Upload a coding agent session</a>
          <br />
          Include the whole session or a named slice.
          <br />
          <code>{'{% agent_session ID %}'}</code>
          <br />
          <code>{'{% agent_session ID planning %}'}</code>
        </li>
      </ul>
    ),
  },
};

// "Quick reference" rows
const REFERENCE = [
  { icon: 'markdown', label: 'Markdown' },
  { icon: 'code', label: 'Embeds & Liquid' },
  { icon: 'book', label: 'Editor guide' },
] as const;