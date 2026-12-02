// Receives images from the bookmarklet on the page that opened this window.
// Some sites (anything behind Cloudflare's bot checks, for one) refuse Cork's
// server but serve their images to the user's browser, so the bookmarklet
// fetches the picked images there and hands them over as soon as this window
// says hello. They're kept here, so the shop's tab can close before saving.
// Bookmarklets dragged out before this existed don't answer, and nothing changes.

const opener = (window.opener as Window | null) ?? null;
const received = new Map<string, File | null>();
const waiting = new Map<string, ((f: File | null) => void)[]>();
let sending: string[] = [];
let ready: Promise<boolean> | null = null;

function onMessage(e: MessageEvent) {
  const d = e.data;
  if (e.source !== opener || !d || typeof d !== 'object' || d.cork !== 'image' || typeof d.url !== 'string') return;
  const file = d.blob instanceof Blob ? new File([d.blob], 'image', { type: d.blob.type }) : null;
  received.set(d.url, file);
  waiting.get(d.url)?.forEach((resolve) => resolve(file));
  waiting.delete(d.url);
}

/** Says hello to the bookmarklet, once; resolves to whether it answered. Call it early. */
export function openerReady(): Promise<boolean> {
  ready ??= new Promise((resolve) => {
    if (!opener) return resolve(false);
    addEventListener('message', onMessage);
    const finish = (ok: boolean) => {
      removeEventListener('message', onReady);
      clearTimeout(timer);
      resolve(ok);
    };
    const onReady = (e: MessageEvent) => {
      if (e.source !== opener || e.data?.cork !== 'ready') return;
      if (Array.isArray(e.data.urls)) sending = e.data.urls;
      finish(true);
    };
    addEventListener('message', onReady);
    const timer = setTimeout(() => finish(false), 3000);
    // the hello carries nothing, so any origin will do
    try {
      opener.postMessage({ cork: 'hello' }, '*');
    } catch {
      finish(false);
    }
  });
  return ready;
}

/** The image at url as the user's browser fetched it, or null if the bookmarklet couldn't. */
export async function imageFromOpener(url: string): Promise<File | null> {
  if (received.has(url)) return received.get(url)!;
  if (!(await openerReady()) || !sending.includes(url)) return null;
  if (received.has(url)) return received.get(url)!;
  // still downloading on the shop's page
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(null), 30000);
    const list = waiting.get(url) ?? [];
    list.push((f) => {
      clearTimeout(timer);
      resolve(f);
    });
    waiting.set(url, list);
  });
}
