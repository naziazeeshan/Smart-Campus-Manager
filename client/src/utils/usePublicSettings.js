import { useEffect, useState } from 'react';
import { api } from '../api/client.js';

// Settings that are safe to show before login (registration open? email reset available?)
export default function usePublicSettings() {
  const [s, setS] = useState({ allowRegistration: true, resetEnabled: false, institutionName: '' });
  useEffect(() => { api.get('/settings/public').then(setS).catch(() => {}); }, []);
  return s;
}
