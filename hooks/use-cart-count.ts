"use client";

import { useState, useEffect } from "react";

// Global state so all instances share the same count
let listeners: Array<(count: number) => void> = [];
let cachedCount = 0;

export function notifyCartChange(count: number) {
  cachedCount = count;
  listeners.forEach((fn) => fn(count));
}

export function useCartCount() {
  const [count, setCount] = useState(cachedCount);

  useEffect(() => {
    // Fetch fresh count on mount
    fetch("/api/cart/count")
      .then((r) => r.json())
      .then((data) => {
        cachedCount = data.count ?? 0;
        setCount(cachedCount);
      })
      .catch(() => {});

    // Subscribe to changes
    listeners.push(setCount);
    return () => {
      listeners = listeners.filter((fn) => fn !== setCount);
    };
  }, []);

  return count;
}
