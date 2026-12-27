import { handleNewsletterSignup, type NewsletterEnv as BrevoEnv } from './brevo-signup.ts';
import { handleParticipation, type ParticipationEnv } from './participation.ts';
import { handleFormNotifications } from './participation-email.ts';
import { handleContentRequest, refreshScheduledEvents } from "./content";
import { handleContactRequest, type ContactEnv } from "./contact";
import { handleUnsubscribe } from "./unsubscribe";

interface Env extends ParticipationEnv, ContactEnv, BrevoEnv {
  NEWSLETTER_TOKEN_SECRET?: string;
  SITE_URL: string;
  ASSETS?: Fetcher;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === '/api/participation') return handleParticipation(request, env);

    if (url.pathname.startsWith("/api/content/")) {
      const contentResponse = await handleContentRequest(request, env);

      if (contentResponse) {
        return contentResponse;
      }
    }

    if (url.pathname === "/api/contact") {
      const contactResponse = await handleContactRequest(request, env);

      if (contactResponse) {
        return contactResponse;
      }
    }

    if (url.pathname === "/api/newsletter/subscribe") return handleNewsletterSignup(request, env);

    if (url.pathname === "/api/newsletter/unsubscribe" || url.pathname === "/api/newsletter/feedback/unsubscribe") {
      return handleUnsubscribe(request, env);
    }

    if (url.pathname.startsWith("/api/") || url.pathname === "/newsletter/admin" || url.pathname.startsWith("/newsletter/admin/")) {
      return new Response("Not found", { status: 404 });
    }

    if (!env.ASSETS) {
      return new Response("Static assets binding is not configured.", {
        status: 500,
      });
    }

    // Serve static assets
    const assetResponse = await env.ASSETS.fetch(request);

    // SPA fallback: if asset not found and path has no file extension, serve index.html
    if (
      assetResponse.status === 404 &&
      !url.pathname.includes(".") &&
      request.method === "GET"
    ) {
      const indexRequest = new Request(new URL("/index.html", request.url), {
        method: "GET",
        headers: request.headers,
      });
      return env.ASSETS.fetch(indexRequest);
    }

    return assetResponse;
  },

  queue: handleFormNotifications,

  async scheduled(controller: ScheduledController, env: Env): Promise<void> {
    if (controller.cron === "*/5 * * * *") await refreshScheduledEvents(env);
  },
};
