import { useEffect, useState } from 'react';

const KEY = 'seller';
const EVENT = 'seller-auth-change';

export function getSeller() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setSeller(seller) {
  localStorage.setItem(KEY, JSON.stringify(seller));
  window.dispatchEvent(new Event(EVENT));
}

export function clearSeller() {
  localStorage.removeItem(KEY);
  window.dispatchEvent(new Event(EVENT));
}

export function useSeller() {
  const [seller, setState] = useState(getSeller);
  useEffect(() => {
    const sync = () => setState(getSeller());
    window.addEventListener(EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);
  return seller;
}

export function initials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
}

export function apiError(err, fallback = 'Something went wrong') {
  const data = err?.response?.data;
  if (data && typeof data === 'object') {
    if (data.message) return data.message;
    const vals = Object.values(data);
    if (vals.length) return `Validation error: ${vals.join(', ')}`;
  }
  return fallback;
}
