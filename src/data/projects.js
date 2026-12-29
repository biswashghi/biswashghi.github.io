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
    notes: [
      {
        topic: 'Game state',
        title: 'When a penalty ends the turn',
        example: [
          ['Guess', 'Breaks a rule'],
          ['Penalty', 'Runs out the clock'],
          ['Saved together', 'Guess and timeout'],
        ],
        problem:
          'A penalty can use up the last of a player’s time. If the app saves the guess and waits for the timer to signal a timeout, closing it in between could bring a finished turn back to life.',
        resolution:
          'I moved that decision into the game engine. It applies the penalty, checks the deadline and saves the outcome with the guess. When the player returns, the game already knows whether to offer a retry or show the final score.',
      },
      {
        topic: 'Game balance',
        title: 'How many dinosaurs can you name?',
        problem:
          'A dinosaur round can look easy to the game long after it’s become impossible for a player. The answer list might be full of obscure species while every dinosaur you can name has already been ruled out.',
        resolution:
          'I simulate rounds from different opening guesses to see where familiar answers disappear. The rule picker weighs how recognizable the remaining choices are. That gives me a way to tune each topic and spot rounds worth playtesting.',
      },
      {
        topic: 'Cross-platform testing',
        title: 'Same guess, same ruling',
        problem:
          'Browsers and mobile apps handle input and timers differently. A guess right at the deadline could count on a phone and time out in a browser.',
        resolution:
          'Each interface passes the saved game, the player’s action and the time to a shared rules engine. Automated tests replay the same moves through the web engine and the native adapter and compare the results, including retries and hard-mode rules.',
      },
    ],
    category: 'Game',
    blurb: 'Daily trivia where every right answer rules out more guesses.',
    title: 'Nein Nein',
    description:
      'Say “tiger” and the whole cat family is out. What animal comes to mind as the clock ticks down? In Nein Nein, every right answer makes the next guess harder.',
    links: [{ label: 'Play Nein Nein', href: 'https://neinnein.bghimire.com/' }],
    gallery: [
      {
        width: 1200,
        height: 630,
        src: '/assets/images/projects/nein-nein/share.png',
        alt: 'Nein Nein’s purple and red referees wag their fingers under the game title.',
      },
    ],
  },
  {
    id: 'novel-tracker',
    kind: 'Browser extension & app',
    displayTitle: 'Novel Tracker',
    notes: [
      {
        topic: 'Reading history',
        title: 'Where did you actually stop?',
        example: [
          ['Book details', 'Story overview'],
          ['Continue reading', 'Last chapter visited'],
          ['Update alerts', 'Furthest chapter read'],
        ],
        problem:
          'On Royal Road, saving a novel from its overview page could leave Continue pointing there long after you’d started reading. Going back to check an earlier scene could also make chapters you’d finished look new again.',
        resolution:
          'I store the book’s home page, the last chapter visited and the furthest chapter read separately. Continue follows a reread while release alerts remember how far you got. Chapter history also lets the tracker repair older bookmarks stuck on the overview.',
      },
      {
        topic: 'Multiple sources',
        title: 'The same story on different sites',
        problem:
          'When another site publishes chapters ahead of the one I usually read, I want to pick up where I left off. Checking each site independently can produce duplicate alerts or send me straight to the latest chapter and spoil the story.',
        resolution:
          'Readers can link editions while keeping each site’s chapter links. The tracker compares releases with the furthest point read across those editions. A browser test checks that the alert appears once per book, opens the first unread chapter and clears when the reader catches up.',
      },
      {
        topic: 'Offline sync',
        title: 'When offline edits meet',
        problem:
          'I can rate a book on my laptop and finish a chapter on my phone while it’s offline. Replacing the entire book with whichever copy arrives last can lose the rating or the reading progress. It can even bring a deleted book back.',
        resolution:
          'I track edit order per field with hybrid logical clocks, so chapter progress and ratings merge independently. Deletion leaves a marker that blocks ordinary updates until an explicit restore. The browser and the sync service apply the same rules. Readers who skip sign-in keep their library locally.',
      },
    ],
    category: 'Tool',
    blurb: 'Pick up where you left off across web novel sites.',
    icon: '/assets/images/projects/novel-tracker/icon-128.png',
    title: 'Novel Tracker Extension',
    description:
      'A bookmark that moves as you read. I built a library for web novels scattered across different sites, so you can close every tab and still pick up at the right chapter.',
    gallery: [
      {
        width: 1280,
        height: 800,
        src: '/assets/images/projects/novel-tracker/02-resume.jpg',
        alt: 'A reading list with a shortcut to reopen each novel at the saved chapter.',
      },
    ],
    links: [
      { label: 'Visit Novel Tracker', href: 'https://novel.bghimire.com/' },
      {
        label: 'Chrome Web Store',
        store: true,
        href: 'https://chromewebstore.google.com/detail/novel-tracker/meciopmpdehijfmbgbagndgknlmbmjoa',
      },
      {
        label: 'Firefox Add-ons',
        store: true,
        href: 'https://addons.mozilla.org/en-US/firefox/addon/novel-tracker-extension/',
      },
      {
        label: 'Mac App Store',
        store: true,
        href: 'https://apps.apple.com/us/app/novel-tracker/id6801945948?mt=12',
      },
      { label: 'GitHub repo', href: 'https://github.com/biswashghi/novel_tracker' },
    ],
    // Opt-in: only projects with a `resume` field are pulled into the resume
    // (see src/data/resume/index.js). Bullets here are phrased for a resume
    // audience and can differ from the engineering notes on the project page.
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
        displayTitle: 'Personal Site & Blog Publisher',
        notes: [
          {
            topic: 'Publishing',
            title: 'A post and its photos belong together',
            example: [
              ['Draft', 'Text and images'],
              ['Git commit', 'All files together'],
              ['Branch update', 'Build starts'],
            ],
            problem:
              'Publishing a travel log means uploading the text, a cover and photos. Committing each file as it arrives could start a build while pictures are still missing. I wanted to publish from the browser without running a content server.',
            resolution:
              'The editor uploads the files to GitHub and assembles a Git tree so the post and its images land in the same commit. Only then does it advance the branch. If another change lands first, it retries against the new branch tip. A failed upload leaves the published branch untouched.',
          },
          {
            topic: 'Photo feed',
            title: 'Where should a photo feed stop?',
            problem:
              'Instagram returns posts, but the homepage rotates through individual photographs. If the feed reaches its limit midway through a carousel, a hard cutoff makes the last slides disappear from the viewer.',
            resolution:
              'The import finishes the current carousel before checking the limit. It also remembers which pages it has seen. If Instagram repeats a page of videos, the import can stop even though it hasn’t found any new photos.',
          },
          {
            topic: 'Document layout',
            title: 'Fitting a growing résumé into print',
            problem:
              'The website can grow with my work history. In a PDF, a long job title wrapping onto another line can push a whole section onto a new page.',
            resolution:
              'I measure the layout with the actual PDF fonts and trim a copy of the data, starting with lower-priority items. The tests force overflow and check that the web version stays intact. If the protected entries alone need another page, the PDF keeps them.',
          },
        ],
        category: 'Tool',
        title: 'Personal Site and Blog Publisher',
        icon: '/ahead.svg',
        blurb: 'A travel blog with its own editor and no separate publishing server.',
        description:
          'I built a writing desk into this site. I can take a month of notes, photos and map pins, turn them into a story, and publish it without leaving the browser.',
        gallery: [
          {
            width: 1280,
            height: 800,
            src: '/assets/images/projects/personal-site/write.png',
            alt: 'The editor with the opening paragraphs of A Month in NYC and settings for its cover, date, and excerpt.',
          },
        ],
        links: [
          { label: 'Read A Month in NYC', href: '/blog/a-month-in-nyc' },
          { label: 'All writing', href: '/blog' },
          { label: 'GitHub repo', href: 'https://github.com/biswashghi/biswashghi.github.io' },
        ],
      },
      {
        id: 'vps-deploy',
        kind: 'Deployment infrastructure',
        notes: [
          {
            topic: 'Release isolation',
            title: 'What can the proxy reach?',
            example: [
              ['API', 'Edge + private'],
              ['Sign-in', 'Edge + private'],
              ['PostgreSQL', 'Private only'],
            ],
            problem:
              'Novel Tracker’s API and sign-in service both need public routes and database access. If I put every container on the shared network, the other apps on the server could reach the database too.',
            resolution:
              'The host runs Caddy on a shared Docker network called vps-edge. Novel Tracker’s Compose file connects the API and sign-in service to that network and to a private network. PostgreSQL joins only the private side. I can replace the app’s containers while Caddy keeps serving its neighbors.',
          },
          {
            topic: 'Concurrent deployments',
            title: 'When deployments overlap',
            snippet: { file: 'Shared Caddyfile', line: 'import /etc/caddy/apps/*.caddy' },
            problem:
              'Caddy reads the route files together. If another deployment changes a file between validation and reload, the server can end up running a configuration that nobody checked.',
            resolution:
              'A host-wide file lock covers the entire change. The helper saves the old route, installs the candidate and validates the combined configuration. If validation fails it restores the file before releasing the lock. If a reload fails it also tries to reload the previous configuration.',
          },
          {
            topic: 'Reproducible releases',
            title: 'Which build passed the tests?',
            snippet: { file: 'Novel Tracker · deploy-production.sh', line: 'compose up -d --no-build' },
            problem:
              'A Docker tag can move between staging and production. Rebuilding on the server introduces another chance for dependencies to change, even when the source looks identical.',
            resolution:
              'The release workflow tests an image in a disposable environment. Production pulls the image by its content digest and starts the app with builds disabled. Before installing the route, the script checks that Caddy can reach the API and the sign-in service.',
          },
        ],
        category: 'Platform',
        title: 'VPS Deploy',
        icon: '/assets/images/projects/vps-deploy/server.svg',
        blurb: 'Independent releases for apps that share a server.',
        description:
          'My apps share a server. I built a way to release a change to Novel Tracker without restarting its neighbors or rebuilding the server.',
        gallery: [
          {
            width: 800,
            height: 580,
            src: '/assets/diagrams/vps-deploy.svg',
            alt: 'Caddy routes requests to Novel Tracker’s API and sign-in service. Their database stays private, and other apps remain outside the release.',
          },
        ],
        links: [{ label: 'Explore on GitHub', href: 'https://github.com/biswashghi/hetzner_tf/tree/main' }],
      },
    ],
  },
];

export const allProjects = [...featuredProjects, ...projectSections.flatMap((section) => section.projects)];
