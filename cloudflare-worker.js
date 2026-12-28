import { DurableObject, WorkerEntrypoint } from "cloudflare:workers";

const PORT = 3000;
const IDLE_TIMEOUT_MS = 5 * 60 * 1000;

// These names match the environment variables read by server/env.js.
const APP_ENV_KEYS = [
  "JWT_SECRET",
  "SITE_NAME",
  "DEFAULT_DOMAIN",
  "LINK_LENGTH",
  "LINK_CUSTOM_ALPHABET",
  "TRUST_PROXY",
  "DATABASE_PROVIDER",
  "DATABASE_URL",
  "REDIS_ENABLED",
  "REDIS_HOST",
  "REDIS_PORT",
  "REDIS_PASSWORD",
  "REDIS_DB",
  "DISALLOW_ANONYMOUS_LINKS",
  "DISALLOW_REGISTRATION",
  "DISALLOW_LOGIN_FORM",
  "CUSTOM_DOMAIN_USE_HTTPS",
  "SERVER_IP_ADDRESS",
  "SERVER_CNAME_ADDRESS",
  "MAIL_ENABLED",
  "MAIL_HOST",
  "MAIL_PORT",
  "MAIL_SECURE",
  "MAIL_USER",
  "MAIL_FROM",
  "MAIL_PASSWORD",
  "OIDC_ENABLED",
  "OIDC_ISSUER",
  "OIDC_PROMPT",
  "OIDC_CLIENT_ID",
  "OIDC_CLIENT_SECRET",
  "OIDC_SCOPE",
  "OIDC_EMAIL_CLAIM",
  "OIDC_BUTTON_TEXT",
  "ENABLE_RATE_LIMIT",
  "REPORT_EMAIL",
  "CONTACT_EMAIL",
];

export class KuttContainer extends DurableObject {
  async fetch(request) {
    const container = this.ctx.container;

    if (!container.running) {
      const appEnv = Object.fromEntries(
        APP_ENV_KEYS
          .filter((key) => this.env[key] !== undefined)
          .map((key) => [key, String(this.env[key])]),
      );

      if (this.env.DATABASE_PROVIDER === "cloudflare-d1") {
        await container.interceptOutboundHttp(
          "kutt.d1",
          this.ctx.exports.KuttD1Gateway({ props: {} }),
        );
      }

      container.start({
        image: container.images.base,
        instance: "basic",
        enableInternet: true,
        env: {
          ...appEnv,
          NODE_ENV: "production",
          PORT: String(PORT),
        },
      });
    }

    await container.setInactivityTimeout(IDLE_TIMEOUT_MS);

    const port = container.getTcpPort(PORT);
    let ready = false;
    for (let attempt = 0; attempt < 100; attempt += 1) {
      try {
        const response = await port.fetch("http://container/", {
          signal: AbortSignal.timeout(1000),
        });
        await response.body?.cancel();
        ready = true;
        break;
      } catch {
        await scheduler.wait(250);
      }
    }

    if (!ready) {
      return new Response("Kutt container did not become ready", { status: 503 });
    }

    const url = new URL(request.url);
    url.protocol = "http:";
    url.host = "container";
    const forwarded = new Request(url, request);
    forwarded.headers.delete("host");
    return port.fetch(forwarded);
  }
}

export class KuttD1Gateway extends WorkerEntrypoint {
  async fetch(request) {
    if (request.method !== "POST") {
      return new Response("Method not allowed", { status: 405 });
    }

    let payload;
    try {
      payload = await request.json();
    } catch {
      return new Response("Invalid JSON body", { status: 400 });
    }

    if (
      typeof payload.sql !== "string" ||
      !Array.isArray(payload.params) ||
      !["all", "run"].includes(payload.method)
    ) {
      return new Response("Invalid D1 query payload", { status: 400 });
    }

    try {
      let statement = this.env.KUTT_D1.prepare(payload.sql);
      if (payload.params.length) statement = statement.bind(...payload.params);
      const result = await statement[payload.method]();
      return Response.json(result);
    } catch (error) {
      return Response.json({ error: error.message }, { status: 500 });
    }
  }
}

export default {
  fetch(request, env) {
    return env.KUTT_CONTAINER.getByName("kutt").fetch(request);
  },
};
