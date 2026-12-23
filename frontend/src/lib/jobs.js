// Shared vocabulary and formatting for job applications.

export const STATUSES = ['Applied', 'Assessment', 'Interviewing', 'Offer', 'Ghosted', 'Rejected'];
export const SOURCES = ['LinkedIn', 'Wellfound', 'Company Website', 'Referral', 'Cold Email', 'Other'];

export const STATUS_STYLE = {
  Applied:      { bg: 'rgba(110, 110, 115, 0.10)', text: '#3C3C43', dot: '#6E6E73' },
  Assessment:   { bg: 'rgba(180, 83, 9, 0.10)',    text: '#9A4508', dot: '#B45309' },
  Interviewing: { bg: 'rgba(0, 102, 204, 0.10)',   text: '#0059B3', dot: '#0066CC' },
  Offer:        { bg: 'rgba(30, 126, 52, 0.10)',   text: '#1A6E2D', dot: '#1E7E34' },
  Ghosted:      { bg: 'rgba(134, 134, 139, 0.14)', text: '#5F5F64', dot: '#A1A1A6' },
  Rejected:     { bg: 'rgba(200, 30, 30, 0.09)',   text: '#B91C1C', dot: '#C81E1E' },
};

const AVATAR_PALETTE = [
  { bg: 'rgba(0, 102, 204, 0.10)', text: '#0066CC' },
  { bg: 'rgba(30, 126, 52, 0.10)', text: '#1E7E34' },
  { bg: 'rgba(180, 83, 9, 0.10)',  text: '#B45309' },
  { bg: 'rgba(29, 29, 31, 0.08)',  text: '#1D1D1F' },
  { bg: 'rgba(15, 118, 110, 0.10)', text: '#0F766E' },
  { bg: 'rgba(109, 40, 217, 0.10)', text: '#6D28D9' },
];

export function getAvatarStyle(name = '') {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_PALETTE[Math.abs(hash) % AVATAR_PALETTE.length];
}

export function daysAgo(dateStr) {
  if (!dateStr) return 0;
  const ms = Date.now() - new Date(dateStr).getTime();
  return Math.max(0, Math.floor(ms / 86_400_000));
}

/** "Dec 3", or "Dec 3, 2025" when it isn't this year. */
export function formatDate(dateStr) {
  const d = new Date(dateStr);
  if (!dateStr || isNaN(d.getTime())) return 'No date';
  const options = { month: 'short', day: 'numeric' };
  if (d.getFullYear() !== new Date().getFullYear()) options.year = 'numeric';
  return d.toLocaleDateString('en-US', options);
}

/** Date → "YYYY-MM-DD" in the user's timezone, for <input type="date">. */
export function toDateInput(date = new Date()) {
  const d = new Date(date);
  if (isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** "YYYY-MM-DD" → ISO string at local noon, so the day never shifts across timezones. */
export function fromDateInput(value) {
  return new Date(`${value}T12:00:00`).toISOString();
}
