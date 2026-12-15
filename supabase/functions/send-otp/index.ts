// Supabase "Send SMS" auth hook: delivers Neelu's login code on WhatsApp.
// Tries each configured provider in order and stops at the first that works:
//   1. Meta WhatsApp Cloud API (official, cheapest)
//   2. Twilio WhatsApp
//   3. Twilio SMS (plain text message as last resort)
// Any provider whose secrets are missing is skipped. If all fail, Supabase reports
// an error and the studio page offers "send the code to my email" instead.
import { Webhook } from "npm:standardwebhooks@1.0.0";

const env = (k: string) => Deno.env.get(k) ?? "";
const digits = (p: string) => p.replace(/[^\d]/g, "");

type Sender = { name: string; enabled: boolean; send: (to: string, otp: string) => Promise<void> };

const ok = async (res: Response, who: string) => {
  if (!res.ok) throw new Error(`${who} ${res.status}: ${(await res.text()).slice(0, 300)}`);
};

const twilio = (form: Record<string, string>) =>
  fetch(`https://api.twilio.com/2010-04-01/Accounts/${env("TWILIO_ACCOUNT_SID")}/Messages.json`, {
    method: "POST",
    headers: {
      Authorization: "Basic " + btoa(`${env("TWILIO_ACCOUNT_SID")}:${env("TWILIO_AUTH_TOKEN")}`),
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams(form),
  });

const text = (otp: string) => `${otp} is your login code for Neelu Kanwaria's studio. Do not share it with anyone.`;

const senders: Sender[] = [
  {
    name: "meta-whatsapp",
    enabled: Boolean(env("META_WA_TOKEN") && env("META_WA_PHONE_ID")),
    send: async (to, otp) => {
      // Requires an approved WhatsApp "Authentication" template (copy-code button).
      const res = await fetch(`https://graph.facebook.com/v21.0/${env("META_WA_PHONE_ID")}/messages`, {
        method: "POST",
        headers: { Authorization: `Bearer ${env("META_WA_TOKEN")}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: digits(to),
          type: "template",
          template: {
            name: env("META_WA_TEMPLATE") || "login_code",
            language: { code: env("META_WA_LANG") || "en" },
            components: [
              { type: "body", parameters: [{ type: "text", text: otp }] },
              { type: "button", sub_type: "url", index: "0", parameters: [{ type: "text", text: otp }] },
            ],
          },
        }),
      });
      await ok(res, "meta");
    },
  },
  {
    name: "twilio-whatsapp",
    enabled: Boolean(env("TWILIO_ACCOUNT_SID") && env("TWILIO_AUTH_TOKEN") && env("TWILIO_WA_FROM")),
    send: async (to, otp) => {
      const form: Record<string, string> = { From: `whatsapp:${env("TWILIO_WA_FROM")}`, To: `whatsapp:+${digits(to)}` };
      if (env("TWILIO_WA_CONTENT_SID")) {
        form.ContentSid = env("TWILIO_WA_CONTENT_SID");
        form.ContentVariables = JSON.stringify({ "1": otp });
      } else {
        form.Body = text(otp);
      }
      await ok(await twilio(form), "twilio-wa");
    },
  },
  {
    name: "twilio-sms",
    enabled: Boolean(env("TWILIO_ACCOUNT_SID") && env("TWILIO_AUTH_TOKEN") && env("TWILIO_SMS_FROM")),
    send: async (to, otp) => {
      await ok(await twilio({ From: env("TWILIO_SMS_FROM"), To: `+${digits(to)}`, Body: text(otp) }), "twilio-sms");
    },
  },
];

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method !== "POST") return json(405, { error: "method not allowed" });

  // 1) Only Supabase Auth may call this (signed with the hook secret).
  const payload = await req.text();
  let data: { user?: { phone?: string }; sms?: { otp?: string } };
  try {
    const secret = env("SEND_SMS_HOOK_SECRET").replace("v1,whsec_", "");
    data = new Webhook(secret).verify(payload, Object.fromEntries(req.headers)) as typeof data;
  } catch {
    return json(401, { error: { http_code: 401, message: "invalid signature" } });
  }

  const phone = data.user?.phone ?? "";
  const otp = data.sms?.otp ?? "";

  // 2) Only ever send codes to the artist's own number.
  if (!otp || !phone || digits(phone) !== digits(env("ADMIN_PHONE"))) {
    return json(403, { error: { http_code: 403, message: "not allowed" } });
  }

  // 3) Try providers in order.
  const errors: string[] = [];
  for (const s of senders.filter((x) => x.enabled)) {
    try {
      await s.send(phone, otp);
      console.log(`otp sent via ${s.name}`);
      return json(200, {});
    } catch (e) {
      errors.push(`${s.name}: ${(e as Error).message}`);
    }
  }
  console.error("all providers failed", errors);
  return json(502, { error: { http_code: 502, message: "Could not send WhatsApp code" } });
});
