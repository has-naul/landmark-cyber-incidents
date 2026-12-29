import './rootkit-views.css';

const FILES = ['letter.doc', 'music.cda', '$sys$player.exe', 'photo.jpg'];
const HIDDEN = '$sys$player.exe';
const PLACES = [
  'No rootkit',
  'In one program',
  'In the kernel, file lists only',
  'In the kernel, raw reads as well',
];
const ASKERS: [string, string][] = [
  ['File manager', 'Asks Windows for a list of files.'],
  ['Scanner on the same system', 'Reads the bytes of the disk and works out the list itself.'],
  ['Clean system from a USB stick', 'The suspect system is off. Its disk is only read.'],
];
/** Does this place lie to this asker? */
export const lies = (place: number, asker: number) =>
  asker === 0 ? place > 0 : asker === 1 ? place === 3 : false;

const verdict = [
  'All three lists agree. The strange file is there, but nothing is hidden.',
  'The file manager is lied to. The scanner compares both lists and finds one file too few.',
  'All programs that ask for a file list are lied to. The scanner reads lower down and finds the difference. Sony BMG and its supplier used this kind.',
  'Now both lists made on the machine agree, and both are wrong. Only the view from outside shows the file.',
];

export function mount(el: HTMLElement) {
  let place = 2;
  el.innerHTML = `<div class="rootkit-views"><div class="choices" role="group" aria-label="Where the rootkit sits">${PLACES.map(
    (p, i) => `<button type="button" data-i="${i}">${p}</button>`,
  ).join(
    '',
  )}</div><div class="views">${ASKERS.map(([h, p]) => `<div><h3>${h}</h3><p>${p}</p><ul></ul></div>`).join('')}</div><p class="say" aria-live="polite"></p></div>`;
  const lists = el.querySelectorAll('ul');
  const draw = () => {
    lists.forEach((ul, a) => {
      ul.innerHTML = FILES.map((f) =>
        f !== HIDDEN || place === 0
          ? `<li>${f}</li>`
          : lies(place, a)
            ? '<li class="gone">one file left out</li>'
            : `<li class="bad">${f}</li>`,
      ).join('');
    });
    el.querySelector('.say')!.textContent = verdict[place];
    el.querySelectorAll('button').forEach((b, i) =>
      b.setAttribute('aria-pressed', String(i === place)),
    );
  };
  el.querySelector('.choices')!.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('button');
    if (!b) return;
    place = Number(b.dataset.i);
    draw();
  });
  draw();
}
