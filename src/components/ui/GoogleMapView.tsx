import { useEffect, useRef } from 'react';
import { loadGoogleMaps } from '../../utils/googleMapsLoader';

interface GoogleMapViewProps {
  center?: { lat: number; lng: number };
  zoom?: number;
  className?: string;
}

const CLEAN_STYLES: google.maps.MapTypeStyle[] = [
  { elementType: 'geometry', stylers: [{ color: '#eef2f7' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#475569' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#ffffff' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#dde5f2' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#c8daf3' }] },
  { featureType: 'poi', stylers: [{ visibility: 'off' }] },
];

export function GoogleMapView({
  center = { lat: 12.9719, lng: 77.6101 },
  zoom = 15,
  className = '',
}: GoogleMapViewProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const apiKey = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined)?.trim();

  useEffect(() => {
    if (!apiKey || !ref.current) return;
    let cancelled = false;
    loadGoogleMaps(apiKey)
      .then((g) => {
        if (cancelled || !ref.current) return;
        const map = new g.maps.Map(ref.current, {
          center,
          zoom,
          disableDefaultUI: true,
          gestureHandling: 'greedy',
          styles: CLEAN_STYLES,
        });
        new g.maps.Marker({
          map,
          position: center,
          icon: {
            path: g.maps.SymbolPath.CIRCLE,
            scale: 9,
            fillColor: '#10b981',
            fillOpacity: 1,
            strokeColor: '#ffffff',
            strokeWeight: 2.5,
          },
        });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [apiKey, center.lat, center.lng, zoom]);

  return <div ref={ref} className={`h-full w-full bg-[#eef2f7] ${className}`} />;
}
