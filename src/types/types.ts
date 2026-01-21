export type Location = {
  latitude: number;
  longitude: number;
}

export type Capsule = {
  id: string;
  title: string;
  lat: number;
  lng: number;
  isUnlockable?: boolean;
};