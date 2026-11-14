import { useEffect, useRef } from 'react';
import L from 'leaflet';

const pinIcon = L.divIcon({
  className: '',
  html: `<svg width="34" height="44" viewBox="0 0 34 44" xmlns="http://www.w3.org/2000/svg"><path d="M17 43s15-14.5 15-26A15 15 0 0 0 2 17c0 11.5 15 26 15 26z" fill="#6B4C73" stroke="#fff" stroke-width="2.5"/><circle cx="17" cy="17" r="6" fill="#F2C14E"/></svg>`,
  iconSize: [34, 44],
  iconAnchor: [17, 43],
});

/**
 * Real OpenStreetMap view. Pass onPick to let the user tap the map to drop a pin.
 */
export function MapView({ lat, lng, onPick, height = 180, zoom = 16, label }: { lat: number; lng: number; onPick?: (lat: number, lng: number) => void; height?: number; zoom?: number; label: string }) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const marker = useRef<L.Marker | null>(null);
  const pickRef = useRef(onPick);
  pickRef.current = onPick;

  useEffect(() => {
    if (!el.current || map.current) return;
    const m = L.map(el.current, { zoomControl: false, attributionControl: true, scrollWheelZoom: false }).setView([lat, lng], zoom);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap' }).addTo(m);
    L.control.zoom({ position: 'bottomright' }).addTo(m);
    marker.current = L.marker([lat, lng], { icon: pinIcon }).addTo(m);
    m.on('click', (e: L.LeafletMouseEvent) => pickRef.current?.(e.latlng.lat, e.latlng.lng));
    map.current = m;
    return () => {
      m.remove();
      map.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    marker.current?.setLatLng([lat, lng]);
    map.current?.panTo([lat, lng]);
  }, [lat, lng]);

  return <div ref={el} role="application" aria-label={`Map of ${label}`} style={{ height }} className="z-0 w-full overflow-hidden rounded-2xl border border-line" />;
}

export const mapsLink = (name: string, address?: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address ?? `${name}, Harrisonburg, VA`)}`;

/** Distance in miles between two coordinates. */
export function milesBetween(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 3958.8;
  const toRad = (x: number) => (x * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
