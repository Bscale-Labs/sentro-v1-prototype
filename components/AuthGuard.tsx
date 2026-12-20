"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useRouter, usePathname } from "next/navigation";
import { isAuthenticated } from "@/lib/auth";

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const authenticated = useSyncExternalStore(subscribe, isAuthenticated, () => null);

  useEffect(() => {
    if (authenticated === null) return;
    if (pathname === "/login" && authenticated) router.replace("/");
    if (pathname !== "/login" && !authenticated) router.replace("/login");
  }, [authenticated, pathname, router]);

  if (pathname !== "/login" && !authenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-sm text-muted-foreground">Loading...</div>
      </div>
    );
  }

  return <>{children}</>;
}
