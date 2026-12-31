export const attributionUrl = 'https://www.sergentresults.com/';

export const resourceSources = [
  { name: 'The Sergent Results Group', url: attributionUrl },
  { name: 'SPC Press & Dr. Donald J. Wheeler', url: 'https://www.spcpress.com/' },
];

export type ResourceFile = {
  format: 'PDF' | 'PowerPoint' | 'Article';
  url: string;
  permitted: boolean;
};

export type ResourceHosting = {
  name: string;
  url: string;
};

export type Resource = {
  id: string;
  title: string;
  attribution: string;
  attributionUrl?: string;
  hosting?: ResourceHosting;
  description: string;
  bookIds: string[];
  topics: string[];
  files: ResourceFile[];
};

export const resourceBooks = [
  { id: 'demings-journey', title: "Deming's Journey to Profound Knowledge" },
  { id: 'world-of-deming', title: 'The World of W. Edwards Deming' },
  { id: 'new-economics', title: 'The New Economics' },
  { id: 'out-of-the-crisis', title: 'Out of the Crisis' },
  { id: 'demings-road', title: "Deming's Road to Continual Improvement" },
  { id: 'twenty-things', title: 'Twenty Things You Need to Know' },
  { id: 'deming-goldratt', title: 'Deming & Goldratt' },
  { id: 'thinking-in-systems', title: 'Thinking in Systems' },
  { id: 'wiring-winning-org', title: 'Wiring the Winning Organization' },
  { id: 'phoenix-project', title: 'The Phoenix Project' },
  { id: 'idealized-design', title: 'Idealized Design' },
  { id: 'sidewinder', title: 'Sidewinder' },
  { id: 'leadership-is-language', title: 'Leadership Is Language' },
  { id: 'sys-tao', title: 'Sys-Tao' },
  { id: 'learning-to-lead', title: 'Learning to Lead, Leading to Learn' },
  { id: 'win-win', title: 'Win-Win' },
  { id: 'rebels-of-reason', title: 'Rebels of Reason' },
  { id: 'leaders-handbook', title: "The Leader's Handbook" },
  {
    id: 'signals-and-levers',
    title: 'Signals & Levers: Systems Thinking Tools to Unblock Software Delivery',
  },
];

const sergentEntries: {
  title: string;
  books: string[];
  topic: string;
  description: string;
}[] = [
  {
    title: 'Abandon Performance Appraisals',
    books: ['leaders-handbook', 'new-economics'],
    topic: 'Leadership & culture',
    description:
      "Why rating and ranking people can't be repaired, only abandoned, and what a manager can do instead as coach and mentor.",
  },
  {
    title: 'Basic Principles of Effectiveness',
    books: ['leaders-handbook'],
    topic: 'Leadership & culture',
    description:
      'Nine ground rules that get a team ready to cooperate, from focusing on the issue instead of the person to treating consensus as "I can live with it."',
  },
  {
    title: 'Building Relationships Through Trust and Value',
    books: ['leaders-handbook', 'win-win'],
    topic: 'Leadership & culture',
    description:
      'How trust takes the place of fear at work, and why keeping your eye on the relationship, not just the transaction, is what creates lasting value.',
  },
  {
    title: 'Command & Control Demotivates People',
    books: ['leaders-handbook', 'out-of-the-crisis'],
    topic: 'Leadership & culture',
    description:
      'Why Taylor-era command and control backfires in work that takes thinking and cooperation, and how leaders shift from doing things to people toward learning with them.',
  },
  {
    title: 'Conflict Modes and Problem Solving Styles',
    books: ['leaders-handbook'],
    topic: 'Leadership & culture',
    description:
      'How the Thomas-Kilmann conflict modes and four problem-solving styles help a team understand how its members react under friction, and move from "me" to "we."',
  },
  {
    title: 'Control or Commitment?',
    books: ['leaders-handbook'],
    topic: 'Leadership & culture',
    description:
      'Why the words leaders choose either reinforce control or invite commitment, and how moving from "doing to" people toward "learning together" builds trust.',
  },
  {
    title: 'Creating A Quality Culture',
    books: ['leaders-handbook', 'win-win'],
    topic: 'Leadership & culture',
    description:
      "An executive's case for moving from business as usual to a quality culture, backed by results from a public-sector improvement effort where design teams cut cycle times from weeks to minutes.",
  },
  {
    title: 'How To Recognize Hostile Work Environments',
    books: ['leaders-handbook'],
    topic: 'Leadership & culture',
    description:
      'How to recognize the signs of a toxic workplace, decide whether a behavior is illegal, against policy, or just inappropriate, and how pausing before you react helps break the cycle of fear.',
  },
  {
    title: 'Influence Model, Part 1',
    books: ['leaders-handbook'],
    topic: 'Leadership & culture',
    description: 'Part 1: What to focus on and measure, and how to find the vital behaviors.',
  },
  {
    title: 'Influence Model, Part 2',
    books: ['leaders-handbook'],
    topic: 'Leadership & culture',
    description:
      'Part 2: The six sources of influence, from personal motivation to changing the environment.',
  },
  {
    title: 'Influence Model, Part 3',
    books: ['leaders-handbook'],
    topic: 'Leadership & culture',
    description:
      'Part 3: The skills that make change stick: coaching, PDSA, spreading improvement, and feedback from stakeholders.',
  },
  {
    title: 'Managing Action Plans',
    books: ['leaders-handbook'],
    topic: 'Leadership & culture',
    description:
      'How to turn a strategy into action plans the whole organization owns, by passing goals back and forth between leadership and the front line and using the Model for Improvement to test them.',
  },
];

