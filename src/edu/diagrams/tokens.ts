/**
 * Role colours for the meaningful-visual system (STANDARDS §4 and §9).
 * Every role carries a text label AND an icon, so meaning never depends on colour alone.
 * Icons are 24×24 SVG path strings (stroke only), drawn by <RoleIcon> in core.tsx.
 */
import {C} from '../../theme';

/** Pure red for error/discarded. The theme's rose is too close to the commit pink. */
export const RED = '#EF4444';
/** Commit flash (STANDARDS §4): a change that reached the page. */
export const PINK = '#EC4899';
export const GREY = C.dim;

export type Role =
  | 'server'
  | 'client'
  | 'preserved'
  | 'suspense'
  | 'waiting'
  | 'error'
  | 'discarded'
  | 'inactive'
  | 'committed'
  | 'neutral';

export type RoleToken = {color: string; label: string; icon: string};

const P = {
  server: 'M4 4h16v6H4zM4 14h16v6H4zM8 7h.01M8 17h.01',
  client: 'M3 4h18v12H3zM8 20h8M12 16v4',
  preserved: 'M5 12.5l4.5 4.5L19 7.5',
  suspense: 'M7 3h10M7 21h10M8 3c0 6 8 6 8 9s-8 3-8 9M16 3c0 6-8 6-8 9s8 3 8 9',
  waiting: 'M21 12a9 9 0 1 1-18 0a9 9 0 1 1 18 0M12 7v5l3 2',
  error: 'M21 12a9 9 0 1 1-18 0a9 9 0 1 1 18 0M9 9l6 6M15 9l-6 6',
  discarded: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',
  inactive: 'M5 12h14',
  committed: 'M12 3l2.6 6 6.4.6-4.9 4.3 1.5 6.4L12 17l-5.6 3.3 1.5-6.4L3 9.6l6.4-.6z',
  neutral: '',
};

export const ROLES: Record<Role, RoleToken> = {
  server: {color: C.blue, label: 'server', icon: P.server},
  client: {color: C.green, label: 'client', icon: P.client},
  preserved: {color: C.green, label: 'kept', icon: P.preserved},
  suspense: {color: C.violet, label: 'Suspense', icon: P.suspense},
  waiting: {color: C.amber, label: 'waiting', icon: P.waiting},
  error: {color: RED, label: 'error', icon: P.error},
  discarded: {color: RED, label: 'discarded', icon: P.discarded},
  inactive: {color: GREY, label: 'inactive', icon: P.inactive},
  committed: {color: PINK, label: 'committed', icon: P.committed},
  neutral: {color: C.text, label: '', icon: P.neutral},
};

export const roleColor = (r?: Role) => (r ? ROLES[r].color : C.text);

/** Extra icons used by the diagrams (same 24×24 stroke format). */
export const ICON = {
  check: P.preserved,
  cross: 'M6 6l12 12M18 6L6 18',
  lock: 'M6 11h12v10H6zM8.5 11V7.5a3.5 3.5 0 0 1 7 0V11',
  arrowR: 'M4 12h15M13 6l6 6-6 6',
  doc: 'M6 3h8l4 4v14H6zM14 3v4h4',
  folder: 'M3 6h6l2 2h10v11H3z',
  browser: 'M3 4h18v16H3zM3 9h18M6 6.5h.01M9 6.5h.01',
  phone: 'M7 2h10v20H7zM11 18h2',
  question: 'M9 9a3 3 0 1 1 4 2.8c-.6.3-1 .9-1 1.6V15M12 18.5h.01',
  layers: 'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5',
  bot: 'M5 8h14v11H5zM12 4v4M9 13h.01M15 13h.01M9 16.5h6',
  user: 'M12 12a4 4 0 1 0 0-8a4 4 0 1 0 0 8M4 21c1-4 4.5-6 8-6s7 2 8 6',
  key: 'M14 10a4 4 0 1 0-4 4l-6 6M7 17l2 2M15 10h.01',
  flag: 'M5 21V4h11l-2 4 2 4H5',
  deeper: 'M4 6h16M4 12h10M4 18h6M18 14v6M15 17l3 3 3-3',
};
