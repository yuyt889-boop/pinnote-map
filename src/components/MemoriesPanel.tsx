"use client";

import Image from "next/image";
import type { User } from "@supabase/supabase-js";
import { AppIcon } from "@/components/AppIcon";
import { formatDate } from "@/types/travel";
import type { Coordinates, Photo, AuthMode } from "@/types/travel";

type MemoriesPanelProps = {
  photos: Photo[];
  user: User | null;
  activePhoto: Photo | null;
  selectedLocation: Coordinates | null;
  showUploader: boolean;
  onPhotoSelect: (photo: Photo) => void;
  onAuthModeChange: (mode: AuthMode) => void;
  onFirstPhotoAdd: () => void;
};

export function MemoriesPanel({
  photos,
  user,
  activePhoto,
  selectedLocation,
  showUploader,
  onPhotoSelect,
  onAuthModeChange,
  onFirstPhotoAdd,
}: MemoriesPanelProps) {
  return (
    <aside className="memories-panel">
      <div className="memories-heading">
        <div><p className="eyebrow">旅のひとコマ</p><h2>最近の思い出</h2></div>
        <span className="memories-number">{String(photos.length).padStart(2, "0")}</span>
      </div>
      {photos.length > 0 ? (
        <div className="memory-list">
          {photos.slice(0, 8).map((photo) => (
            <button
              className={`memory-card${activePhoto?.id === photo.id ? " memory-card-active" : ""}`}
              key={photo.id}
              type="button"
              onClick={() => onPhotoSelect(photo)}
            >
              <Image src={photo.signedUrl} alt="" width={56} height={56} unoptimized className="memory-thumb" />
              <span className="memory-card-copy">
                <strong>{photo.caption || "忘れたくないひととき"}</strong>
                <span><AppIcon name="pin" size={12} /> {photo.latitude.toFixed(3)}, {photo.longitude.toFixed(3)}</span>
                <small>{formatDate(photo.inserted_at)}</small>
              </span>
            </button>
          ))}
        </div>
      ) : (
        <div className="empty-memories">
          <div className="empty-illustration">
            <span className="empty-sun" /><span className="empty-hill hill-back" /><span className="empty-hill hill-front" />
            <span className="empty-pin"><AppIcon name="pin" size={20} /></span>
          </div>
          <h3>ここから旅の記録が始まります</h3>
          <p>お気に入りの場所にピンを立て、写真を追加して、地図に思い出を残しましょう。</p>
          {!user && (
            <button className="text-button" type="button" onClick={() => onAuthModeChange("sign-up")}>アカウントを作成 <AppIcon name="arrow" size={15} /></button>
          )}
          {user && !showUploader && (
            <button className="text-button" type="button" onClick={onFirstPhotoAdd}>最初の写真を追加 <AppIcon name="arrow" size={15} /></button>
          )}
        </div>
      )}
      <div className="memories-footer">
        <span>いつか、このピンがあなただけの物語に。</span><span className="footer-sparkle">✳</span>
      </div>
    </aside>
  );
}
