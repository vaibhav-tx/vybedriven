import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { supabase } from "@/integrations/supabase/client";
import { AuthProvider } from "@/lib/auth";
import { TeamInviteBanner } from "@/components/TeamInviteBanner";
import { getBuilderSession, BUILDER_AUTH_CHANGE_EVENT } from "@/lib/builder-auth";
import { syncCloudStore } from "@/data/events-store";
import type { User } from "@supabase/supabase-js";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  const errorMessage = (error as any)?.message || String(error || "");
  const isChunkError =
    errorMessage.includes("dynamically imported module") ||
    errorMessage.includes("Failed to fetch dynamically imported module") ||
    errorMessage.includes("Loading chunk") ||
    errorMessage.includes("missing chunk");

  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
    if (isChunkError && typeof window !== "undefined") {
      const key = "hd_chunk_reload_ts";
      const last = Number(sessionStorage.getItem(key) || 0);
      const now = Date.now();
      // Auto-reload within 10 seconds of a new deploy so stale client tabs refresh seamlessly
      if (now - last > 10000) {
        sessionStorage.setItem(key, String(now));
        window.location.reload();
      }
    }
  }, [error, isChunkError]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          {isChunkError ? "App Updated — Refreshing..." : "This page didn't load"}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {isChunkError
            ? "A newer version of Vybe Driven was just deployed. Click below to load the latest update."
            : "Something went wrong on our end. You can try refreshing or head back home."}
        </p>
        {errorMessage && (
          <p className="mt-4 rounded-xl border border-red-500/20 bg-red-950/20 p-2.5 text-xs text-red-400 font-mono text-left max-h-28 overflow-auto">
            {errorMessage}
          </p>
        )}
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              if (isChunkError && typeof window !== "undefined") {
                window.location.reload();
              } else {
                router.invalidate();
                reset();
              }
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            {isChunkError ? "Refresh Now" : "Try again"}
          </button>
          <a
            href="/"
            onClick={(e) => {
              if (isChunkError && typeof window !== "undefined") {
                e.preventDefault();
                window.location.href = "/";
              }
            }}
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1.0" },
      { name: "google-site-verification", content: "4o5pm1oHZ70Xwkp0j56F3sGtRlWxMMQjlv922S9betY" },
      { title: "Vybe Driven (Vybe) — Discover Nearest Hackathons, Coding Competitions & Tech Events" },
      { name: "description", content: "Vybe Driven (Vybe / Vibe) is India's leading platform discovering nearest hackathons, coding competitions, developer meetups, and creator awards in Mumbai and all-India." },
      { name: "keywords", content: "vybe driven, vybe, vibe driven, vibe, vybedriven, nearest hackathon, hackathons near me, hackathons in mumbai, hackathons in india, tech events, coding competitions, upcoming hackathons 2026 2027, student hackathons, luminar creators award, idea competition" },
      { name: "author", content: "Vybe Driven" },
      { name: "robots", content: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" },
      { name: "googlebot", content: "index, follow" },
      { name: "theme-color", content: "#030704" },
      { name: "geo.region", content: "IN-MH" },
      { name: "geo.placename", content: "Mumbai, Maharashtra, India" },
      { property: "og:site_name", content: "Vybe Driven" },
      { property: "og:title", content: "Vybe Driven (Vybe) — Discover Nearest Hackathons & Tech Events" },
      { property: "og:description", content: "Find the nearest hackathons, coding competitions, and developer events on Vybe Driven (Vybe / Vibe Driven)." },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "en_IN" },
      { property: "og:image", content: "https://www.vybedriven.in/vybe-driven.png" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:site", content: "@vybedriven" },
      { name: "twitter:creator", content: "@vybedriven" },
      { name: "twitter:image", content: "https://www.vybedriven.in/vybe-driven.png" },
    ],
    links: [
      { rel: "canonical", href: "https://www.vybedriven.in/" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" },
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": "https://www.vybedriven.in/#organization",
        "name": "Vybe Driven",
        "alternateName": ["Vybe", "Vybedriven", "Vibe Driven", "Vibe", "VybeDriven India"],
        "url": "https://www.vybedriven.in",
        "logo": "https://www.vybedriven.in/favicon.png",
        "image": "https://www.vybedriven.in/vybe-driven.png",
        "description": "Vybe Driven (Vybe / Vibe) is India's premier community platform discovering upcoming hackathons, coding competitions, technology summits, and creator opportunities for ambitious developers and builders.",
        "sameAs": [
          "https://www.instagram.com/vybedriven",
          "https://github.com/vaibhav-tx/vybedriven"
        ],
        "contactPoint": {
          "@type": "ContactPoint",
          "email": "vybedriven@gmail.com",
          "contactType": "customer support"
        }
      },
      {
        "@type": "WebSite",
        "@id": "https://www.vybedriven.in/#website",
        "url": "https://www.vybedriven.in",
        "name": "Vybe Driven",
        "alternateName": ["Vybe", "Vibe Driven", "Vybedriven", "Vibe"],
        "description": "Discover national hackathons, competitions and technology events across Mumbai, Bangalore, Pune and India.",
        "publisher": { "@id": "https://www.vybedriven.in/#organization" },
        "potentialAction": {
          "@type": "SearchAction",
          "target": "https://www.vybedriven.in/discover?search={search_term_string}",
          "query-input": "required name=search_term_string"
        }
      }
    ]
  };

  return (
    <html lang="en" className="dark overflow-x-hidden max-w-full" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        {/* Google AdSense */}
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-7305932051799995"
          crossOrigin="anonymous"
        />
        <script dangerouslySetInnerHTML={{ __html: `document.documentElement.classList.add('dark');try{localStorage.setItem('hd-theme','dark')}catch(e){};window.addEventListener('vite:preloadError',function(){window.location.reload();});` }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        <HeadContent />
      </head>
      <body className="overflow-x-hidden w-full max-w-full">
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<import("@/lib/auth").Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async (userId: string, currentUser?: User | null) => {
    try {
      const cacheKey = `sb_profile_cache_${userId}`;
      let p: any = null;
      try {
        const cached = typeof window !== "undefined" ? sessionStorage.getItem(cacheKey) : null;
        if (cached) p = JSON.parse(cached);
      } catch {}

      if (!p) {
        try {
          const { d1Db } = await import("@/integrations/d1/client");
          const data = await d1Db.getProfile(userId);
          if (data) {
            p = data;
          } else if (authUser?.email) {
            const newProf = {
              id: userId,
              displayName: authMeta.full_name || authMeta.name || authUser.email.split("@")[0] || "Builder",
              email: authUser.email,
              avatarUrl: authMeta.avatar_url || "👨‍💻",
              updatedAt: new Date().toISOString(),
            };
            d1Db.upsertProfile(newProf).catch(() => {});
            p = newProf;
          } else {
            p = {};
          }
          if (typeof window !== "undefined" && p) sessionStorage.setItem(cacheKey, JSON.stringify(p));
        } catch {
          p = {};
        }
      }

      let localMeta: any = {};
      try {
        const stored = typeof window !== "undefined" ? localStorage.getItem(`builder_profile_metadata_${userId}`) : null;
        if (stored) localMeta = JSON.parse(stored);
      } catch {}

      const authUser = currentUser ?? user;
      const authMeta: any = authUser?.user_metadata || {};

      const parseArray = (val: any): string[] => {
        if (Array.isArray(val)) return val;
        if (typeof val === "string" && val.trim()) {
          return val.split(",").map((s: string) => s.trim()).filter(Boolean);
        }
        return [];
      };

      const skills = parseArray(localMeta.skills).length ? parseArray(localMeta.skills) :
                     parseArray(authMeta.skills).length ? parseArray(authMeta.skills) :
                     parseArray(p.skills);

      const interests = parseArray(localMeta.interests).length ? parseArray(localMeta.interests) :
                        parseArray(authMeta.interests).length ? parseArray(authMeta.interests) :
                        parseArray(p.interests);

      const mergedProfile = {
        ...p,
        id: userId,
        display_name: p.display_name || localMeta.display_name || authMeta.full_name || authMeta.name || authUser?.email?.split("@")[0] || "",
        avatar_url: p.avatar_url || localMeta.avatar_url || authMeta.avatar_url || "👨‍💻",
        bio: p.bio || localMeta.bio || authMeta.bio || "",
        college_or_company: p.college_or_company || localMeta.college_or_company || authMeta.college_or_company || "",
        headline: localMeta.headline || authMeta.headline || p.headline || "",
        location: localMeta.location || authMeta.location || p.location || "",
        github_url: localMeta.github_url || authMeta.github_url || p.github_url || null,
        linkedin_url: localMeta.linkedin_url || authMeta.linkedin_url || p.linkedin_url || null,
        website_url: localMeta.website_url || authMeta.website_url || p.website_url || null,
        skills,
        interests,
        username: localMeta.username || authMeta.username || p.username || null,
        email: p.email || authUser?.email || null,
        created_at: p.created_at || new Date().toISOString(),
        updated_at: p.updated_at || new Date().toISOString(),
        profile_complete: Boolean(
          (p.display_name || localMeta.display_name || authMeta.full_name) &&
          (localMeta.headline || authMeta.headline) &&
          (localMeta.location || authMeta.location) &&
          skills.length
        ),
      };

      setProfile(mergedProfile as import("@/lib/auth").Profile);
    } catch {
      setProfile(null);
    }
  };

  const refreshProfile = async () => {
    if (user) {
      await fetchProfile(user.id, user);
    }
  };

  useEffect(() => {
    let active = true;

    // Synchronize latest cloud hackathons, updates & registrations
    syncCloudStore();

    const checkPendingRedirect = () => {
      if (typeof window === "undefined") return;
      try {
        const savedNext = localStorage.getItem("hd-auth-next") || sessionStorage.getItem("hd-auth-next");
        if (savedNext && savedNext !== "/auth" && savedNext.startsWith("/") && !savedNext.startsWith("//")) {
          const current = window.location.pathname + window.location.search;
          if (current !== savedNext && (window.location.pathname === "/" || window.location.pathname === "/auth")) {
            localStorage.removeItem("hd-auth-next");
            sessionStorage.removeItem("hd-auth-next");
            window.location.replace(savedNext);
          }
        }
      } catch {}
    };

    const syncSession = async () => {
      // 1. Check custom builder auth session first
      const builderUser = getBuilderSession();
      if (builderUser) {
        if (!active) return;
        setUser(builderUser);
        fetchProfile(builderUser.id, builderUser).finally(() => {
          if (active) setLoading(false);
        });
        checkPendingRedirect();
        return;
      }

      // 2. Check Supabase session
      const { data } = await supabase.auth.getSession();
      if (!active) return;
      const currentUser = data?.session?.user ?? null;
      setUser(currentUser);
      if (currentUser) {
        fetchProfile(currentUser.id, currentUser).finally(() => {
          if (active) setLoading(false);
        });
        checkPendingRedirect();
      } else {
        setProfile(null);
        setLoading(false);
      }
    };

    syncSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      // If a builder user is already active, prioritize unless Supabase sign-in occurred
      if (event === "SIGNED_IN" && session?.user) {
        setUser(session.user);
        fetchProfile(session.user.id, session.user);
        setLoading(false);
        router.invalidate();
        queryClient.invalidateQueries();
        checkPendingRedirect();
        return;
      }
      syncSession();
      router.invalidate();
      if (event !== "SIGNED_OUT") queryClient.invalidateQueries();
    });

    const handleCustomAuthChange = () => {
      syncSession();
      router.invalidate();
      queryClient.invalidateQueries();
    };

    window.addEventListener(BUILDER_AUTH_CHANGE_EVENT, handleCustomAuthChange);
    window.addEventListener("storage", handleCustomAuthChange);

    // Track internal navigation & handle external shared-link Back-to-Home fallback cleanly
    if (typeof window !== "undefined") {
      if (!window.location.pathname.startsWith("/opportunities/")) {
        try {
          sessionStorage.setItem("hd_has_internal_nav", "1");
        } catch {}
      }
    }

    const unsubscribeRouter = router.subscribe("onResolved", ({ pathChanged }) => {
      if (pathChanged) {
        try {
          sessionStorage.setItem("hd_has_internal_nav", "1");
        } catch {}
      }
    });

    const handlePopState = (e: PopStateEvent) => {
      if (typeof window === "undefined") return;
      if (e.state?.__hdSeededHome && window.location.pathname === "/") {
        router.navigate({ to: "/", replace: true });
      }
    };
    window.addEventListener("popstate", handlePopState);

    return () => {
      active = false;
      subscription.unsubscribe();
      unsubscribeRouter();
      window.removeEventListener(BUILDER_AUTH_CHANGE_EVENT, handleCustomAuthChange);
      window.removeEventListener("storage", handleCustomAuthChange);
      window.removeEventListener("popstate", handlePopState);
    };
  }, [queryClient, router]);

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider value={{ user, profile, loading, refreshProfile }}>
        <Outlet />
        <TeamInviteBanner />
      </AuthProvider>
    </QueryClientProvider>
  );
}
