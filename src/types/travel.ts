export type Coordinates = {
  lat: number;
  lng: number;
};

export type Photo = {
  id: string;
  caption: string;
  latitude: number;
  longitude: number;
  inserted_at: string;
  signedUrl: string;
};

export type AuthMode = "sign-in" | "sign-up";

export function formatDate(value: string) {
  return new Intl.DateTimeFormat("ja-JP", {
    day: "numeric",
    year: "numeric",
    month: "long",
  }).format(new Date(value));
}
