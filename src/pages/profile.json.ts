/**
 * /profile.json: the public profile contract (schema in public/profile.schema.json).
 *
 * Read by the GitHub profile generator (github.com/suenot/suenot), which turns
 * it into the animated README. Everything here comes from the same data as
 * the homepage, so the site and the README never disagree. Breaking changes
 * bump `schema`; additions keep it.
 */
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import pkg from '../../package.json';
import { featured, hostOf, iconOf, roleOf } from '../data/projects';
import { techCategories } from '../data/tech';
import { channels } from '../data/links';
import { getHome } from '../i18n/home';
import { ui } from '../i18n/ui';
import { getContributions } from '../i18n/contributions';

const SITE = 'https://www.suenot.com';
/** "04. projects" -> "projects": the site numbers sections by page order, other pages order them differently. */
const unnumbered = (eyebrow: string) => eyebrow.replace(/^\d+\.\s*/, '');

export const GET: APIRoute = async () => {
  const home = getHome('en');
  const activity = getContributions('en');
  const posts = (await getCollection('blog', ({ data, id }) => id.startsWith('en/') && !data.draft))
    .sort((a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime())
    .slice(0, 5)
    .map((post) => ({
      title: post.data.title,
      description: post.data.description ?? '',
      url: `${SITE}/blog/${post.id.slice(3).replace(/\.mdx?$/, '')}/`,
      date: post.data.pubDate.toISOString().slice(0, 10),
    }));

  const body = {
    $schema: `${SITE}/profile.schema.json`,
    schema: 1,
    site: SITE,
    version: pkg.version,
    person: {
      name: 'Eugen Soloviov',
      handle: 'suenot',
      tagline: home.hero.tagline,
      description: home.hero.description,
      badge: home.hero.badge,
      motto: ui.en['footer.tagline'],
      since: { code: 1998, dev: 2006, trading: 2011 },
    },
    links: channels,
    featured: featured.map((project) => ({
      name: project.name,
      url: project.url ?? null,
      host: hostOf(project),
      icon: iconOf(project) ? SITE + iconOf(project) : null,
      title: project.title ?? null,
      role: roleOf(project),
      status: project.status,
      years: project.years ?? null,
      tags: project.tags,
      description: home.projects.descs[project.descKey],
    })),
    posts,
    labels: {
      present: ui.en['projects.present'],
      available: ui.en['footer.status_available'],
      stats: { dev: home.hero.stat_dev, trading: home.hero.stat_trading, stars: home.hero.stat_stars, repos: home.hero.stat_repos },
      roles: home.projects.roles,
      status: home.projects.status,
      sections: {
        projects: { eyebrow: unnumbered(home.projects.eyebrow), heading: home.projects.heading, intro: home.projects.intro },
        tech: { eyebrow: unnumbered(home.tech.eyebrow), heading: home.tech.heading },
        contact: { eyebrow: unnumbered(home.contact.eyebrow), heading: home.contact.heading },
        activity: { eyebrow: unnumbered(activity.eyebrow), heading: activity.heading, intro: activity.intro },
        writing: { eyebrow: 'blog', heading: ui.en['blog.title'], intro: ui.en['blog.description'] },
      },
    },
    tech: techCategories.map((category) => ({ name: category.name, primary: Boolean(category.primary), items: category.items })),
  };

  return new Response(JSON.stringify(body, null, 2) + '\n', {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
