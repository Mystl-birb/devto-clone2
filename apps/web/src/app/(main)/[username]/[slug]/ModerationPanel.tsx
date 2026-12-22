'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { browserApi } from '../../../../lib/browserApi';
import { ModerationModal } from './ModerationModal';
import {
  AdminIcon,
  ArrowDownIcon,
  BookIcon,
  CheckmarkIcon,
  FlagIcon,
  ModFilledIcon,
  ThumbDownIcon,
  ThumbUpIcon,
  XIcon,
} from './moderationIcons';

type Dialog = 'unpublish' | 'status' | 'unpublishAll' | null;
const NEED_REASON = 'You must give a reason for this action.';

// "How does this work?": a link to dev.to's help pages there; decorative here
function HowLink() {
  return (
    <a href="#" onClick={(event) => event.preventDefault()}>
      <span className="additional-subtext-section py-3">How does this work?</span>
    </a>
  );
}

// one row of "Other things you can do": icon, title, subtitle, arrow (turned when open)
type OtherThingProps = {
  kind: string;
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  open?: boolean;
  onClick?: () => void;
};
function OtherThing({ kind, icon, title, subtitle, open = false, onClick }: OtherThingProps) {
  return (
    <button type="button" className={`other-things-btn ${kind}`} aria-expanded={open} onClick={onClick}>
      <div className="label-wrapper">
        <div className="icon circle centered-icon">{icon}</div>
        <header>
          <h2>{title}</h2>
          <h3>{subtitle}</h3>
        </header>
      </div>
      <div className={open ? 'toggle-chevron-container rotated' : 'toggle-chevron-container'}>
        <ArrowDownIcon label="Toggle section" />
      </div>
    </button>
  );
}

type Props = { postId: string; onClose: () => void; addSnack: (message: string) => void };

