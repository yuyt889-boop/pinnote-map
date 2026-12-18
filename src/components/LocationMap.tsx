"use client";

import { APIProvider, Map, Marker } from "@vis.gl/react-google-maps";
import { AppIcon } from "@/components/AppIcon";
import type { Coordinates, Photo } from "@/types/travel";

const initialCenter = { lat: 35.6812, lng: 139.7671 };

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
        defaultZoom={12}
        gestureHandling="greedy"
        disableDefaultUI
        zoomControl
        mapTypeControl={false}
        streetViewControl={false}
        fullscreenControl={false}
        clickableIcons={false}
        onClick={(event) => {
          if (event.detail.latLng) onLocationSelect(event.detail.latLng);
        }}
        className="google-map"
      >
        {photos.map((photo) => (
          <Marker
            key={photo.id}
            position={{ lat: photo.latitude, lng: photo.longitude }}
            title={photo.caption || "旅行の写真"}
            onClick={() => onPhotoSelect(photo)}
          />
        ))}
        {selectedLocation && (
          <Marker
            position={selectedLocation}
            title="選択中の地点"
            icon={{
              path: google.maps.SymbolPath.CIRCLE,
              scale: 9,
              fillColor: "#e76f51",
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
