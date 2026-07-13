"use client";

export function useAuth() {
  return {
    signedIn: false,
    userId: null,
    userName: null,
  };
}