// Forem moderations/actions_panel.html.erb, for an admin
export function ModerationPanel({ postId, onClose, addSnack }: Props) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [adminOpen, setAdminOpen] = useState(false); // "Moderating actions" section
  const [dialog, setDialog] = useState<Dialog>(null); // which pop-up is open
  const [note, setNote] = useState('');
  const [noteError, setNoteError] = useState('');

  const { data } = useQuery({
    queryKey: ['moderation', postId],
    queryFn: async () => {
      const res = await browserApi.moderation.panel({ params: { id: postId } });
      if (res.status !== 200) throw new Error('Could not load the moderation panel');
      return res.body;
    },
  });

  // after a change: the panel asks again, and feeds not on screen load fresh next time
  function afterChange() {
    queryClient.invalidateQueries({ queryKey: ['moderation', postId] });
    queryClient.removeQueries({ queryKey: ['posts', 'feed'], type: 'inactive' });
  }

  const unpublish = useMutation({
    mutationFn: async () => {
      const res = await browserApi.moderation.unpublishPost({ params: { id: postId } });
      if (res.status !== 200) throw new Error('something went wrong');
    },
    onSuccess: () => {
      setDialog(null);
      onClose();
      afterChange();
      router.refresh(); // dev.to reloads the post: it now says "Unpublished Post"
    },
    onError: (error) => {
      setDialog(null);
      addSnack(`Error: ${error.message}`);
    },
  });

  const changeStatus = useMutation({
    mutationFn: async (vars: { username: string; status: 'suspended' | 'good_standing'; note: string }) => {
      const res = await browserApi.moderation.userStatus({
        params: { username: vars.username },
        body: { status: vars.status, note: vars.note },
      });
      if (res.status !== 200) throw new Error('something went wrong');
      return res.body.message;
    },
    onMutate: () => setDialog(null), // dev.to closes the pop-up first, then sends
    onSuccess: (message) => {
      addSnack(message); // "Success! ben has been updated."
      afterChange(); // the button flips to Unsuspend / Suspend
    },
    onError: () => addSnack('Error: something went wrong.'),
  });

  const unpublishAll = useMutation({
    mutationFn: async (vars: { username: string; note: string }) => {
      const res = await browserApi.moderation.unpublishAll({ params: { username: vars.username }, body: { note: vars.note } });
      if (res.status !== 200) throw new Error('something went wrong');
      return res.body.message;
    },
    onSuccess: (message) => {
      addSnack(message);
      afterChange();
    },
    onError: (error) => addSnack(`Error: ${error.message}`),
    onSettled: () => setDialog(null), // dev.to closes this one after the answer
  });

  function open(which: Dialog) {
    setNote('');
    setNoteError('');
    setDialog(which);
  }

  if (!data) return null; // still loading: dev.to's iframe is blank white too

  const { published, author } = data;
  const username = author.username;
  const suspended = author.suspended;

  function submitStatus() {
    if (!note.trim()) {
      setNoteError(NEED_REASON);
      return;
    }
    changeStatus.mutate({ username, status: suspended ? 'good_standing' : 'suspended', note });
  }

  return (
    <div className="container mod-container">
      <header className="top-header">
        <h1>Moderate Post</h1>
        <h2>Rate the quality of this post</h2>
        <button
          className="crayons-btn crayons-btn--secondary crayons-btn--icon-rounded close-actions-panel"
          type="button"
          title="Close moderator actions panel"
          onClick={onClose}
        >
          <XIcon label="Close moderator actions panel" />
        </button>
      </header>

      <div className="reactions-container">
        {/* decorative: dev.to's quality votes and flag */}
        <div className="thumb-reactions-container">
          <button type="button" className="reaction-button">
            <div className="reaction-button-circle">
              <ThumbUpIcon label="Thumb up" />
              <CheckmarkIcon className="crayons-icon reaction-checkmark" label="Checkmark" />
            </div>
            <span className="vote-text">High Quality</span>
          </button>
          <button type="button" className="reaction-button">
            <div className="reaction-button-circle">
              <ThumbDownIcon label="Thumb down" />
              <CheckmarkIcon className="crayons-icon reaction-checkmark" label="Checkmark" />
            </div>
            <span className="vote-text">Low Quality</span>
          </button>
        </div>
        <button type="button" className="reaction-vomit-button">
          <FlagIcon className="crayons-icon mr-1" label="Flag" />
          <span />
          <CheckmarkIcon className="crayons-icon vomit-checkmark" label="Checkmark" />
        </button>

        {/* Forem policy: only a published post can be unpublished */}
        {published && (
          <button type="button" className="c-btn c-btn--primary c-btn--destructive w-100 my-4" onClick={() => open('unpublish')}>
            Unpublish Post
          </button>
        )}
        {/* decorative */}
        <button type="button" className="c-btn c-btn--secondary c-btn--destructive w-100 mb-4">
          Mark Post as Spam
        </button>
        <button type="button" className="c-btn c-btn--primary w-100">
          Feature Post
        </button>
        <div className="additional-subtext-section py-4 pt-2">0 posts from the past day are featured.</div>
        <HowLink />
      </div>

      <div className="other-things-container">
        <header className="other-things">
          <h3>Other things you can do</h3>
        </header>
        {/* decorative */}
        <OtherThing kind="adjust-tags" icon={<ModFilledIcon label="Adjust tags" />} title="Adjust tags" subtitle="Add or remove tags" />
        <OtherThing
          kind="set-experience"
          icon={<BookIcon label="Book" />}
          title="Set experience level"
          subtitle="Curate the most appropriate audience for this post"
        />
        <OtherThing
          kind="admin-action"
          icon={<AdminIcon label="Crown" />}
          title="Moderating actions"
          subtitle={`Moderating actions for ${username}`}
          open={adminOpen}
          onClick={() => setAdminOpen(!adminOpen)}
        />
        {adminOpen && (
          <div id="admin-action-options" className="admin-action-options dropdown-options mt-4">
            {/* decorative */}
            <button type="button" className="c-btn c-btn--destructive align-center fs-s">
              Flag {username}
            </button>
            <button
              type="button"
              className={suspended ? 'c-btn align-center fs-s' : 'c-btn c-btn--destructive align-center fs-s'}
              onClick={() => open('status')}
            >
              {suspended ? 'Unsuspend' : 'Suspend'} {username}
            </button>
            <button type="button" className="c-btn c-btn--destructive align-center fs-s" onClick={() => open('unpublishAll')}>
              Unpublish all posts for {username}
            </button>
          </div>
        )}
      </div>

      {dialog === 'unpublish' && (
        <ModerationModal title="Unpublish post" onClose={() => setDialog(null)}>
          <p>Once unpublished, this post will become invisible to the public and only accessible to {author.name}.</p>
          <p>They can still re-publish the post if they are not suspended.</p>
          <div className="mt-4">
            <button
              type="button"
              className="c-btn c-btn--primary c-btn--destructive"
              disabled={unpublish.isPending}
              onClick={() => unpublish.mutate()}
            >
              Unpublish Post
            </button>
          </div>
        </ModerationModal>
      )}

      {dialog === 'status' && (
        <ModerationModal title={`${suspended ? 'Unsuspend' : 'Suspend'} ${username}`} onClose={() => setDialog(null)}>
          <p>
            {suspended
              ? `Once unsuspended, ${username} will be able to comment and publish posts again.`
              : `Once suspended, ${username} will not be able to comment or publish posts until their suspension is removed.`}
          </p>
          <div className="crayons-field mt-4">
            <label htmlFor="moderation-reason" className="crayons-field__label">
              Note:
            </label>
            <textarea
              id="moderation-reason"
              rows={4}
              cols={70}
              placeholder={suspended ? 'Reason for unsuspension' : 'Reason for suspension'}
              className="crayons-textfield"
              aria-describedby="moderation-reason-error"
              required
              value={note}
              onChange={(event) => setNote(event.target.value)}
            />
            <p
              id="moderation-reason-error"
              className="suspend-reason-error crayons-field__description"
              style={{ color: 'red' }}
              aria-live="assertive"
            >
              {noteError}
            </p>
          </div>
          <div className="mt-4">
            <button
              type="button"
              className={suspended ? 'c-btn c-btn--primary' : 'c-btn c-btn--primary c-btn--destructive'}
              onClick={submitStatus}
            >
              {suspended ? 'Submit & Unsuspend' : 'Submit & Suspend'}
            </button>
          </div>
        </ModerationModal>
      )}

      {dialog === 'unpublishAll' && (
        <ModerationModal title="Unpublish all posts" onClose={() => setDialog(null)}>
          <p>Once unpublished, all posts by {username} will become hidden and only accessible to themselves.</p>
          <p className="mt-2">If {username} is not suspended, they can still re-publish their posts from their dashboard.</p>
          <p className="mt-2">
            <label htmlFor="note_content">Note:</label>
            <textarea
              name="note[content]"
              id="note_content"
              className="crayons-textfield note_content"
              placeholder="Note text"
              value={note}
              onChange={(event) => setNote(event.target.value)}
            />
          </p>
          <div className="mt-4">
            <button
              type="button"
              className="c-btn c-btn--destructive c-btn--primary"
              disabled={unpublishAll.isPending}
              onClick={() => unpublishAll.mutate({ username, note })}
            >
              Unpublish all posts
            </button>
          </div>
        </ModerationModal>
      )}
    </div>
  );
}