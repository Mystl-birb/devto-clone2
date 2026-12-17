// Everything listed in the left sidebar, copied from dev.to (text, order, icons).
// No `href` = a placeholder: it looks like a link but doesn't go anywhere (no page for it yet).

export type SidebarLink = {
  label: string;
  href?: string; // ? = optional
  icon?: string; // a file in public/icons
  loggedInOnly?: boolean; // dev.to only shows these to logged-in users
};

export const mainLinks: SidebarLink[] = [
  { label: 'Home', href: '/', icon: '/icons/home.svg' },
  { label: 'Reading List', href: '/readinglist', loggedInOnly: true },
  { label: 'Tags', href: '/tags', loggedInOnly: true },
  { label: 'DEV Challenges', icon: '/icons/dev-challenges.svg' },
  { label: 'DEV++', icon: '/icons/devplusplus.svg' },
  { label: 'Videos', icon: '/icons/videos.svg' },
  { label: 'DEV Help', icon: '/icons/dev-help.svg' },
  { label: 'Advertise on DEV', icon: '/icons/advertise-on-dev.svg' },
  { label: 'Organization Accounts', icon: '/icons/organization-accounts.svg' },
  { label: 'Organization Showcase', icon: '/icons/organization-showcase.svg' },
  { label: 'About', icon: '/icons/about.svg' },
  { label: 'Contact', icon: '/icons/contact.svg' },
  { label: 'DEV Shop', icon: '/icons/dev-shop.svg' },
  { label: 'MLH', icon: '/icons/mlh.svg' },
  { label: 'Trends', icon: '/icons/trends.svg' },
];

export const otherLinks: SidebarLink[] = [
  { label: 'Code of Conduct', icon: '/icons/code-of-conduct.svg' },
  { label: 'Privacy Policy', icon: '/icons/privacy-policy.svg' },
  { label: 'Terms of Use', icon: '/icons/terms-of-use.svg' },
];

// one-color icons, painted by CSS (.social-icon-x, ...) so they can change color on hover
export const socialLinks = [
  { name: 'x', label: 'X (Twitter)' },
  { name: 'facebook', label: 'Facebook' },
  { name: 'github', label: 'GitHub' },
  { name: 'instagram', label: 'Instagram' },
  { name: 'twitch', label: 'Twitch' },
  { name: 'mastodon', label: 'Mastodon' },
  { name: 'bluesky', label: 'Bluesky' },
];

// dev.to's "Popular Tags", in their order (Dec 2026)
export const popularTags = [
  'ai', 'webdev', 'productivity', 'programming', 'javascript', 'tutorial', 'python', 'beginners',
  'security', 'opensource', 'devops', 'api', 'career', 'automation', 'showdev', 'architecture',
  'machinelearning', 'llm', 'testing', 'agents', 'discuss', 'typescript', 'seo', 'startup',
  'node', 'react', 'database', 'privacy', 'marketing', 'aws',
];