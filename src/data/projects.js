export const featuredProjects = [
  {
    id: 'nein-nein',
    title: 'Nein Nein',
    description: 'A daily trivia game where every right answer adds a rule. Say “tiger” and the whole cat family is out. Can you name another animal that fits all the rules in 20 seconds?',
    highlights: [
      'Everyone gets the same daily puzzle from a rotation of 24 topics.',
      'Rare answers score more points and bring tougher rules.',
      'I built one game engine for the web, iPhone, iPad, Mac, and Android. Download the day’s puzzle once and you can play offline.',
    ],
    tags: ['JavaScript', 'SwiftUI', 'Kotlin', 'Node.js'],
    links: [
      { label: 'Play Nein Nein', href: 'https://neinnein.bghimire.com/' },
    ],
    gallery: [
      { label: 'Cover', src: '/assets/images/projects/nein-nein/share.png', alt: 'Nein Nein’s purple and red referees wag their fingers under the game title.' },
      { label: 'Rules', src: '/assets/images/projects/nein-nein/01-rules.jpg', alt: 'The animal round now excludes cats. Four earlier rules still apply.' },
      { label: 'Penalty', src: '/assets/images/projects/nein-nein/02-penalty.jpg', alt: 'Guessing lamprey breaks the mammal rule and costs five seconds.' },
      { label: 'Win', src: '/assets/images/projects/nein-nein/06-win.jpg', alt: 'The referees finally say “Ja Ja” after a winning climb to 145 points.' },
    ],
  },
  {
    id: 'novel-tracker',
    title: 'Novel Tracker Extension',
    description: 'A local-first, cross-platform extension for tracking web-novel reading progress across chapter sites.',
    highlights: [
      'Chrome, Edge, Firefox, and native Safari (macOS/iOS/iPadOS) builds',
      '9 site-specific parsers, plus a generic-metadata fallback',
      'Optional sync via a Node.js API with HLC / remove-wins conflict resolution',
      'Shared core modules; automated CI release and Playwright e2e tests',
    ],
    deployment: 'Deployment: Chrome, Firefox, and Mac App Store extensions; Node.js sync API in Docker',
    deploymentStatus: 'Public GitHub repo with published Chrome, Firefox, and macOS listings',
    tags: ['JavaScript', 'Swift', 'Manifest V3', 'Chrome Extensions', 'Safari Web Extension', 'Offline Sync', 'Node.js', 'Docker', 'Playwright'],
    links: [
      { label: 'GitHub repo', href: 'https://github.com/biswashghi/novel_tracker' },
      { label: 'Chrome Web Store', href: 'https://chromewebstore.google.com/detail/novel-tracker/meciopmpdehijfmbgbagndgknlmbmjoa', ghost: true },
      { label: 'Firefox Add-ons', href: 'https://addons.mozilla.org/en-US/firefox/addon/novel-tracker-extension/', ghost: true },
      { label: 'Mac App Store', href: 'https://apps.apple.com/us/app/novel-tracker/id6801945948?mt=12', ghost: true },
    ],
    // Opt-in: only projects with a `resume` field are pulled into the resume
    // (see src/data/resume/index.js). Bullets here are phrased for a resume
    // audience and can differ from the `highlights` shown on /projects.
    resume: {
      order: 1,
      title: 'Novel Tracker — Cross-Platform Browser Extension',
      meta: 'Personal project',
      bullets: [
        { priority: 1, text: 'Shipped a local-first reading tracker to the Chrome Web Store, Firefox Add-ons, and the Mac App Store, with one shared core across Chrome, Edge, Firefox, and a native Safari extension.' },
        { priority: 2, text: 'Built cross-device sync on a Node.js API using Hybrid Logical Clocks and remove-wins merges, so offline edits resolve deterministically without a central lock.' },
        { priority: 3, text: 'Wrote 9 site-specific parsers with a generic fallback, and automated release packaging and Playwright end-to-end tests in GitHub Actions.' },
      ],
    },
  },
];

export const projectSections = [
  {
    title: 'Personal Projects',
    projects: [
      {
        id: 'paisa',
        title: 'PAISA Loyalty Platform',
        summary: 'A rewards-platform backend and partner console: programs, rules, members, transactions, ledgers, and redemption flows, built with a Go API, PostgreSQL, and a React partner console.',
        links: [
          { label: 'GitHub repo', href: 'https://github.com/biswashghi/paisa' },
          { label: 'Live site', href: 'https://paisa.bghimire.com/', ghost: true },
        ],
      },
      {
        id: 'family-hub',
        title: 'Family Hub',
        summary: 'Household bills, payments, documents, auth, uploads, and a single-container Hetzner deployment.',
        links: [
          { label: 'GitHub repo', href: 'https://github.com/biswashghi/family_hub' },
          { label: 'Live site', href: 'https://family.bghimire.com', ghost: true },
        ],
      },
      {
        id: 'personal-site',
        title: 'Personal Site and Blog Publisher',
        summary: 'This React/MDX site, with GitHub-backed post publishing, asset uploads, and GitHub Pages deployment.',
        links: [{ label: 'GitHub repo', href: 'https://github.com/biswashghi/biswashghi.github.io' }],
      },
      {
        id: 'tiny-llm',
        title: 'Tiny LLM From Scratch',
        summary: 'A small language-modeling project in PyTorch: a bigram baseline built up into a causal Transformer, with a custom BPE tokenizer, checkpointing, sampling, and an evaluation pipeline.',
        links: [{ label: 'GitHub repo', href: 'https://github.com/biswashghi/tiny_llm' }],
      },
      {
        id: 'vps-deploy',
        title: 'VPS Deploy',
        summary: 'Reusable Hetzner VPS deployment flow covering Terraform, DNS, Caddy, Docker hosting, secrets, and runbooks.',
        links: [{ label: 'GitHub repo', href: 'https://github.com/biswashghi/hetzner_tf/tree/main' }],
      },
    ],
  },
];
