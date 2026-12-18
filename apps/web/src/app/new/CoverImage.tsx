'use client';

import { useRef } from 'react';
import { checkImage, useImageUpload } from './useImageUpload';
import { Spinner } from './Spinner';
import { Icon } from './icons';

type Props = {
  url: string | null; // the current cover (null = none)
  onChange: (url: string | null) => void; // a new cover was uploaded, or Remove was pressed
  mobile: boolean;
  onInvalid: (message: string) => void; // wrong type / too big: dev.to shows these in the snackbar
};

// dev.to's cover image row (Forem: ArticleCoverImage.jsx): [preview] [Upload / Change] [Generate] [Video] [Remove]
export function CoverImage({ url, onChange, mobile, onInvalid }: Props) {
  const upload = useImageUpload();
  const inputRef = useRef<HTMLInputElement>(null);

  function onFileChosen(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = ''; // so picking the same file again still counts as a change
    if (!file) return;
    const problem = checkImage(file);
    if (problem) return onInvalid(problem);
    upload.mutate({ file }, { onSuccess: onChange }); // onChange(url) = the new cover
  }

  const fileInput = (
    <input ref={inputRef} type="file" accept="image/*" className="screen-reader-only" onChange={onFileChosen} />
  );

  return (
    <div className="editor-cover">
      {url && !upload.isPending && (
        <img src={url} className="editor-cover-image" width={250} height={105} alt="Post cover" />
      )}
      <div className="editor-cover-buttons">
        {upload.isPending ? (
          <span className="editor-cover-uploading">
            <Spinner /> Uploading...
          </span>
        ) : (
          <>
            {mobile ? (
              // dev.to opens a small "Upload Image / Generate Image" window here; we open the file window directly
              <>
                <button type="button" className="editor-cover-btn" onClick={() => inputRef.current?.click()}>
                  <Icon name="image" />
                  {url ? 'Change Cover' : 'Add Cover Image'}
                </button>
                {fileInput}
              </>
            ) : (
              <>
                {/* a <label> around a file input: clicking anywhere on the label opens the file window */}
                <label className="editor-cover-btn editor-cover-label">
                  <Icon name="image" />
                  {url ? 'Change' : 'Upload Cover Image'}
                  {fileInput}
                  <span className="toolbar-tip editor-cover-tip">Use a ratio of 1000:420 for best results.</span>
                </label>
                {/* placeholder: no AI images in our clone */}
                  <button type="button" className="editor-cover-btn editor-cover-generate">
                  <Icon name="spark" />
                  Generate Image
                </button>
              </>
            )}
            {/* placeholder: no video covers in our clone */}
              <button type="button" className="editor-cover-btn">
              <Icon name="play" />
              Cover Video Link
            </button>
            {url && (
              <button type="button" className="editor-cover-remove" onClick={() => onChange(null)}>
                Remove
              </button>
            )}
          </>
        )}
      </div>
      {upload.isError && <p className="articleform__uploaderror">{upload.error.message}</p>}
    </div>
  );
}