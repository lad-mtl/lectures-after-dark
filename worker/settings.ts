import type { ContactEnv } from "./contact";

const defaults = {
  CONTACT_FROM_EMAIL: "Lectures After Dark <contact-form@mail.lecturesafterdark.ca>",
  CONTACT_CORE_EMAIL: "core@lecturesafterdark.ca",
  CONTACT_MARKETING_EMAIL: "marketing@lecturesafterdark.ca",
  CONTACT_SUBJECT_PREFIX: "Lectures After Dark Contact",
};

export async function getEmailSettings(env: ContactEnv) {
  const settings = {
    ...defaults,
    CONTACT_FROM_EMAIL: env.CONTACT_FROM_EMAIL || defaults.CONTACT_FROM_EMAIL,
    CONTACT_CORE_EMAIL: env.CONTACT_CORE_EMAIL || defaults.CONTACT_CORE_EMAIL,
    CONTACT_MARKETING_EMAIL: env.CONTACT_MARKETING_EMAIL || defaults.CONTACT_MARKETING_EMAIL,
  };
  if (!env.NEWSLETTER_DB) return settings;

  try {
    const rows = await env.NEWSLETTER_DB
      .prepare("SELECT key, value FROM app_settings WHERE key GLOB 'CONTACT_*'")
      .all<{ key: string; value: string }>();
    for (const { key, value } of rows.results) {
      if (!Object.hasOwn(defaults, key)) continue;
      try {
        const parsed: unknown = JSON.parse(value);
        if (typeof parsed === "string" && parsed.trim()) settings[key as keyof typeof defaults] = parsed;
      } catch {
        console.warn("Invalid stored contact setting", key);
      }
    }
  } catch (error) {
    console.error("Unable to load contact settings", error);
  }
  return settings;
}
