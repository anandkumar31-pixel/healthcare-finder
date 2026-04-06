import { useState, useCallback } from 'react';
import { fetchWellbeingPlaces, zipToLatLon } from '../utils/geo';

export function useWellbeingSearch() {
  const [places, setPlaces] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);
  const [center, setCenter] = useState(null);

  const search = useCallback(async (lat, lon, radius) => {
    setLoading(true);
    setError('');
    try {
      const results = await fetchWellbeingPlaces(lat, lon, radius);
      setPlaces(results);
      setCenter({ lat, lon });
      setSearched(true);
    } catch {
      setError('Could not load places. Check your connection and try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  const searchByZip = useCallback(
    async (zip, radius) => {
      if (!/^\d{5}$/.test(zip.trim())) {
        setError('Please enter a valid 5-digit ZIP code.');
        return;
      }
      setLoading(true);
      setError('');
      try {
        const { lat, lon } = await zipToLatLon(zip.trim());
        await search(lat, lon, radius);
      } catch (e) {
        setError(e.message || 'Network error. Please try again.');
        setLoading(false);
      }
    },
    [search]
  );

  const searchByGPS = useCallback(
    (radius) => {
      if (!navigator.geolocation) {
        setError('Geolocation is not supported by your browser.');
        return;
      }
      setLoading(true);
      setError('');
      navigator.geolocation.getCurrentPosition(
        (pos) => search(pos.coords.latitude, pos.coords.longitude, radius),
        () => {
          setError('Could not get your location. Try entering a ZIP code.');
          setLoading(false);
        }
      );
    },
    [search]
  );

  return { providers: places, loading, error, searched, center, searchByZip, searchByGPS };
}
