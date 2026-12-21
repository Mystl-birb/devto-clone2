'use client';

import { useEffect, useRef, useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { Tag } from '@devto/contract';
import { browserApi } from '../../lib/browserApi';
import { tagColor } from '../(main)/TagLink';
import { Icon } from './icons';

const MAX_TAGS = 4;
type Option = Pick<Tag, 'name' | 'color' | 'summary' | 'badgeUrl'>; // the 4 fields one row of the list needs

// "Web Dev" -> "webdev"
function clean(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]/g, '');
}

// The editor's tag box (Forem: MultiSelectAutocomplete.jsx). value = the chosen tags as text: "webdev, ai"
export function TagsField({ value, onChange, onFocus }: { value: string; onChange: (value: string) => void; onFocus: () => void }) {
  const selected = value ? value.split(', ') : [];
  const [text, setText] = useState(''); // what you are typing
  const [search, setSearch] = useState(''); // the same text, 200ms later
  const [position, setPosition] = useState<number | null>(null); // changing a tag: its place in the row
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<number | null>(null); // the row picked with the arrow keys
  const inputRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const canAdd = selected.length < MAX_TAGS;
  const at = position ?? selected.length; // where the next tag goes (normally: at the end)

  // Debounce: search only after 200ms without typing. Each new letter cancels the previous timer.
  useEffect(() => {
    const timer = setTimeout(() => setSearch(text), 200);
    return () => clearTimeout(timer);
  }, [text]);

  const q = text === '' ? '' : search; // empty box = "Top tags", no waiting
  const { data: found = [] } = useQuery({
    queryKey: ['tags', 'suggest', q],
    queryFn: async () => {
      const res = await browserApi.tags.list({ query: { q, sort: 'trending' } });
      if (res.status !== 200) throw new Error('Could not load tags');
      return res.body.tags;
    },
    enabled: open && canAdd,
    placeholderData: keepPreviousData, // keep showing the old list while the new one loads
    staleTime: 60_000,
  });

  let options: Option[] = [];
  if (open && canAdd) {
    options = found.filter((t) => !selected.includes(t.name));
    // nothing found: offer your own word as a new tag
    if (found.length === 0 && clean(text)) options = [{ name: clean(text), color: null, summary: null, badgeUrl: null }];
  }

  // arrow keys: keep the active row visible
  useEffect(() => {
    if (active !== null) menuRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  // rest = the text that stays in the box
  function add(name: string, rest = '') {
    const tag = clean(name);
    if (tag && !selected.includes(tag)) onChange([...selected.slice(0, at), tag, ...selected.slice(at)].join(', '));
    setText(rest);
    setPosition(null);
    setActive(null);
  }

  function remove(index: number) {
    onChange(selected.filter((_, i) => i !== index).join(', '));
  }

  // Click a tag, or Backspace in an empty box: the tag becomes text again, in the same place
  function edit(index: number) {
    remove(index);
    setText(selected[index]);
    setPosition(index);
    inputRef.current?.focus();
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    const cursor = e.currentTarget.selectionStart ?? text.length;
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        if (options.length > 0) setActive(active !== null && active < options.length - 1 ? active + 1 : 0);
        break;
      case 'ArrowUp':
        e.preventDefault();
        if (options.length > 0) setActive(active ? active - 1 : options.length - 1); // null or 0 -> the last row
        break;
      case 'Enter':
        e.preventDefault();
        if (active !== null && options[active]) add(options[active].name);
        break;
      case 'Escape':
        e.preventDefault();
        setText('');
        setOpen(false);
        break;
      case ',':
      case ' ': // both finish the tag; anything after the cursor stays in the box
        e.preventDefault();
        if (text && canAdd) add(text.slice(0, cursor), text.slice(cursor));
        break;
      case 'Backspace':
        if (text === '' && at > 0) {
          e.preventDefault();
          edit(at - 1);
        }
        break;
      default:
        if (!/[a-zA-Z0-9]/.test(e.key)) e.preventDefault(); // tags are only letters and digits
    }
  }

  let placeholder: string | undefined;
  if (canAdd && position === null) placeholder = selected.length > 0 ? 'Add another...' : 'Add up to 4 tags...';

  return (
    <div>
      <div className="editor-tags-wrap" onClick={() => inputRef.current?.focus()}>
        <ul className="editor-tags-list">
          {selected.map((name, i) => (
            // order: CSS puts the box between the tags without moving it in the HTML (it would lose focus)
            <li key={name} className="editor-tags-item" style={{ order: i < at ? i : i + 1 }}>
              <TagChip name={name} onEdit={() => edit(i)} onRemove={() => remove(i)} />
            </li>
          ))}
          <li className="editor-tags-item" style={{ order: at }}>
            {selected.length === 0 && <span className="editor-tags-hash" aria-hidden="true">#</span>}
            <input
              ref={inputRef}
              className={position === null ? 'editor-tags' : 'editor-tags editor-tags--inline'}
              role="combobox"
              aria-label="Add up to 4 tags"
              aria-expanded={options.length > 0}
              aria-controls="tag-options"
              aria-autocomplete="list"
              autoComplete="off"
              placeholder={placeholder}
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                setActive(null);
                setOpen(true);
              }}
              onKeyDown={onKeyDown}
              onFocus={() => {
                setOpen(true);
                onFocus();
              }}
              onBlur={() => {
                setOpen(false);
                add(canAdd ? text : ''); // leaving the box keeps the word you typed
              }}
            />
          </li>
        </ul>
      </div>

      {open && !canAdd && <span className="editor-tags-max">Only {MAX_TAGS} selections allowed</span>}

      {options.length > 0 && (
        // preventDefault on mousedown: clicking the list doesn't take the focus away from the box
        <div ref={menuRef} className="editor-tags-menu" onMouseDown={(e) => e.preventDefault()}>
          {text === '' && <h2>Top tags</h2>}
          <ul id="tag-options" role="listbox" aria-label="Tags">
            {options.map((tag, i) => (
              <li
                key={tag.name}
                role="option"
                aria-selected={i === active}
                className="editor-tag-option"
                style={tagColor(tag.color)}
                onClick={() => add(tag.name)}
              >
                <div>
                  <span>#</span>
                  {tag.name}
                  {tag.badgeUrl && <img src={tag.badgeUrl} alt="" />}
                </div>
                {tag.summary && <p>{tag.summary}</p>}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

// One chosen tag: [# webdev][x]. It asks for its own colour, so it also works on a post you open to edit.
function TagChip({ name, onEdit, onRemove }: { name: string; onEdit: () => void; onRemove: () => void }) {
  const { data: color } = useQuery({
    queryKey: ['tags', 'color', name],
    queryFn: async () => {
      const res = await browserApi.tags.get({ params: { name } });
      return res.status === 200 ? res.body.color : null; // 404 = a brand-new tag: no colour
    },
    staleTime: Infinity,
  });

  return (
    <div className="editor-tag" role="group" aria-label={name} style={tagColor(color)}>
      <button type="button" aria-label={`Edit ${name}`} onClick={onEdit}>
        <span># </span>
        {name}
      </button>
      <button type="button" aria-label={`Remove ${name}`} onClick={onRemove}>
        <Icon name="close" />
      </button>
    </div>
  );
}