const sergentResources: Resource[] = sergentEntries.map((entry) => {
  const id = entry.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return {
    id,
    title: entry.title,
    attribution: 'Dennis Sergent · The Sergent Results Group',
    description: entry.description,
    bookIds: entry.books,
    topics: [entry.topic],
    files: [{ format: 'PDF', url: `/resource-files/${id}.pdf`, permitted: true }],
  };
});

const otherResources: Resource[] = [
  {
    id: 'germ-theory-of-management',
    title: 'The Germ Theory of Management',
    attribution: 'Myron Tribus',
    hosting: {
      name: 'SPC Press & Dr. Donald J. Wheeler',
      url: 'https://www.spcpress.com/',
    },
    description:
      "Myron Tribus compares today's management assumptions to medicine before germ theory: managers look everywhere for the cause of poor results — except their own theory of management.",
    bookIds: ['signals-and-levers', 'leaders-handbook'],
    topics: ['Profound Knowledge'],
    files: [
      {
        format: 'PDF',
        url: 'https://www.spcpress.com/ink/pdf/Germ-Theory-of-Management.pdf',
        permitted: true,
      },
    ],
  },
  {
    id: 'continuum-for-transformation-of-teams',
    title: 'A Continuum for Transformation of Teams',
    attribution: 'Dennis Sergent · The Sergent Results Group',
    description:
      "A one-page table that traces a group from committee to system-thinking design team across meeting style, the language of knowledge ('I don't care' → 'I don't know' → 'let's find out' → 'we have this evidence'), team preparation, decision making, response to coaching, learning, and diagnosis and state (disengaged → system thinkers). Adapted from Myron Tribus's The Germ Theory of Management and a table by Prof. Yoshikazu Tsuda.",
    bookIds: ['signals-and-levers', 'leaders-handbook'],
    topics: ['Leadership & culture'],
    files: [
      {
        format: 'PDF',
        url: '/resource-files/continuum-for-transformation-of-teams.pdf',
        permitted: true,
      },
    ],
  },
  {
    id: 'leaders-handbook-review',
    title:
      "A workbook for leaders in test and quality – A review of The Leader's Handbook by Peter R. Scholtes",
    attribution: 'Mike Harris · Test & Analysis',
    attributionUrl:
      'https://testandanalysis.home.blog/2026/12/08/a-workbook-for-leaders-in-test-and-quality-a-review-of-the-leaders-handbook-by-peter-r-scholtes/',
    description:
      "Mike Harris reviews The Leader's Handbook as a workbook for test managers and test leads, covering systems thinking, customer-in leadership, and why performance appraisal is judgment rather than feedback.",
    bookIds: ['leaders-handbook'],
    topics: ['Leadership & culture'],
    files: [
      {
        format: 'Article',
        url: 'https://testandanalysis.home.blog/2026/12/08/a-workbook-for-leaders-in-test-and-quality-a-review-of-the-leaders-handbook-by-peter-r-scholtes/',
        permitted: true,
      },
    ],
  },
];

export const resources: Resource[] = [...sergentResources, ...otherResources];

export const resourceTopics = [...new Set(resources.flatMap((resource) => resource.topics))].sort();

export const resourceBooksWithResources = resourceBooks.filter((book) =>
  resources.some((resource) => resource.bookIds.includes(book.id)),
);

export function permittedFiles(resource: Resource) {
  const hostedPdf = `/resource-files/${resource.id}.pdf`;
  return resource.files.filter((file) => {
    if (!file.permitted) {
      return false;
    }
    if (file.format === 'PDF') {
      return file.url === hostedPdf || /^https:\/\//.test(file.url);
    }
    return file.format === 'Article' && /^https:\/\//.test(file.url);
  });
}

export function filterResources(
  catalog: Resource[],
  filters: { book?: string; topic?: string; q?: string },
) {
  const query = (filters.q ?? '').trim().toLowerCase();
  return catalog
    .filter(
      (resource) =>
        (!filters.book || resource.bookIds.includes(filters.book)) &&
        (!filters.topic || resource.topics.includes(filters.topic)) &&
        (!query ||
          [
            resource.title,
            resource.description,
            resource.attribution,
            ...resource.topics,
            ...resource.bookIds.map(
              (id) => resourceBooks.find((book) => book.id === id)?.title ?? '',
            ),
          ]
            .join(' ')
            .toLowerCase()
            .includes(query)),
    )
    .sort((a, b) => a.title.localeCompare(b.title));
}
