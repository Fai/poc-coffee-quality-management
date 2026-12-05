import {
  Home,
  Map,
  Package,
  Award,
  Warehouse,
  ScanLine,
  Sprout,
  Flame,
  Coffee,
  Link2,
  LineChart,
  Library,
  Timer,
  ClipboardList,
  QrCode,
  MessagesSquare,
  type LucideIcon,
} from 'lucide-react';
import { DEMO_LOT_ID } from './demo/lot';

export type RoleId = 'farm' | 'roast' | 'brew' | 'chain';

export interface NavItem {
  path: string;
  icon: LucideIcon;
  /** i18n key */
  label: string;
  /** Match the path exactly (for a page that has sub-pages listed separately). */
  end?: boolean;
}

export interface Role {
  id: RoleId;
  /** i18n key */
  label: string;
  icon: LucideIcon;
  /** Accent colour as space-separated RGB, fed to the --accent-rgb CSS variable. */
  accentRgb: string;
  /** The role's pages, in sidebar order. The first one opens when the role is chosen. */
  nav: NavItem[];
}

export const ROLES: Role[] = [
  {
    id: 'farm',
    label: 'roles.farm',
    icon: Sprout,
    accentRgb: '79 121 66', // leaf green #4F7942
    nav: [
      { path: '/dashboard', icon: Home, label: 'nav.dashboard' },
      { path: '/plots', icon: Map, label: 'nav.plots' },
      { path: '/lots', icon: Package, label: 'nav.lots' },
      { path: '/quality', icon: Award, label: 'nav.quality' },
      { path: '/inventory', icon: Warehouse, label: 'nav.inventory' },
      { path: '/defect', icon: ScanLine, label: 'nav.defect' },
    ],
  },
  {
    id: 'roast',
    label: 'roles.roast',
    icon: Flame,
    accentRgb: '210 105 30', // ember orange #D2691E
    nav: [
      { path: '/roast', icon: LineChart, label: 'nav.roastStudio', end: true },
      { path: '/roast/library', icon: Library, label: 'nav.roastLibrary' },
    ],
  },
  {
    id: 'brew',
    label: 'roles.brew',
    icon: Coffee,
    accentRgb: '47 111 143', // water blue #2F6F8F
    nav: [
      { path: '/brew', icon: Timer, label: 'nav.brewCoach', end: true },
      { path: '/brew/taste', icon: ClipboardList, label: 'nav.tastingNotes' },
    ],
  },
  {
    id: 'chain',
    label: 'roles.chain',
    icon: Link2,
    accentRgb: '107 68 35', // coffee 600 #6B4423
    nav: [
      { path: `/lot/${DEMO_LOT_ID}`, icon: QrCode, label: 'nav.lotPassport' },
      { path: '/chain', icon: MessagesSquare, label: 'nav.askChain' },
    ],
  },
];

function isUnder(pathname: string, base: string): boolean {
  return pathname === base || pathname.startsWith(base + '/');
}

/** The role follows the address, so a deep link shows the right role. */
export function roleIdForPath(pathname: string): RoleId {
  if (isUnder(pathname, '/roast')) return 'roast';
  if (isUnder(pathname, '/brew')) return 'brew';
  if (isUnder(pathname, '/lot') || isUnder(pathname, '/chain')) return 'chain';
  return 'farm';
}

export function roleForPath(pathname: string): Role {
  const id = roleIdForPath(pathname);
  return ROLES.find((role) => role.id === id) ?? ROLES[0];
}
