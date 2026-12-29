import './phishing-address.css';
import { esc } from '@/lib/draw';

const BANK = 'kitebank.example';
interface Message {
  tab: string;
  name: string;
  from: string;
  /** Domain that SPF passed for, and domain that signed with DKIM */
  spf: string;
  dkim: string;
  link: string;
  say: string;
}
const messages: Message[] = [
  {
    tab: 'Genuine',
    name: 'Kite Bank',
    from: 'news@kitebank.example',
    spf: 'mail.kitebank.example',
    dkim: 'kitebank.example',
    link: 'https://www.kitebank.example/login',
    say: 'Everything belongs to the bank. The names in front of its domain were chosen by the bank itself.',
  },
  {
    tab: 'Forged sender',
    name: 'Kite Bank',
    from: 'news@kitebank.example',
    spf: 'mailer.example',
    dkim: '',
    link: 'https://account-check.example/kitebank.example/login',
    say: "SPF passed, but for the sender's own domain and not for the one in the From line. If the bank has asked for refusal, this mail never arrives.",
  },
  {
    tab: 'Similar name',
    name: 'Kite Bank',
    from: 'news@kite-bank.example',
    spf: 'kite-bank.example',
    dkim: 'kite-bank.example',
    link: 'https://www.kite-bank.example/login',
    say: 'Every check passes, because the attacker owns the name with the hyphen and set it up correctly. No check asks whether you meant another bank.',
  },
  {
    tab: 'Name in the wrong place',
    name: 'Kite Bank',
    from: 'kitebank.example@account-check.example',
    spf: 'account-check.example',
    dkim: 'account-check.example',
    link: 'https://kitebank.example.account-check.example/login',
    say: "The bank's name appears in full twice, but only to the left of the real domain. Many phones show the display name and nothing else.",
  },
];
/** The toy version: the last two parts. Real software needs a list of endings such as co.uk. */
export const registered = (domain: string) => domain.split('.').slice(-2).join('.');

const paint = (before: string, domain: string, after = '') => {
  const own = registered(domain);
  return `${esc(before + domain.slice(0, -own.length))}<mark class="${own === BANK ? 'pa-own' : 'pa-other'}">${esc(own)}</mark>${esc(after)}`;
};

export function mount(el: HTMLElement) {
  let at = 0;
  el.innerHTML = `<div class="choices" role="group" aria-label="Message">${messages
    .map((m, i) => `<button type="button" data-i="${i}">${m.tab}</button>`)
    .join('')}</div><div class="pa" aria-live="polite"></div>`;
  const draw = () => {
    const m = messages[at];
    const [box, host] = m.from.split('@');
    const url = new URL(m.link);
    const own = registered(host);
    const spf = registered(m.spf) === own;
    const dkim = !!m.dkim && registered(m.dkim) === own;
    const row = (name: string, ok: boolean, words: string) =>
      `<li class="${ok ? 'pa-pass' : 'pa-fail'}"><b>${name}</b><span>${words}</span></li>`;
    el.querySelector('.pa')!.innerHTML =
      `<dl class="pa-parts"><div><dt>Display name, free text</dt><dd>${esc(m.name)}</dd></div>
      <div><dt>From</dt><dd class="pa-code">${paint(`${box}@`, host)}</dd></div>
      <div><dt>Link</dt><dd class="pa-code">${paint(`${url.protocol}//`, url.host, url.pathname)}</dd></div></dl>
      <ul class="pa-checks">${row('SPF', spf, `Pass for ${esc(m.spf)}. ${spf ? 'Matches' : 'Does not match'} the From line.`)}
      ${row('DKIM', dkim, m.dkim ? `Signed by ${esc(m.dkim)}. ${dkim ? 'Matches' : 'Does not match'} the From line.` : 'No signature.')}
      ${row('DMARC', spf || dkim, spf || dkim ? `Pass for ${esc(own)}.` : `Fail for ${esc(own)}.`)}</ul>
      <p class="pa-say">${m.say}</p>`;
    for (const b of el.querySelectorAll<HTMLElement>('button'))
      b.setAttribute('aria-pressed', String(Number(b.dataset.i) === at));
  };
  el.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-i]');
    if (!b) return;
    at = Number(b.dataset.i);
    draw();
  });
  draw();
}
