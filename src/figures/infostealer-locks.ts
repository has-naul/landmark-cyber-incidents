import './infostealer-locks.css';

export interface Locks {
  mfa: boolean;
  changed: boolean;
  network: boolean;
  bound: boolean;
}
const names: [keyof Locks, string][] = [
  ['mfa', 'A second check at login'],
  ['changed', 'The password was changed after the theft'],
  ['network', 'Only known networks may connect'],
  ['bound', 'The session is tied to the device'],
];
/** What stops each stolen item when it is used on another computer, in another network */
export const stops = (l: Locks) => ({
  password: [
    l.mfa && 'the thief has no second factor',
    l.changed && 'the password is out of date',
    l.network && 'the network is not on the list',
  ].filter((x): x is string => !!x),
  cookie: [
    l.network && 'the network is not on the list',
    l.bound && 'the key stayed in the first device',
  ].filter((x): x is string => !!x),
});

export function mount(el: HTMLElement) {
  const l: Locks = { mfa: false, changed: false, network: false, bound: false };
  el.innerHTML = `<div class="infostealer-locks"><fieldset><legend>Defences that are on</legend>${names.map(([k, label]) => `<label><input type="checkbox" data-k="${k}"> ${label}</label>`).join('')}</fieldset><div class="infostealer-locks-out" aria-live="polite"></div></div>`;
  const draw = () => {
    const s = stops(l);
    const card = (title: string, why: string[]) =>
      `<div class="${why.length ? 'infostealer-locks-shut' : 'infostealer-locks-open'}"><p>${title}</p><b>${why.length ? 'Refused' : 'Let in'}</b><p>${why.length ? `Because ${why.join(', and ')}.` : 'Nothing tells the thief from the owner.'}</p></div>`;
    el.querySelector('.infostealer-locks-out')!.innerHTML =
      card('Thief uses the stolen password', s.password) +
      card('Thief uses the stolen session cookie', s.cookie);
  };
  el.addEventListener('change', (e) => {
    const box = e.target as HTMLInputElement;
    l[box.dataset.k as keyof Locks] = box.checked;
    draw();
  });
  draw();
}
