import * as Location from 'expo-location';
import { useEffect, useState } from 'react';

export function useLocation(){
  const [location, setLocation] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        let { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') { setError('Permission refusée'); return; }
        const loc = await Location.getCurrentPositionAsync({});
        setLocation(loc);
      } catch(e){ setError(String(e)); }
    })();
  }, []);

  return { location, error };
}
