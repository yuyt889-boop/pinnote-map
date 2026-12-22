"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { AppIcon } from "@/components/AppIcon";
import type { Coordinates } from "@/types/travel";

type UploadDialogProps = {
  selectedLocation: Coordinates;
  caption: string;
  uploadFile: File | null;
  busy: boolean;
  onCaptionChange: (value: string) => void;
  onFileChange: (file: File | null) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onClose: () => void;
};

export function UploadDialog({
  selectedLocation,
  caption,
  uploadFile,
  busy,
  onCaptionChange,
  onFileChange,
  onSubmit,
  onClose,
}: UploadDialogProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    onFileChange(file);
    setPreviewUrl(file ? URL.createObjectURL(file) : null);
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section className="dialog-card upload-dialog" role="dialog" aria-modal="true" aria-labelledby="upload-title">
        <button className="dialog-close" type="button" aria-label="閉じる" onClick={onClose}><AppIcon name="close" /></button>
        <span className="dialog-mark"><AppIcon name="camera" size={22} /></span>
        <p className="eyebrow">この瞬間を記録する</p>
        <h2 id="upload-title">思い出の場所を残そう。</h2>
        <p className="dialog-copy">選択した場所: {selectedLocation.lat.toFixed(4)}, {selectedLocation.lng.toFixed(4)}</p>
        <form className="dialog-form" onSubmit={onSubmit}>
          <label htmlFor="photo-caption">ひとことメモ <span className="optional-label">任意</span></label>
          <input id="photo-caption" type="text" maxLength={140} placeholder="京都で過ごした最高の午後…" value={caption} onChange={(event) => onCaptionChange(event.target.value)} />
          <label htmlFor="photo-file">写真を選択</label>
          <input id="photo-file" type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFileChange} required />
          {previewUrl && (
            <div className="upload-preview">
              <Image src={previewUrl} alt="選択した写真のプレビュー" width={360} height={240} unoptimized />
            </div>
          )}
          <p className="upload-hint">JPEG、PNG、WebP形式 · 10 MBまで</p>
          <button className="primary-button dialog-submit" type="submit" disabled={busy || !uploadFile}>
            <AppIcon name="upload" size={17} /> {busy ? "保存しています…" : "思い出を保存"}
          </button>
        </form>
      </section>
    </div>
  );
}
