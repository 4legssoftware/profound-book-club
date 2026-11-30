export const attributionUrl = 'https://www.sergentresults.com/';

export const resourceSources = [
  { name: 'The Sergent Results Group', url: attributionUrl },
  { name: 'SPC Press & Dr. Donald J. Wheeler', url: 'https://www.spcpress.com/' },
];

export type ResourceFile = {
  format: 'PDF' | 'PowerPoint';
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
];

// Catalog scoped to The Leader's Handbook for this ship. Descriptions stay empty until sc-630 Segment 2.
// Files stay empty until sc-633 supplies them.
const groups: { titles: string[]; books: string[]; topic: string }[] = [
  {
    titles: ['Abandon Performance Appraisals'],
    books: ['leaders-handbook', 'new-economics'],
    topic: 'Leadership & culture',
  },
  {
    titles: ['Command & Control Demotivates People'],
    books: ['leaders-handbook', 'out-of-the-crisis'],
    topic: 'Leadership & culture',
  },
  {
    titles: ['Creating A Quality Culture', 'Building Relationships Through Trust and Value'],
    books: ['leaders-handbook', 'win-win'],
    topic: 'Leadership & culture',
  },
  {
    titles: [
      'Control or Commitment?',
      'Influence Model, Part 1',
      'Influence Model, Part 2',
      'Influence Model, Part 3',
      'How To Recognize Hostile Work Environments',
      'Basic Principles of Effectiveness',
      'Conflict Modes and Problem Solving Styles',
      'Managing Action Plans',
    ],
    books: ['leaders-handbook'],
    topic: 'Leadership & culture',
  },
];

const sergentResources: Resource[] = groups.flatMap((group) =>
  group.titles.map((title) => ({
    id: title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, ''),
    title,
    attribution: 'Dennis Sergent · The Sergent Results Group',
    description: '',
    bookIds: group.books,
    topics: [group.topic],
    files: [],
  })),
);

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
    bookIds: ['leaders-handbook'],
    topics: ['Profound Knowledge'],
    files: [
      {
        format: 'PDF',
        url: 'https://www.spcpress.com/ink/pdf/Germ-Theory-of-Management.pdf',
        permitted: true,
      },
    ],
  },
];

export const resources: Resource[] = [...sergentResources, ...otherResources];

export const resourceTopics = [...new Set(resources.flatMap((resource) => resource.topics))].sort();

export function permittedFiles(resource: Resource) {
  return resource.files.filter((file) => file.permitted && /^https:\/\//.test(file.url));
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
