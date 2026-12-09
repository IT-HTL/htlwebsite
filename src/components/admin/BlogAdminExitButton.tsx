"use client";

import { createPortal } from "react-dom";
import { useCallback, useState } from "react";

import { blogAdminTouchLinkClass } from "@/components/admin/blog-admin-styles";
import {
  BLOG_ADMIN_LOADER_DELAY_MS,
  BLOG_ADMIN_SESSION_EXIT_NOTICE,
} from "@/components/admin/blog-admin-loader-constants";
import { BlogAdminRoboticsLoader } from "@/components/admin/BlogAdminRoboticsLoader";

const LOGOUT_URL = "/api/blog/admin/logout";

type Props = {
  children: React.ReactNode;
  redirectTo: string;
  headline: string;
  submessage?: string;
  className?: string;
};

async function endAdminSession(): Promise<void> {
  try {
    await fetch(LOGOUT_URL, {
      method: "POST",
      credentials: "same-origin",
      cache: "no-store",
    });
  } catch {
    if (navigator.sendBeacon) {
      navigator.sendBeacon(LOGOUT_URL, "");
    }
  }
}

function ExitOverlay({
  headline,
  submessage,
}: {
  headline: string;
  submessage: string;
}) {
  if (typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-void/92 px-4 backdrop-blur-md">
      <div className="pointer-events-none absolute inset-0 bg-grid-faint bg-[length:48px_48px] opacity-10" />
      <BlogAdminRoboticsLoader
        message={headline}
        submessage={submessage}
        className="relative min-h-0 w-full max-w-md py-8"
      />
    </div>,
    document.body,
  );
}

export function BlogAdminExitButton({
  children,
  redirectTo,
  headline,
  submessage = BLOG_ADMIN_SESSION_EXIT_NOTICE,
  className = blogAdminTouchLinkClass,
}: Props) {
  const [exiting, setExiting] = useState(false);

  const onExit = useCallback(async () => {
    if (exiting) return;
    setExiting(true);

    await new Promise<void>((resolve) =>
      setTimeout(resolve, BLOG_ADMIN_LOADER_DELAY_MS),
    );

    await endAdminSession();
    window.location.replace(redirectTo);
  }, [exiting, redirectTo]);

  return (
    <>
      {exiting ? <ExitOverlay headline={headline} submessage={submessage} /> : null}
      <button
        type="button"
        disabled={exiting}
        onClick={() => void onExit()}
        className={`${className} disabled:opacity-60`}
      >
        {children}
      </button>
    </>
  );
}
