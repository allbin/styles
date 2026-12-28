import type { LauncherItem } from '@/components/AppLauncher/launcherApps';
import allauthLogo from './app-logos/allauth.svg';
import alltixLogo from './app-logos/alltix.png';
import anslagLogo from './app-logos/anslag.svg';
import hallkollLogo from './app-logos/hallkoll.png';

/**
 * What the launcher shows for a user in Anslag: items as `toLauncherItems`
 * makes them, with logos bundled here in place of auth-api's icon route.
 */
export const galleryLauncherItems: LauncherItem[] = [
  {
    id: 'allauth',
    name: 'AllAuth',
    description: 'Användare, organisationer och behörigheter',
    iconUrl: allauthLogo,
    href: 'https://allauth.example.com/',
    current: false,
    locked: false,
  },
  {
    id: 'alltix',
    name: 'AllTix',
    description: 'Biljetter och resebehörigheter',
    iconUrl: alltixLogo,
    current: false,
    locked: true,
  },
  {
    id: 'anslag',
    name: 'Anslag',
    description: 'Anslag och trafikinformation på hållplatser',
    iconUrl: anslagLogo,
    href: 'https://anslag.example.com/',
    current: true,
    locked: false,
  },
  {
    id: 'hallkoll',
    name: 'HållKoll',
    description: 'Hållplatser, inventering och arbetsordrar',
    iconUrl: hallkollLogo,
    href: 'https://hallkoll.example.com/',
    current: false,
    locked: false,
  },
  {
    id: 'viu',
    name: 'Viu',
    description: '',
    href: 'https://viu.example.com/',
    current: false,
    locked: false,
  },
];
