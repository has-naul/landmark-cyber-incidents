export interface Film {
  /** Length in seconds, at most 60 */
  len: number;
  /** Second that is shown before the film starts */
  poster: number;
  alt: string;
  /** [start second, sentence]. The first one starts at 0. */
  cues: [number, string][];
  /** Everything visible at second t, as SVG for a 640 by 360 picture. It must be a pure function. */
  draw(t: number): string;
}

const clock = (x: number) => `0:${String(Math.floor(x)).padStart(2, '0')}`;

export function mountFilm(root: HTMLElement, f: Film) {
  const $ = <T extends Element>(s: string) => root.querySelector<T>(s)!;
  const svg = $<SVGElement>('svg');
  const bar = $<HTMLInputElement>('input');
  const btn = $<HTMLButtonElement>('.play');
  let t = 0;
  let on = false;
  let last = 0;
  let cue = '';
  const label = () =>
    on ? 'Pause' : t >= f.len ? 'Play again' : t ? 'Continue' : `Play, ${f.len} seconds`;
  const show = () => {
    svg.innerHTML = f.draw(t);
    const c = f.cues.findLast((x) => t >= x[0])![1];
    if (c !== cue) $('.cue').textContent = cue = c;
    bar.value = String(t);
    bar.setAttribute('aria-valuetext', `${Math.floor(t)} of ${f.len} seconds`);
    $('.clock').textContent = `${clock(t)} of ${clock(f.len)}`;
    btn.textContent = label();
  };
  const tick = (now: number) => {
    if (!on) return;
    t = Math.min(f.len, t + Math.max(0, Math.min(0.1, (now - last) / 1000)));
    last = now;
    if (t >= f.len) on = false;
    show();
    if (on) requestAnimationFrame(tick);
  };
  btn.onclick = () => {
    if (t >= f.len) t = 0;
    on = !on;
    last = performance.now();
    show();
    if (on) requestAnimationFrame(tick);
  };
  bar.oninput = () => {
    on = false;
    t = Number(bar.value);
    show();
  };
  $('.clock').textContent = `0:00 of ${clock(f.len)}`;
  $<HTMLElement>('.ctl').hidden = false;
  root.setAttribute('data-ready', '');
}
