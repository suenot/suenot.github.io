/**
 * Contact channels, in display order (single source of truth for Contact.astro
 * and /profile.json). The CV link is added per locale by Contact.astro.
 */
export interface Channel {
  name: string;
  handle: string;
  url: string;
}

export const channels: Channel[] = [
  { name: 'GitHub', handle: 'suenot', url: 'https://github.com/suenot' },
  { name: 'Telegram', handle: '@suenot', url: 'https://t.me/suenot' },
  { name: 'LinkedIn', handle: 'suenot', url: 'https://www.linkedin.com/in/suenot/' },
  { name: 'Email', handle: 'suenot@gmail.com', url: 'mailto:suenot@gmail.com' },
  { name: 'Stack Overflow', handle: 'eugen-soloviov', url: 'https://stackoverflow.com/users/937966/eugen-soloviov' },
  { name: 'Habr', handle: 'suenot', url: 'https://habr.com/ru/users/suenot/' },
  { name: 'GitHub Packages', handle: 'suenot', url: 'https://github.com/suenot?tab=packages' },
  { name: 'Docker Hub', handle: 'suenot', url: 'https://hub.docker.com/u/suenot' },
  { name: 'PyPI', handle: 'suenot', url: 'https://pypi.org/user/suenot/' },
  { name: 'crates.io', handle: 'suenot', url: 'https://crates.io/users/suenot' },
  { name: 'npm', handle: '~suenot', url: 'https://www.npmjs.com/~suenot' },
  { name: 'X / Twitter', handle: '@suenot', url: 'https://x.com/suenot' },
  { name: 'Instagram', handle: 'evgeniy.soloviov', url: 'https://www.instagram.com/evgeniy.soloviov/' },
  { name: 'Facebook', handle: 'soloviov.evgeniy', url: 'https://www.facebook.com/soloviov.evgeniy/' },
];
