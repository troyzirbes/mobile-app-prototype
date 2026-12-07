// Limited Time dates (when a Limited-Timer is in town) are counted from today,
// so the demo's visitors are always arriving soon instead of going stale on fixed dates.

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAY_MS = 24 * 60 * 60 * 1000;

// A date as YYYY-MM-DD in local time, so windows compare as plain strings.
export function dayFromNow(days: number, now: number = Date.now()): string {
  const date = new Date(now + days * DAY_MS);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

// "Dec 12–15", or "Dec 28–Jan 1" across months.
export function rangeLabel(startDate: string, endDate: string): string {
  const [, startMonth = '1', startDay = '1'] = startDate.split('-');
  const [, endMonth = '1', endDay = '1'] = endDate.split('-');
  const from = `${MONTHS[Number(startMonth) - 1] ?? ''} ${Number(startDay)}`;
  return startMonth === endMonth ? `${from}–${Number(endDay)}` : `${from}–${MONTHS[Number(endMonth) - 1] ?? ''} ${Number(endDay)}`;
}

// A visit that starts some days from today and lasts some nights.
export function visit(startsIn: number, nights: number, now: number = Date.now()) {
  const startDate = dayFromNow(startsIn, now);
  const endDate = dayFromNow(startsIn + nights, now);
  return { explorerDates: rangeLabel(startDate, endDate), explorerWindow: { startDate, endDate } };
}

export type DatePreset = { label: string; startDate: string; endDate: string };

// The Limited Time filter: plain windows counted from today.
export function datePresets(now: number = Date.now()): DatePreset[] {
  return [
    { label: 'This week', startDate: dayFromNow(0, now), endDate: dayFromNow(6, now) },
    { label: 'Next week', startDate: dayFromNow(7, now), endDate: dayFromNow(13, now) },
    { label: 'Later', startDate: dayFromNow(14, now), endDate: dayFromNow(60, now) },
  ];
}

// No dates picked means any time: everyone visiting in the next two months.
export function anyTime(now: number = Date.now()): { startDate: string; endDate: string } {
  return { startDate: dayFromNow(0, now), endDate: dayFromNow(60, now) };
}
