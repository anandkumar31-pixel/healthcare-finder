import { useEffect, useRef } from 'react';
import L from 'leaflet';
import styles from './Map.module.css';

function makeIcon(selected = false) {
  const color = selected ? '#3fb68b' : '#5a8a7a';
  const border = selected ? '#7ee8bf' : '#3fb68b';
  return L.divIcon({
    className: '',
    html: `<div style="
      width:14px;height:14px;
      background:${color};
      border:2px solid ${border};
      border-radius:50%;
      box-shadow:0 1px 6px rgba(0,0,0,.5);
      transition:all .2s
    "></div>`,
    iconSize: [14, 14],
    iconAnchor: [7, 7],
  });
}

export default function Map({ providers, filter, center, selected, onSelect }) {
  const mapRef = useRef(null);
  const leafletMap = useRef(null);
  const layerRef = useRef(null);
  const markersRef = useRef({});

  // Init map once
  useEffect(() => {
    const m = L.map(mapRef.current).setView([39.5, -98.35], 4);
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '© OpenStreetMap contributors © CARTO',
      subdomains: 'abcd',
      maxZoom: 19,
    }).addTo(m);
    layerRef.current = L.layerGroup().addTo(m);
    leafletMap.current = m;
    return () => m.remove();
  }, []);

  // Pan to center when search results arrive
  useEffect(() => {
    if (center && leafletMap.current) {
      leafletMap.current.setView([center.lat, center.lon], 14, { animate: true });
    }
  }, [center]);

  // Re-render markers when providers or filter changes
  useEffect(() => {
    if (!layerRef.current) return;
    layerRef.current.clearLayers();
    markersRef.current = {};

    const filtered =
      filter === 'All'
        ? providers
        : providers.filter((p) =>
            p.specialty.toLowerCase().includes(filter.toLowerCase())
          );

    filtered.forEach((p) => {
      const marker = L.marker([p.lat, p.lon], {
        icon: makeIcon(selected?.id === p.id),
      }).addTo(layerRef.current);

      marker.bindPopup(`
        <div style="font-weight:500;font-size:.88rem;margin-bottom:3px;color:var(--text)">${p.name}</div>
        <div style="font-size:.75rem;color:var(--accent);margin-bottom:3px">${p.specialty}</div>
        <div style="font-size:.72rem;color:var(--muted)">${p.address}</div>
      `);

      marker.on('click', () => onSelect(p));
      markersRef.current[p.id] = marker;
    });
  }, [providers, filter]); // eslint-disable-line

  // Update icon when selection changes
  useEffect(() => {
    Object.entries(markersRef.current).forEach(([id, marker]) => {
      marker.setIcon(makeIcon(selected && String(selected.id) === String(id)));
    });
    if (selected && markersRef.current[selected.id] && leafletMap.current) {
      leafletMap.current.setView([selected.lat, selected.lon], 16, { animate: true });
      markersRef.current[selected.id].openPopup();
    }
  }, [selected]);

  return <div ref={mapRef} className={styles.map} />;
}
