export const featuredProjects = [
  {
    id: 'nein-nein',
    category: 'Game',
    blurb: 'A daily trivia game that rules out every right answer.',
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
    category: 'Tool',
    blurb: 'Pick up where you left off across web novel sites.',
    icon: '/assets/images/projects/novel-tracker/icon-128.png',
    title: 'Novel Tracker Extension',
    description: 'A bookmark that moves as you read. Save chapter 212 of a web novel, read three more chapters, and the next time you open your library you can jump straight to 215.',
    highlights: [
      'On supported sites, Novel Tracker follows you from chapter to chapter. On other sites you can save your place from the browser toolbar.',
      'The library shows which stories have new chapters. If you go back to reread a scene, chapter history lets you find your way forward again.',
      'Your library stays in your browser unless you choose to sync. Sign in to pick up the same chapter on another device.',
    ],
    gallery: [
      { label: 'Save', src: '/assets/images/projects/novel-tracker/01-save.jpg', alt: 'Saving chapter 212 of The Lantern Archivist from the browser toolbar.' },
      { label: 'Resume', src: '/assets/images/projects/novel-tracker/02-resume.jpg', alt: 'A reading list with a shortcut to reopen each novel at the saved chapter.' },
      { label: 'Updates', src: '/assets/images/projects/novel-tracker/03-updates.jpg', alt: 'The library flags a novel with three new chapters.' },
      { label: 'History', src: '/assets/images/projects/novel-tracker/08-history.jpg', alt: 'An expanded novel entry showing previously visited chapters.' },
    ],
    tags: ['JavaScript', 'Swift', 'Node.js', 'Playwright'],
    links: [
      { label: 'Chrome Web Store', href: 'https://chromewebstore.google.com/detail/novel-tracker/meciopmpdehijfmbgbagndgknlmbmjoa' },
      { label: 'Firefox Add-ons', href: 'https://addons.mozilla.org/en-US/firefox/addon/novel-tracker-extension/', ghost: true },
      { label: 'Mac App Store', href: 'https://apps.apple.com/us/app/novel-tracker/id6801945948?mt=12', ghost: true },
      { label: 'GitHub repo', href: 'https://github.com/biswashghi/novel_tracker', ghost: true },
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
        id: 'personal-site',
        category: 'Tool',
        title: 'Personal Site and Blog Publisher',
        icon: '/ahead.svg',
        blurb: 'The editor I built to write, preview, and publish travel stories on this site.',
        description: 'I wanted to write a trip report, add pictures, and publish it from the same site where you read it. So I built a writing desk into the blog. Here’s how a post like “A Month in NYC” goes from draft to finished page.',
        highlights: [
          'I write in Markdown and switch to Preview to check the layout. I can drop a picture into the story at the cursor and add a caption.',
          'When I publish, the editor saves the post and its images to GitHub. Each revision stays in the site’s history.',
          'GitHub Actions builds the site and publishes it to GitHub Pages. The new story appears in Writing, and the latest post gets a spot on the homepage.',
        ],
        gallery: [
          { label: 'Write', src: '/assets/images/projects/personal-site/write.png', alt: 'The editor with the opening paragraphs of A Month in NYC and settings for its cover, date, and excerpt.' },
          { label: 'Preview', src: '/assets/images/projects/personal-site/preview.png', alt: 'The preview shows the New York post with its illustrated US Open cover.' },
          { label: 'Published', src: '/assets/images/projects/personal-site/post.png', alt: 'The published post with its introduction and the first week of the travel log.' },
        ],
        tags: ['React', 'MDX', 'GitHub Actions', 'GitHub Pages'],
        links: [
          { label: 'Read the blog', href: '/blog' },
          { label: 'GitHub repo', href: 'https://github.com/biswashghi/biswashghi.github.io', ghost: true },
        ],
      },
      {
        id: 'vps-deploy',
        category: 'Platform',
        title: 'VPS Deploy',
        icon: '/assets/images/projects/vps-deploy/server.svg',
        blurb: 'A toolkit for running several apps on one server and updating them independently.',
        description: 'When I update Novel Tracker’s sync service, the other apps on the same server should keep running. I built VPS Deploy to separate the work of setting up a server from the everyday job of releasing one app.',
        highlights: [
          'I use Terraform to create a virtual server and its firewall. A setup script installs Docker and starts Caddy, which directs each web address to the right app.',
          'Each app has its own Docker Compose project. The server pulls the exact version that passed testing and updates only that app.',
          'Before a routing change goes live, the toolkit checks the full configuration. If the check fails, it restores the previous route.',
        ],
        gallery: [
          { label: 'Hosting', src: '/assets/images/projects/vps-deploy/hosting.svg', alt: 'Caddy directs requests to separate apps on one server. Only the Novel Tracker sync service receives the new release.' },
        ],
        tags: ['Terraform', 'Hetzner', 'Docker Compose', 'Caddy'],
        links: [{ label: 'GitHub repo', href: 'https://github.com/biswashghi/hetzner_tf/tree/main' }],
      },
    ],
  },
];

export const allProjects = [...featuredProjects, ...projectSections.flatMap(section => section.projects)];
