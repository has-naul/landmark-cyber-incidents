import { num } from '@/lib/draw';

const names = ['Look around', 'Get in', 'Stay and hide', 'Move around', 'Reach the goal'];

export function mount(el: HTMLElement) {
  const stopped = names.map(() => 20);
  el.innerHTML = `<div class="odds">${names
    .map(
      (m, i) =>
        `<label for="odds-${i}">${m}</label><input id="odds-${i}" data-i="${i}" type="range" min="0" max="100" step="5" value="20"><output for="odds-${i}"></output><div class="bar-row"><span></span><b></b></div>`,
    )
    .join('')}</div><p class="sum" aria-live="polite"></p>`;
  const outs = el.querySelectorAll('output');
  const bars = el.querySelectorAll<HTMLElement>('.bar-row');
  const draw = () => {
    let left = 1000;
    stopped.forEach((x, i) => {
      left *= 1 - x / 100;
      outs[i].textContent = `stops ${x} of 100`;
      bars[i].querySelector('span')!.style.width = `${left / 10}%`;
      bars[i].querySelector('b')!.textContent = `${num(Math.round(left))} left`;
    });
    el.querySelector('.sum')!.innerHTML =
      `1,000 × ${stopped.map((x) => +(1 - x / 100).toFixed(2)).join(' × ')} = <b>${num(Math.round(left))} reach the goal</b>`;
  };
  el.addEventListener('input', (e) => {
    const input = e.target as HTMLInputElement;
    stopped[Number(input.dataset.i)] = Number(input.value);
    draw();
  });
  draw();
}
