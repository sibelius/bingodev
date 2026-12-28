'use client';
import { useEffect } from 'react';

export default function Offline() {
  useEffect(() => {
    if (process.env.NODE_ENV === 'production') navigator.serviceWorker?.register(`/sw.js?v=${process.env.NEXT_PUBLIC_BUILD}`).catch(() => {});
  }, []);
  return null;
}
