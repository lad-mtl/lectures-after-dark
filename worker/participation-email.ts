import { participationForms } from '../src/data/participation.ts';
import { contactSender, isValidEmail, type ContactEnv } from './contact.ts';
import { renderFormEmail } from './form-email-theme.ts';
import type { ParticipationKind } from './participation-fields.ts';
import { getEmailSettings } from './settings.ts';

const inbox = 'core@lecturesafterdark.ca';
const titles: Record<ParticipationKind, string> = {
  speaker: 'New speaker proposal',
  venue: 'New venue inquiry',
  topic: 'New topic suggestion',
  feedback: 'New event feedback',
  volunteer: 'New volunteer inquiry',
};

interface ParticipationNotification {
  kind: 'participation-notification';
  pageId: string;
  form: ParticipationKind;
  answers: Record<string, string>;
}

export interface FormMailEnv extends Pick<ContactEnv, 'EMAIL' | 'CONTACT_FROM_EMAIL' | 'NEWSLETTER_DB'> {
  FORM_NOTIFICATIONS?: Queue<ParticipationNotification>;
}

export async function notifyParticipation(env: FormMailEnv, pageId: string, data: Record<string, string>, eventName?: string) {
  const form = data.kind as ParticipationKind;
  const answers: Record<string, string> = {};
  for (const { name } of participationForms[form].fields) {
    const value = name === 'eventId' ? eventName : data[name];
    if (value) answers[name] = value;
  }
  const job: ParticipationNotification = { kind: 'participation-notification', pageId, form, answers };
  if (env.FORM_NOTIFICATIONS) {
    try {
      await env.FORM_NOTIFICATIONS.send(job);
      return;
    } catch {
      console.warn('Participation queue unavailable; attempting direct delivery', { pageId });
    }
  }
  await sendParticipationEmail(env, job);
}

function isNotification(body: unknown): body is ParticipationNotification {
  if (!body || typeof body !== 'object') return false;
  const job = body as Partial<ParticipationNotification>;
  return job.kind === 'participation-notification'
    && typeof job.form === 'string' && Object.hasOwn(titles, job.form)
    && typeof job.pageId === 'string' && /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(job.pageId)
    && !!job.answers && typeof job.answers === 'object' && !Array.isArray(job.answers)
    && Object.values(job.answers).every(value => typeof value === 'string');
}

export async function handleFormNotifications(batch: MessageBatch<unknown>, env: FormMailEnv) {
  for (const message of batch.messages) {
    const job = message.body;
    if (!isNotification(job)) {
      console.warn('Ignoring invalid form notification', { messageId: message.id });
      message.ack();
      continue;
    }
    try {
      await sendParticipationEmail(env, job);
      message.ack();
    } catch {
      console.error('Participation notification failed', {
        messageId: message.id, pageId: job.pageId, attempt: message.attempts,
      });
      message.retry({ delaySeconds: Math.min(300, 10 * 2 ** (message.attempts - 1)) });
    }
  }
}

async function sendParticipationEmail(env: FormMailEnv, job: ParticipationNotification) {
  const { pageId, form, answers } = job;
  const title = titles[form];
  const detail = answers.venueName || answers.topic || answers.eventId || answers.name || '';
  const subject = `[LAD] ${title}: ${detail.replace(/[\p{Cc}\p{Zl}\p{Zp}]+/gu, ' ').trim().slice(0, 120)}`;
  const link = `https://www.notion.so/${encodeURIComponent(pageId.replaceAll('-', ''))}`;
  const rows = participationForms[form].fields.flatMap(({ name, label }) => {
    if (!answers[name]) return [];
    const value = name === 'rating' ? `${answers[name]}/5` : answers[name];
    return [{ label, value }];
  });
  const text = [title, `Open in Notion: ${link}`, ...rows.map(({ label, value }) => `${label}: ${value}`)].join('\n\n');
  const reply = answers.email;
  const canReply = Boolean(reply && isValidEmail(reply) && !/[\p{Cc}<>,;:"\\]/u.test(reply));
  const html = renderFormEmail({ title, rows, notionUrl: link, canReply });
  const { CONTACT_FROM_EMAIL } = await getEmailSettings(env);
  if (!env.EMAIL) throw new Error('Missing email binding');
  await env.EMAIL.send({
    from: contactSender(CONTACT_FROM_EMAIL), to: inbox, subject, html, text,
    ...(canReply ? { replyTo: reply } : {}),
  });
}
