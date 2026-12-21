'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMutation } from '@tanstack/react-query';
import type { Settings } from '@devto/contract';
import { browserApi } from '../../../lib/browserApi';
import { checkImage, useImageUpload } from '../../new/useImageUpload';
import {
  BellIcon, ChevronIcon, ExternalIcon, LockIcon, OrganizationIcon, PaletteIcon, SearchIcon, ToolsIcon, UserIcon,
} from './icons';

// Only Profile is built; the others do nothing yet
const TABS = [
  { label: 'Profile', Icon: UserIcon },
  { label: 'Customization', Icon: PaletteIcon },
  { label: 'Notifications', Icon: BellIcon },
  { label: 'Account', Icon: LockIcon },
  { label: 'Organization', Icon: OrganizationIcon },
  { label: 'Extensions', Icon: ToolsIcon },
];

type FieldProps = {
  id: string;
  label: string;
  value: string;
  max: number;
  onChange?: (value: string) => void; // missing = read-only
  half?: boolean;
  placeholder?: string;
  type?: string;
  counter?: boolean; // "3/200" under the field
  multiline?: boolean;
};

// One label + input. Defined OUTSIDE SettingsPage: inside, it'd be a new component on every key press and lose focus.
function Field({ id, label, value, max, onChange, half, placeholder, type = 'text', counter, multiline }: FieldProps) {
  const props = {
    id,
    value,
    placeholder,
    maxLength: max,
    readOnly: !onChange,
    className: 'crayons-textfield',
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange?.(e.target.value),
  };
  return (
    <div className={half ? 'crayons-field settings-half' : 'crayons-field'}>
      <label className="crayons-field__label" htmlFor={id}>{label}</label>
      {multiline ? <textarea {...props} /> : <input type={type} {...props} />}
      {counter && <p className="crayons-field__description align-right">{[...value].length}/{max}</p>}
    </div>
  );
}

