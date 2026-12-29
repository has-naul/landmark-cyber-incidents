const MONTHS =
  'January February March April May June July August September October November December'.split(
    ' ',
  );

/** "2017-03-14" as "14 March 2017", "2017-10" as "October 2017". Anything else stays as it is. */
export function readable(date: string) {
  const m = date.match(/^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$/);
  if (!m) return date;
  const [, y, month, day] = m;
  return [day && Number(day), month && MONTHS[Number(month) - 1], y].filter(Boolean).join(' ');
}

/** A date as a point on a scale of years. A missing month or day counts as the middle. */
export function yearPoint(date: string) {
  const [y, month, day] = date.split('-').map(Number);
  if (!month) return y + 0.5;
  return y + (month - 1 + (day ? (day - 1) / 31 : 0.5)) / 12;
}
