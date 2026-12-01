"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { room, useRoom } from "./store";

/**
 * Deep links for the room's panels.
 *
 *   /jobs            → Past jobs panel
 *   /jobs/<chapter>  → that job's sheet
 *   /apps/<app>      → that app's detail
 *   /blog, /blog/…   → handled by the existing bookshelf route sync
 *
 * Opening a panel pushes its URL; closing pops back to the room ("/") in
 * history (so Esc/Back behave the way a visitor expects). Visiting a deep
 * URL opens the overlay straight away and skips the loading screen.
 */

export function panelHref(id: string, arg: string | null) {
  if (id === "jobs") return arg ? `/jobs/${arg}` : "/jobs";
  if (id === "app") return arg ? `/apps/${arg}` : "/apps";
  if (id === "projects") return "/projects";
  return null;
}

/** Parse a room-panel pathname; null when the path isn't a panel route. */
export function panelFromPath(pathname: string): { id: "jobs" | "projects" | "app"; arg: string | null } | null {
  if (pathname === "/jobs") return { id: "jobs", arg: null };
  const job = pathname.match(/^\/jobs\/([\w-]+)$/);
  if (job) return { id: "jobs", arg: job[1] };
  if (pathname === "/projects") return { id: "projects", arg: null };
  const app = pathname.match(/^\/apps\/([\w-]+)$/);
  if (app) return { id: "app", arg: app[1] };
  return null;
}

/**
 * Keep history in step with the overlays. Called inside RoomExperience so it
 * sees every panel open/close.
 */
export function useRoomUrlSync() {
  const active = useRoom((s) => s.active);
  const arg = useRoom((s) => s.arg);
  const pathname = usePathname() ?? "/";
  const router = useRouter();

  // opening a panel: put its URL in the bar (replace, so Back always leaves the room)
  useEffect(() => {
    if (pathname.startsWith("/blog")) return; // blog has its own two-way sync
    const href = active ? panelHref(active, arg) : null;
    if (href && pathname !== href) window.history.replaceState(null, "", href);
    if (!active && pathname !== "/" && !pathname.startsWith("/blog") && panelFromPath(pathname)) {
      // the overlay was closed (Esc / pin) while on a panel URL → back to the room
      window.history.replaceState(null, "", "/");
    }
  }, [active, arg, pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  // visiting a panel deep link: open the overlay once the room is live
  useEffect(() => {
    const parsed = panelFromPath(pathname);
    if (!parsed) return;
    const s = room.get();
    if (s.active === parsed.id && s.arg === parsed.arg) return;
    room.use(parsed.id === "jobs" && !parsed.arg ? "jobs" : parsed.id);
    if (parsed.arg) room.setArg(parsed.arg);
  }, [pathname]);
}
