"use client";

import Image from "next/image";
import { AppIcon } from "@/components/AppIcon";
import { LocationMap, initialCenter } from "@/components/LocationMap";
import { formatDate } from "@/types/travel";
import type { Coordinates, Photo } from "@/types/travel";

type MapPanelProps = {
  photos: Photo[];
  selectedLocation: Coordinates | null;
  activePhoto: Photo | null;
  googleMapsKey: string;
  onLocationSelect: (location: Coordinates) => void;
  onPhotoSelect: (photo: Photo) => void;
  onActivePhotoClear: () => void;
  onTokyoSelect: () => void;
};

export function MapPanel({
  photos,
  selectedLocation,
  activePhoto,
  googleMapsKey,
  onLocationSelect,
  onPhotoSelect,
  onActivePhotoClear,
  onTokyoSelect,
}: MapPanelProps) {
  return (
    <section className="map-panel" aria-label="旅行の地図">
      <div className="map-toolbar">
        <div className="map-toolbar-title">
          <span className="live-dot" /> 地図 <span className="map-toolbar-separator">·</span>
          <span className="map-location-label">{selectedLocation ? "場所を選択中" : "東京、日本"}</span>
        </div>
        <button className="map-action" type="button" onClick={onTokyoSelect}>
          <AppIcon name="pin" size={15} /> <span>東京を選択</span>
        </button>
      </div>
      <div className="map-canvas">
        <LocationMap
          photos={photos}
          selectedLocation={selectedLocation}
          googleMapsKey={googleMapsKey}
          onLocationSelect={onLocationSelect}
          onPhotoSelect={onPhotoSelect}
        />
        <div className="map-hint"><span className="hint-pin"><AppIcon name="pin" size={15} /></span><span>地図をクリックまたは長押しして場所を選択</span></div>
        {activePhoto && (
          <div className="photo-popover">
            <button className="popover-close" type="button" aria-label="写真の詳細を閉じる" onClick={onActivePhotoClear}><AppIcon name="close" size={15} /></button>
            <Image src={activePhoto.signedUrl} alt={activePhoto.caption || "旅の思い出"} width={150} height={96} unoptimized />
            <div className="popover-caption">{activePhoto.caption || "忘れたくないひととき"}</div>
            <div className="popover-date">{formatDate(activePhoto.inserted_at)}</div>
          </div>
        )}
      </div>
      <div className="map-footer">
        <span><span className="legend-dot" /> あなたの思い出</span>
        <span className="map-footer-note">保存した場所はあなただけが見られます</span>
      </div>
    </section>
  );
}

export { initialCenter };
