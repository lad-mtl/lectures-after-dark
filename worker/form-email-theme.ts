import { escapeHtml } from './contact.ts';

const paper = '#F5F1E6';
const ink = '#35251E';
const curiosity = '#FF751F';
const display = "'DM Serif Display',Georgia,'Times New Roman',serif";
const sans = "'DM Sans',Arial,Helvetica,sans-serif";
const wordmark = 'https://lecturesafterdark.ca/lad-wordmark-ink-transparent.png';

interface FormEmail {
  title: string;
  rows: { label: string; value: string }[];
  notionUrl: string;
  canReply: boolean;
}

export function renderFormEmail({ title, rows, notionUrl, canReply }: FormEmail) {
  const lastWord = title.lastIndexOf(' ') + 1;
  const heading = `${escapeHtml(title.slice(0, lastWord))}<span style="background-image:linear-gradient(transparent 72%,${curiosity} 72%,${curiosity} 90%,transparent 90%)">${escapeHtml(title.slice(lastWord))}</span>`;
  const status = canReply
    ? 'Saved in Notion. Reply to this email to reach the sender.'
    : 'Saved in Notion. No reply address was provided.';
  const fields = rows.map(({ label, value }) => `
    <tr><td style="padding:13px 0;border-top:1px solid rgba(53,37,30,.18)">
      <strong style="font-family:${sans};font-size:14px;font-weight:700;line-height:20px;color:${ink}">${escapeHtml(label)}</strong>
      <p style="margin:3px 0 0;font-family:${sans};font-size:16px;line-height:24px;color:${ink};overflow-wrap:anywhere;word-break:break-word">${escapeHtml(value).replace(/\r\n?|\n/g, '<br>')}</p>
    </td></tr>`).join('');

  return `<!doctype html><html lang="en"><head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <style>@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;700&family=DM+Serif+Display&display=swap');</style>
  </head><body>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${paper}" style="max-width:600px;margin:0 auto;background-color:${paper};color:${ink};table-layout:fixed">
    <tr><td align="center" style="border-top:8px solid ${curiosity};padding:24px 24px 0">
      <img src="${wordmark}" alt="Lectures After Dark" width="180" style="display:block;width:180px;max-width:100%;height:auto;border:0;font-family:${sans};font-size:16px;color:${ink}">
    </td></tr>
    <tr><td style="padding:24px 6% 32px">
      <h1 style="margin:0;font-family:${display};font-size:32px;font-weight:400;line-height:38px;color:${ink}">${heading}</h1>
      <p style="margin:8px 0 22px;font-family:${sans};font-size:16px;line-height:24px;color:${ink}">${status}</p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="table-layout:fixed">${fields}</table>
      <table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:14px"><tr>
        <td bgcolor="${curiosity}" style="border-radius:5px;background-color:${curiosity}">
          <a href="${escapeHtml(notionUrl)}" style="display:inline-block;padding:13px 22px;font-family:${sans};font-size:16px;font-weight:700;line-height:22px;color:${ink};text-decoration:none">Open in Notion</a>
        </td>
      </tr></table>
    </td></tr>
  </table></body></html>`;
}
