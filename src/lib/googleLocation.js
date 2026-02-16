/**
 * Parse latitude and longitude from a Google Maps URL.
 * Supports formats:
 *   - https://www.google.com/maps/place/.../@24.8607,67.0011,...
 *   - https://maps.google.com/?q=24.8607,67.0011
 *   - https://www.google.com/maps/place/24.8607,67.0011
 *   - https://maps.app.goo.gl/... (if it contains @lat,lng)
 *
 * Returns { lat, lng } or null if parsing fails.
 */
export function parseGoogleMapsLink(url) {
  if (!url || typeof url !== "string") return null;

  // Pattern 1: @lat,lng in the URL (most common)
  const atPattern = /@(-?\d+\.?\d*),(-?\d+\.?\d*)/;
  const atMatch = url.match(atPattern);
  if (atMatch) {
    return { lat: parseFloat(atMatch[1]), lng: parseFloat(atMatch[2]) };
  }

  // Pattern 2: ?q=lat,lng or &q=lat,lng
  const qPattern = /[?&]q=(-?\d+\.?\d*),(-?\d+\.?\d*)/;
  const qMatch = url.match(qPattern);
  if (qMatch) {
    return { lat: parseFloat(qMatch[1]), lng: parseFloat(qMatch[2]) };
  }

  // Pattern 3: /place/lat,lng
  const placePattern = /\/place\/(-?\d+\.?\d*),(-?\d+\.?\d*)/;
  const placeMatch = url.match(placePattern);
  if (placeMatch) {
    return { lat: parseFloat(placeMatch[1]), lng: parseFloat(placeMatch[2]) };
  }

  // Pattern 4: ll=lat,lng
  const llPattern = /[?&]ll=(-?\d+\.?\d*),(-?\d+\.?\d*)/;
  const llMatch = url.match(llPattern);
  if (llMatch) {
    return { lat: parseFloat(llMatch[1]), lng: parseFloat(llMatch[2]) };
  }

  return null;
}
