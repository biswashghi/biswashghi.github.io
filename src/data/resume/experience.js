// Bullets are { text, priority }. Priority 1 always stays; when the PDF
// overflows one page, scripts/generate-resume-pdf.cjs drops items with higher
// priority numbers first. An entry can have a priority to drop it whole.
// Plain string bullets default to priority 2.
const experience = [
  {
    title: 'Capital One',
    meta: 'Aug 2020 - Present, Remote',
    // One group per title, newest first. Each group keeps at least one
    // priority-1 bullet so no role disappears from the fitted PDF.
    groups: [
      {
        label: 'Software Engineer 4',
        meta: '2023 - Present',
        bullets: [
          { priority: 1, text: 'Delivered the modernized earn engine, which now awards rewards points on 60M+ daily events, cutting rewards latency by 8 hours and processing runtime by 3 hours.' },
          { priority: 1, text: 'Designed rewards support for two Discover card products, adding ordered benefit evaluation and a reusable tiered-benefit template for 10M+ customer conversions; planned migration of in-flight pay-with-points orders.' },
          { priority: 1, text: 'Completed automatic rewards redemption modernization: decoupled partner redemption jobs from legacy Spark infrastructure and moved the Menards program to the new scheduler and earn engine, launching on time.' },
          { priority: 2, text: 'Co-designed a domain-driven, hexagonal architecture recognized as a model across the rewards organization, consolidating 10 partner API endpoints serving 30M+ daily requests into a shared platform.' },
          { priority: 3, text: 'Drove Spark decommissioning and data-platform migrations, moving aggregation jobs to EMR with shadow-mode validation and MongoDB workloads to DocumentDB.' },
        ],
      },
      {
        label: 'Software Engineer 3',
        meta: '2022 - 2023',
        bullets: [
          { priority: 1, text: 'Became tech lead for one of six teams on the earn engine modernization; designed blue/green shadow processing to test new features on production data without customer impact, enabling an on-time launch.' },
          { priority: 1, text: 'Co-designed the benefit model and multi-region Lambda/SQS architecture, combining best-effort deduplication on DynamoDB global tables with strict idempotency from single-region Postgres writes.' },
          { priority: 1, text: 'Analyzed 30-40 undocumented repositories across two inherited migrations and drove recommendations that helped the team cut its application portfolio in half.' },
          { priority: 3, text: 'Led a fixed-deadline regulatory remediation across the rewards organization, scoping affected teams and defining the step-by-step process they followed.' },
        ],
      },
      {
        label: 'Software Engineer 2',
        meta: '2021 - 2022',
        bullets: [
          { priority: 1, text: 'Replaced batch automatic-redemption processes and a Postgres store with real-time processing on Cassandra, and published all real-time redemption data to the enterprise data lake through SQS with S3 failover and replay.' },
          { priority: 3, text: 'Led the team onto a managed serverless deployment pipeline, migrating about 9 APIs in a week and running office hours for other teams; mentored four interns building a self-service credit bureau data tool.' },
        ],
      },
      {
        label: 'Software Engineer 1',
        meta: '2020 - 2021',
        bullets: [
          { priority: 1, text: 'Modernized credit bureau data processing for bureau-scored and Capital One-scored feeds with 100% output parity; the reusable design later halved the time to onboard a raw-data feed for in-house scoring.' },
          { priority: 3, text: 'Onboarded a new internal partner to send and receive bureau data, generalizing the outbound process for future partners and bureaus.' },
          { priority: 3, text: 'Right-sized and upgraded EMR clusters to reduce infrastructure cost and meet security requirements.' },
        ],
      },
    ],
  },
  {
    title: 'University of Michigan EECS / Instructional Aide',
    meta: 'Jan 2019 - Apr 2020',
    priority: 3,
    bullets: [
      { priority: 3, text: 'Taught lab sections and office hours for a web systems course — REST APIs, client- and server-side rendering, DNS, cloud deployment — and co-designed and graded exams and assignments.' },
    ],
  },
  {
    title: 'Scientific Computing and Flow Physics Laboratory / Research Assistant',
    meta: 'Sep 2016 - Apr 2017',
    priority: 4,
    bullets: [
      'Studied high- and low-order numerical methods for unsteady physical system simulations, including Runge-Kutta, Discontinuous Galerkin, and finite difference methods using GMSH.',
      'Presented findings at an Undergraduate Research Opportunities Program poster session.',
    ],
  },
];

export default experience;
