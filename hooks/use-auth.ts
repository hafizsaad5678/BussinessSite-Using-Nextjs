"use client";

import { useState, useEffect } from "react";
import { getSessionClient } from "@/lib/auth/actions";
import type { SessionUser } from "@/lib/auth/session";

export function useAuth() {
  const [state, setState] = useState<{
    signedIn: boolean | null;
    userId: string | null;
    userName: string | null;
    role: "admin" | "customer" | null;
  }>({
    signedIn: null,
    userId: null,
    userName: null,
    role: null,
  });

  useEffect(() => {
    getSessionClient().then((user) => {
      setState({
        signedIn: !!user,
        userId: user?.id ?? null,
        userName: user?.fullName?.split(" ")[0] ?? null,
        role: user?.role ?? null,
      });
    });
  }, []);

  return state;
}
