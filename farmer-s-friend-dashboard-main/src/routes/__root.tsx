import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { I18nProvider } from "../lib/i18n";
import { reportError } from "../lib/error-reporting";
import { TopNav } from "../components/farm/TopNav";
import { AccountNotices } from "../components/farm/AccountChip";
import { AppUpdatedNotice } from "../components/farm/AppUpdatedNotice";
import { BottomNav } from "../components/farm/BottomNav";
import { FooterNote } from "../components/farm/FooterNote";
import { SweepPhonePlace } from "../components/farm/location/KeptPlace";
import { HeldPointScope } from "../components/farm/location/HeldPointScope";
import { PagePurpose } from "../components/farm/PagePurpose";
import { CrisisOnScreenScope } from "../lib/crisis-on-screen";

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

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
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
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "author", content: "AIAIC" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:site", content: "@AIAIC" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.ico?v=aiaic", type: "image/x-icon" },
      { rel: "icon", href: "/favicon.png?v=aiaic", type: "image/png" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png?v=aiaic" },
      // her body face, self-hosted (push D2, the signboard: `styles.css`'s @font-face): its Devanagari file is fetched
      // before the sheet asks for it, as her screens are Marathi and Hindi first; nothing is asked of another host
      {
        rel: "preload",
        href: "/fonts/anek-devanagari/anek-devanagari-devanagari.woff2",
        as: "font",
        type: "font/woff2",
        crossOrigin: "anonymous",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <I18nProvider>
        {/* a crisis card on her screen is first: the page's band steps aside while one shows (push D2) */}
        <CrisisOnScreenScope>
          <div className="flex min-h-screen flex-col bg-background text-foreground">
            {/* after a deploy, an old server function: "The app was updated." (lane AN, item 3) */}
            <AppUpdatedNotice />
            {/* her place kept on this phone, gone once unused past AIAIC's days (push 3, lane LOC-ANN; RC-08, F-08) */}
            <SweepPhonePlace />
            {/* the point she confirmed (not kept) only on the advice it was found for, let go as she leaves it
              (push 3, lane LOC-ANN; the one check's CK-F2) */}
            <HeldPointScope />
            <TopNav />
            <AccountNotices />
            {/* Room under the page for the bottom menu: its words at 14 px (push D2's check, D2-3) make it up to
                99 px tall in Marathi at 360 px, so a page's last line stays above it (7 rem, 112 px). */}
            <main className="flex-1 pb-28 sm:pb-24">
              {/* every page says what it is for, once, at its top (push D2: `lib/page-purpose.ts`); the landing and
                  Where to sell draw theirs under their first answer instead (`drawnByPage`, D2's check) */}
              <PagePurpose />
              {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
              <Outlet />
            </main>
            <FooterNote />
            <BottomNav />
          </div>
        </CrisisOnScreenScope>
      </I18nProvider>
    </QueryClientProvider>
  );
}
