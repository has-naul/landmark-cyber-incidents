import './lotl-baseline.css';

type Person = 'asha' | 'ben' | 'backup';
interface Event {
  hour: number;
  time: string;
  who: Person;
  tool: string;
  where: string;
  /** set by the person who made up the log, unknown to the rule */
  intruder?: boolean;
}
/** Made up. Someone else is using asha's account from 10:40 to 10:51. */
export const log: Event[] = [
  { hour: 2, time: '02:00', who: 'backup', tool: 'vssadmin', where: 'dc-1' },
  { hour: 2, time: '02:20', who: 'backup', tool: 'vssadmin', where: 'file-1' },
  { hour: 8, time: '08:50', who: 'asha', tool: 'powershell', where: 'file-1' },
  { hour: 9, time: '09:30', who: 'ben', tool: 'powershell', where: 'pc-14' },
  { hour: 10, time: '10:05', who: 'ben', tool: 'netsh', where: 'pc-14' },
  { hour: 10, time: '10:40', who: 'asha', tool: 'wmic', where: 'dc-1', intruder: true },
  { hour: 10, time: '10:44', who: 'asha', tool: 'vssadmin', where: 'dc-1', intruder: true },
  { hour: 10, time: '10:51', who: 'asha', tool: 'ntdsutil', where: 'dc-1', intruder: true },
  { hour: 11, time: '11:30', who: 'asha', tool: 'netsh', where: 'pc-22' },
  { hour: 14, time: '14:10', who: 'ben', tool: 'powershell', where: 'pc-31' },
  { hour: 20, time: '20:15', who: 'asha', tool: 'powershell', where: 'file-1' },
  { hour: 21, time: '21:05', who: 'ben', tool: 'powershell', where: 'pc-14' },
];
const usual: Record<Person, { tools: string[]; from: number; to: number }> = {
  asha: { tools: ['powershell', 'wmic', 'netsh'], from: 8, to: 18 },
  ben: { tools: ['powershell'], from: 8, to: 18 },
  backup: { tools: ['vssadmin'], from: 0, to: 5 },
};
export const tests = {
  tool: (e: Event) => !usual[e.who].tools.includes(e.tool),
  machine: (e: Event) => e.where.startsWith('dc-'),
  hours: (e: Event) => e.hour < usual[e.who].from || e.hour >= usual[e.who].to,
};
export type Test = keyof typeof tests;
export const alerts = (on: Test[]) => log.filter((e) => on.every((k) => tests[k](e)));

const labels: Record<Test, string> = {
  tool: 'The tool is new for this account',
  machine: 'The machine holds all logins (dc-1)',
  hours: 'It is outside the usual hours',
};

export function mount(el: HTMLElement) {
  const on = new Set<Test>();
  el.innerHTML = `<div class="lotl-baseline"><fieldset><legend>Warn only if all of these are true</legend>${(Object.keys(labels) as Test[]).map((k) => `<label><input type="checkbox" data-k="${k}"> ${labels[k]}</label>`).join('')}<p class="sum" aria-live="polite"></p></fieldset><div class="lotl-baseline-log"></div></div>`;
  const draw = () => {
    const hit = new Set(alerts([...on]));
    const real = [...hit].filter((e) => e.intruder).length;
    el.querySelector('.sum')!.innerHTML =
      `<b>${hit.size} warning${hit.size === 1 ? '' : 's'}</b> to look at. ${real} of the 3 intruder's steps found, ${hit.size - real} false.`;
    el.querySelector('.lotl-baseline-log')!.innerHTML =
      `<table><thead><tr><th scope="col">Time</th><th scope="col">Account</th><th scope="col">Tool</th><th scope="col">Machine</th><th scope="col">Warning</th></tr></thead><tbody>${log
        .map(
          (e) =>
            `<tr class="${hit.has(e) ? (e.intruder ? 'real' : 'false') : ''}"><td>${e.time}</td><td>${e.who}</td><td>${e.tool}</td><td>${e.where}</td><td>${hit.has(e) ? (e.intruder ? 'Intruder' : 'False') : e.intruder ? 'Missed' : ''}</td></tr>`,
        )
        .join('')}</tbody></table>`;
  };
  el.addEventListener('change', (e) => {
    const box = e.target as HTMLInputElement;
    const k = box.dataset.k as Test;
    if (box.checked) on.add(k);
    else on.delete(k);
    draw();
  });
  draw();
}
