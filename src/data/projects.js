export const featuredProjects = [
  {
    id: 'nein-nein',
    resume: {
      order: 2,
      title: 'Nein Nein — Daily Trivia Game',
      link: 'https://neinnein.bghimire.com/',
      bullets: [
        {
          priority: 1,
          text: 'Built a shared JavaScript engine to keep scoring and timeouts consistent across web, iOS, and Android.',
        },
        {
          priority: 2,
          text: 'Automated replay tests to catch differences in how web and native apps handle retries, timeouts, and hard-mode rules.',
        },
      ],
    },
    kind: 'Daily trivia',
    builtWith: [
      ['Web & rules', 'JavaScript'],
      ['Apple', 'Swift', 'SwiftUI', 'JavaScriptCore'],
      ['Android', 'Kotlin', 'Canvas', 'QuickJS'],
      ['Daily puzzles', 'Node.js'],
      ['Testing', 'Playwright'],
    ],
    category: 'Game',
    blurb: 'A daily trivia game where the rules pile up as you play.',
    icon: '/assets/images/projects/nein-nein/share.png',
    // The picture on the link preview, if it isn't the middle of the first gallery image, or the part or background to use.
    share: { src: '/assets/images/projects/nein-nein/share.png' },
    title: 'Nein Nein',
    description:
      'Name an animal. Now name another one that isn’t in the cat family. The rules keep piling up, and a wrong answer costs you time.',
    story: [
      'I liked the mild panic of trying to come up with an obscure answer in Krillion. If I drew a blank, though, I could usually give the obvious answer and take the points.',
      'So I tried making a game where the obvious answer could be wrong. In my first test, I added a rule after each correct guess and put the whole thing on a timer. It’s funny how many cats come to mind the second you can’t use any of them.',
    ],
    designNote:
      'All three versions share the same JavaScript rules. The native apps run them with JavaScriptCore on Apple devices and QuickJS on Android.',
    website: { label: 'Play Nein Nein', href: 'https://neinnein.bghimire.com/' },
    gallery: [
      {
        width: 2400,
        height: 1500,
        src: '/assets/images/projects/nein-nein/01-rules.jpg',
        alt: 'The animal round now excludes cats. Four earlier rules still apply.',
      },
      {
        width: 2400,
        height: 1500,
        src: '/assets/images/projects/nein-nein/02-penalty.jpg',
        alt: 'Guessing lamprey breaks the mammal rule and costs five seconds.',
      },
      {
        width: 2400,
        height: 1500,
        src: '/assets/images/projects/nein-nein/06-win.jpg',
        alt: 'The referees finally say “Ja Ja” after a winning climb to 145 points.',
      },
    ],
  },
  {
    id: 'novel-tracker',
    kind: 'Browser extension & app',
    builtWith: [
      ['Extension', 'JavaScript', 'WebExtensions'],
      ['Apple app', 'Swift', 'SwiftUI', 'WidgetKit'],
      ['Sync', 'Node.js', 'Fastify', 'PostgreSQL'],
      ['Sign-in', 'Keycloak'],
      ['Testing', 'Playwright'],
    ],
    category: 'Tool',
    blurb: 'A browser extension that automatically advances your bookmark as you read.',
    icon: '/assets/images/projects/novel-tracker/icon-128.png',
    share: { crop: { left: 450, top: 64, width: 830, height: 436 } },
    title: 'Novel Tracker',
    description:
      'On supported sites, I only have to bookmark a web novel once. As I read from one chapter to the next, Novel Tracker moves my bookmark forward automatically.',
    story: [
      'I used to keep most of my reading list in my head. If a site let me save my place, I’d make an account there. Otherwise I’d just hope I remembered the chapter number. Occasionally I’d forget about an entire novel.',
      'Now I can bookmark chapter 12, read straight through to chapter 20 and close the tab. Next time I open my library, chapter 20 is right there. I can also see which books have new chapters out.',
    ],
    designNote:
      'Alerts use the furthest chapter I’ve read. Even if I move my bookmark back to chapter 12, the tracker knows I’m waiting for chapter 21.',
    gallery: [
      {
        width: 1280,
        height: 800,
        src: '/assets/images/projects/novel-tracker/01-save.jpg',
        alt: 'Saving chapter 212 of The Lantern Archivist from the browser toolbar.',
      },
      {
        width: 1280,
        height: 800,
        src: '/assets/images/projects/novel-tracker/02-resume.jpg',
        alt: 'A reading list with a shortcut to reopen each novel at the saved chapter.',
      },
      {
        width: 1280,
        height: 800,
        src: '/assets/images/projects/novel-tracker/03-updates.jpg',
        alt: 'The library flags a novel with three new chapters.',
      },
    ],
    repository: 'https://github.com/biswashghi/novel_tracker',
    website: { label: 'Visit site', href: 'https://novel.bghimire.com/' },
    stores: [
      {
        label: 'Chrome Web Store',
        href: 'https://chromewebstore.google.com/detail/novel-tracker/meciopmpdehijfmbgbagndgknlmbmjoa',
      },
      {
        label: 'Firefox Add-ons',
        href: 'https://addons.mozilla.org/en-US/firefox/addon/novel-tracker-extension/',
      },
      {
        label: 'Mac App Store',
        href: 'https://apps.apple.com/us/app/novel-tracker/id6801945948?mt=12',
      },
    ],
    // Opt-in: only projects with a `resume` field are pulled into the resume
    // (see src/data/resume/index.js). Bullets here are phrased for a resume
    // audience and can differ from the project page.
    resume: {
      order: 1,
      title: 'Novel Tracker — Cross-Platform Browser Extension',
      meta: 'Personal project',
      bullets: [
        {
          priority: 1,
          text: 'Shipped a local-first reading tracker to the Chrome Web Store, Firefox Add-ons, and the Mac App Store, with one shared core across Chrome, Edge, Firefox, and a native Safari extension.',
        },
        {
          priority: 2,
          text: 'Built cross-device sync on a Node.js API using Hybrid Logical Clocks and remove-wins merges, so offline edits resolve deterministically without a central lock.',
        },
        {
          priority: 3,
          text: 'Wrote site-specific parsers with a generic fallback, and automated release packaging and Playwright end-to-end tests in GitHub Actions.',
        },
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
        kind: 'Writing & publishing',
        builtWith: [
          ['Site', 'React', 'React Router'],
          ['Blog & maps', 'MDX', 'Leaflet'],
          ['Images & PDF', 'Sharp', 'PDFKit'],
          ['Build', 'Webpack', 'GitHub Actions'],
          ['Hosting', 'GitHub Pages'],
        ],
        category: 'Tool',
        title: 'Personal Site & Blog',
        icon: '/ahead.svg',
        share: {
          src: '/assets/images/projects/personal-site/post.png',
          crop: { left: 0, top: 84, width: 1000, height: 525 },
        },
        blurb: 'The editor I use for travel stories, photos and maps.',
        description:
          'I wanted a little corner of the internet to call my own. Mostly, I wanted somewhere to write.',
        story: [
          'On the flight home from New York, I wrote up a day-by-day account of the month I’d spent there. That’s the post you see here, from the draft in the editor I built to the finished page.',
          'I’d planned to upload all my photography here, too. I ended up pulling those photos from Instagram so I only have to post them once.',
        ],
        designNote:
          'The editor publishes the text and photos in one Git commit, so a slow upload can’t leave a live post with missing pictures.',
        gallery: [
          {
            width: 1280,
            height: 800,
            src: '/assets/images/projects/personal-site/write.png',
            alt: 'The editor with the opening paragraphs of A Month in NYC and settings for its cover, date, and excerpt.',
          },
          {
            width: 1280,
            height: 800,
            src: '/assets/images/projects/personal-site/preview.png',
            alt: 'The preview shows the New York post with its illustrated US Open cover.',
          },
          {
            width: 1280,
            height: 800,
            src: '/assets/images/projects/personal-site/post.png',
            alt: 'The published post with its introduction and the first week of the travel log.',
          },
        ],
        repository: 'https://github.com/biswashghi/biswashghi.github.io',
        website: { label: 'All writing', href: '/blog' },
      },
      {
        id: 'vps-deploy',
        kind: 'Self-hosting',
        builtWith: [
          ['Server', 'Hetzner Cloud', 'Ubuntu'],
          ['Setup', 'Terraform', 'cloud-init'],
          ['Deploys', 'Bash', 'Docker Compose'],
          ['HTTPS', 'Caddy'],
        ],
        category: 'Platform',
        title: 'VPS Deploy',
        icon: '/assets/images/projects/vps-deploy/server.svg',
        share: { background: '#112e3e' },
        blurb: 'How I run several side projects on one virtual server.',
        description:
          'I wanted a cheap place to try out new ideas. Now I’ve got Nein Nein, Novel Tracker, all my other sites and a few internal apps running on one VPS.',
        story: [
          'I could use managed services on AWS for a lot of this. With AI to help me set things up and troubleshoot, I’m seeing how much I can manage myself and how low I can keep the bill.',
          'We’ll see how many more times I can say “I can squeeze one more thing on there” before Hetzner finally gets more money out of me.',
        ],
        designNote:
          'Terraform sets up the server and firewall on Hetzner. I can swap out that part and reuse the deployment scripts on another provider’s Ubuntu server.',
        gallery: [
          {
            width: 800,
            height: 580,
            src: '/assets/diagrams/vps-deploy.svg',
            alt: 'Caddy routes requests to Novel Tracker’s API and sign-in service. Their database stays private, and other apps remain outside the release.',
          },
        ],
        repository: 'https://github.com/biswashghi/hetzner_tf',
      },
    ],
  },
];

export const allProjects = [...featuredProjects, ...projectSections.flatMap((section) => section.projects)];
