export type LonLat = [number, number];

export function parseLatLon(text: string): LonLat | null {
  const parts = text
    .split(/[,\s]+/)
    .filter(Boolean)
    .map(Number);
  if (parts.length !== 2 || parts.some(Number.isNaN)) return null;

  const [lat, lon] = parts;
  if (Math.abs(lat) > 90 || Math.abs(lon) > 180) return null;
  return [lon, lat];
}

export function formatLatLon([lon, lat]: LonLat): string {
  return `${lat.toFixed(5)}, ${lon.toFixed(5)}`;
}

export function averageLonLat(coords1: LonLat, coords2: LonLat): LonLat {
  return [
    (coords1[0] + coords2[0]) / 2,
    (coords1[1] + coords2[1]) / 2,
  ];
}

export function zoomToFit(a: LonLat, b: LonLat, aspect = 2.5): number {
  const width = Math.abs(a[0] - b[0]);
  const height = Math.abs(mercatorY(a[1]) - mercatorY(b[1]));
  const margin = 1.4; // 1 = the points touch the edge

  return Math.min(300 / (Math.max(width, height * aspect) * margin), 64);
}

function mercatorY(lat: number) {
  return (Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) * 180) / Math.PI;
}

export function distanceKm([lon1, lat1]: LonLat, [lon2, lat2]: LonLat): number {
  const rad = (deg: number) => (deg * Math.PI) / 180;
  const a =
    Math.sin(rad(lat2 - lat1) / 2) ** 2 +
    Math.cos(rad(lat1)) *
    Math.cos(rad(lat2)) *
    Math.sin(rad(lon2 - lon1) / 2) ** 2;

  return 2 * 6371 * Math.asin(Math.sqrt(a)); // 6371 = Earth's radius in km
}

export function formatDistance(km: number) {
  if (km < 1)
    return `${Math.round(km * 1000)}m`
  if (km < 10)
    return `${km.toFixed(2)}km`
  if (km < 50)
    return `${km.toFixed(1)}km`
  return `${Math.round(km)}km`
}