export function SettingsPage({ settings }: { settings: Settings }) {
  const router = useRouter();
  const [saved, setSaved] = useState(settings); // what the database has
  const [form, setForm] = useState(settings); // what's typed
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [removeImage, setRemoveImage] = useState(false);
  const [notice, setNotice] = useState<{ error: boolean; text: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const upload = useImageUpload();

  const change = (part: Partial<Settings>) => setForm((old) => ({ ...old, ...part }));
  const changed = !!file || removeImage || JSON.stringify(form) !== JSON.stringify(saved);

  // show the picked picture before it's uploaded (a temporary blob: address, freed afterwards)
  useEffect(() => {
    if (!file) return setPreview(null);
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const save = useMutation({
    mutationFn: async () => {
      // first the picture, then the form with its address (a new picture wins over "remove", like Forem)
      const avatarUrl = file ? await upload.mutateAsync({ file }) : removeImage ? null : undefined;
      const { name, username, displayEmail, websiteUrl, location, bio } = form;
      const res = await browserApi.settings.update({
        body: { name, username, email: form.email ?? '', displayEmail, websiteUrl, location, bio, avatarUrl },
      });
      if (res.status === 200) return res.body;
      const body = res.body as { message?: string } | undefined;
      throw new Error(body?.message ?? 'An error occurred, please try again later');
    },
    onSuccess: (result) => {
      setSaved(result);
      setForm(result);
      setFile(null);
      setRemoveImage(false);
      if (fileRef.current) fileRef.current.value = '';
      setNotice({ error: false, text: 'Your profile has been updated' });
      router.refresh(); // the header is a server component: ask the server for it again (new picture / username)
    },
    onError: (error) => setNotice({ error: true, text: `Error: ${error.message}` }),
    onSettled: () => window.scrollTo(0, 0), // the message is at the top
  });

  function pickFile(e: React.ChangeEvent<HTMLInputElement>) {
    const picked = e.target.files?.[0] ?? null;
    const problem = picked && checkImage(picked);
    if (problem) {
      e.target.value = '';
      setNotice({ error: true, text: `Error: ${problem}` });
      window.scrollTo(0, 0);
    }
    setFile(problem ? null : picked);
  }

  return (
    <>
      {notice && (
        <div className={notice.error ? 'settings-banner settings-banner--error' : 'settings-banner'} role={notice.error ? 'alert' : 'status'}>
          {notice.text}
        </div>
      )}

      <div className="settings-page">
        <header className="settings-header">
          <h1>
            <span>Settings</span>
            <ChevronIcon size={21} />
            Profile
          </h1>
          <Link href={`/${saved.username}`} className="settings-identity">
            {saved.avatarUrl && <img src={saved.avatarUrl} width={28} height={28} alt="" />}
            <span>@{saved.username}</span>
            <ExternalIcon size={16} />
          </Link>
        </header>

        <aside>
          <nav className="settings-nav" aria-label="Settings">
            {/* placeholder: searching isn't built */}
            <label className="settings-search">
              <SearchIcon size={18} />
              <input className="crayons-textfield" type="search" autoComplete="off" placeholder="Search settings" aria-label="Search settings" />
            </label>
            <div>
              {TABS.map(({ label, Icon }) => (
                <a
                  key={label}
                  href="/settings"
                  onClick={(e) => e.preventDefault()}
                  className="settings-nav__link"
                  aria-current={label === 'Profile' ? 'page' : undefined}
                >
                  <Icon size={19} />
                  <span>{label}</span>
                </a>
              ))}
            </div>
          </nav>
        </aside>

        <div className="settings-content">
          <form
            onSubmit={(e) => {
              e.preventDefault(); // no page reload: we send it ourselves
              save.mutate();
            }}
          >
            <div className="settings-card">
              <h2>User details</h2>
              <Field half id="name" label="Name" max={30} placeholder="John Doe" value={form.name} onChange={(name) => change({ name })} />
              <Field half id="username" label="Username" max={30} placeholder="johndoe" value={form.username} onChange={(username) => change({ username })} />
              <Field id="email" type="email" label="Email" max={254} placeholder="john.doe@example.com" value={form.email ?? ''} onChange={(email) => change({ email })} />

              <div className="crayons-field crayons-field--checkbox">
                <input
                  type="checkbox"
                  id="display-email"
                  className="crayons-checkbox"
                  checked={form.displayEmail}
                  onChange={(e) => change({ displayEmail: e.target.checked })}
                />
                <label className="crayons-field__label" htmlFor="display-email">Display email on profile</label>
              </div>

              <div className="crayons-field">
                <label className="crayons-field__label" htmlFor="profile-image">Profile image</label>
                <div className="settings-image">
                  {saved.avatarUrl && (
                    <span className="crayons-avatar">
                      <img className="crayons-avatar__image" src={preview ?? saved.avatarUrl} alt="" />
                    </span>
                  )}
                  <input ref={fileRef} type="file" id="profile-image" accept="image/*" onChange={pickFile} />
                </div>
                {saved.avatarUrl && (
                  <div className="crayons-field crayons-field--checkbox">
                    <input
                      type="checkbox"
                      id="remove-image"
                      className="crayons-checkbox"
                      checked={removeImage}
                      onChange={(e) => setRemoveImage(e.target.checked)}
                    />
                    <div>
                      <label className="crayons-field__label" htmlFor="remove-image">Remove profile image</label>
                      <p className="crayons-field__description">Your profile will fall back to the default avatar.</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="settings-card">
              <h2>About you</h2>
              <Field half counter id="website" type="url" label="Website URL" max={100} placeholder="https://yoursite.com" value={form.websiteUrl} onChange={(websiteUrl) => change({ websiteUrl })} />
              <Field half counter id="location" label="Location" max={100} placeholder="Halifax, Nova Scotia" value={form.location} onChange={(location) => change({ location })} />
              <Field counter multiline id="bio" label="Bio" max={200} placeholder="A short bio..." value={form.bio} onChange={(bio) => change({ bio })} />
            </div>

            <div className={changed ? 'settings-card save-footer sticky' : 'settings-card save-footer'}>
              {changed && <span role="status">Unsaved changes</span>}
              <button type="submit" className="crayons-btn" disabled={save.isPending}>Save Profile Information</button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}