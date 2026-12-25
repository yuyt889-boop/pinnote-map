"use client";

import Image from "next/image";
import { createPortal } from "react-dom";
import { useEffect, useState } from "react";
import { APIProvider, Map, Marker, useMap } from "@vis.gl/react-google-maps";
import { AppIcon } from "@/components/AppIcon";
import type { Coordinates, Photo } from "@/types/travel";

const initialCenter = { lat: 35.6812, lng: 139.7671 };

function PhotoMapMarker({
  photo,
  onPhotoSelect,
}: {
  photo: Photo;
  onPhotoSelect: (photo: Photo) => void;
}) {
  const map = useMap();
  const [container, setContainer] = useState<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!map) return;

    const markerContainer = document.createElement("div");
    markerContainer.className = "photo-map-marker-overlay";
    const overlay = new google.maps.OverlayView();

    overlay.onAdd = () => {
      const panes = overlay.getPanes();
      if (!panes) return;
      panes.overlayMouseTarget.appendChild(markerContainer);
      google.maps.OverlayView.preventMapHitsAndGesturesFrom(markerContainer);
      setContainer(markerContainer);
    };
    overlay.draw = () => {
      const point = overlay.getProjection().fromLatLngToDivPixel({
        lat: photo.latitude,
        lng: photo.longitude,
      });
      if (!point) return;
      markerContainer.style.left = `${point.x}px`;
      markerContainer.style.top = `${point.y}px`;
    };
    overlay.onRemove = () => markerContainer.remove();

    overlay.setMap(map);

    return () => {
      overlay.setMap(null);
    };
  }, [map, photo.latitude, photo.longitude]);

  if (!container) return null;

  return createPortal(
    <button
      className="photo-map-marker"
      type="button"
      aria-label={`写真を表示: ${photo.caption || "保存した思い出"}`}
      title={photo.caption || "保存した写真"}
      onClick={() => onPhotoSelect(photo)}
    >
      <Image src={photo.signedUrl} alt="" width={38} height={38} unoptimized draggable={false} />
    </button>,
    container,
  );
}

export function LocationMap({
  photos,
  selectedLocation,
  googleMapsKey,
  onLocationSelect,
  onPhotoSelect,
}: {
  photos: Photo[];
  selectedLocation: Coordinates | null;
  googleMapsKey: string;
  onLocationSelect: (coordinates: Coordinates) => void;
  onPhotoSelect: (photo: Photo) => void;
}) {
  if (!googleMapsKey) {
    return (
      <div className="map-placeholder" role="img" aria-label="東京周辺の地図プレビュー">
        <div className="map-grid" />
        <div className="map-water" />
        <div className="map-road road-one" />
        <div className="map-road road-two" />
        <div className="map-road road-three" />
        <div className="map-park"><span>代々木公園</span></div>
        <div className="map-river" />
        <div className="map-place place-one">新宿</div>
        <div className="map-place place-two">渋谷</div>
        <div className="map-place place-three">千代田</div>
        <div className="map-preview-pin"><AppIcon name="pin" size={27} /></div>
        <div className="map-zoom"><button aria-label="拡大">+</button><button aria-label="縮小">−</button></div>
        <div className="map-attribution">地図のプレビュー · Google Maps APIキーを設定すると利用できます</div>
      </div>
    );
  }

  return (
    <APIProvider apiKey={googleMapsKey} language="ja" region="JP">
      <Map
        defaultCenter={initialCenter}
        defaultZoom={10}
        gestureHandling="greedy"
        mapId={process.env.NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID}
        disableDefaultUI
        zoomControl
        mapTypeControl={false}
        streetViewControl={false}
        fullscreenControl={false}
        clickableIcons={false}
        onClick={(event) => {
          if (event.detail.latLng) onLocationSelect(event.detail.latLng);
        }}
        onContextmenu={(event) => {
          event.domEvent?.preventDefault();
          if (event.detail.latLng) onLocationSelect(event.detail.latLng);
        }}
        className="google-map"
      >
        {photos.map((photo) => (
          <PhotoMapMarker
            key={photo.id}
            photo={photo}
            onPhotoSelect={onPhotoSelect}
          />
        ))}
        {selectedLocation && (
          <Marker
            position={selectedLocation}
            title="選択中の地点"
            icon={{
              path: google.maps.SymbolPath.CIRCLE,
              scale: 9,
              fillColor: "#808080",
              fillOpacity: 1,
              strokeColor: "#ffffff",
              strokeWeight: 3,
            }}
          />
        )}
      </Map>
    </APIProvider>
  );
}

export { initialCenter };
