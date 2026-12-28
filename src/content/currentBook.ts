export type ScheduleItem = {
  week: string;
  date: string;
  chapters: string;
  break?: boolean;
  url?: string;
};

export const currentBook = {
  number: 'XIX',
  title: 'Signals & Levers: Systems Thinking Tools to Unblock Software Delivery',
  author: 'Elisabeth Hendrickson & Joel Tosi',
  status: 'Currently reading',
  season: 'winter 2027',
  abstract:
    'Signals & Levers is a practical guide to distinguishing signal from noise, understanding variation, and ' +
    'seeing the system behind recurring software-delivery problems. Through a fictional delivery storyline ' +
    'reminiscent of The Phoenix Project, Hendrickson and Tosi make systems ideas concrete and recognizable. ' +
    'Alongside the narrative, they draw on statistical process control, systems thinking, and economic theory ' +
    'to help teams frame problems as testable hypotheses, reveal causal relationships, and choose interventions ' +
    'that lead to lasting improvement rather than change theater.',
  positioning:
    "The book sits adjacent to Deming's System of Profound Knowledge: it treats variation as something to " +
    'understand rather than chase, problems as properties of the system rather than of individuals, and ' +
    'improvement as learning through prediction and evidence. Statistical process control and systems thinking ' +
    'give readers tools to separate signal from noise and to avoid "solutions" that merely shift problems ' +
    'elsewhere. For a club grounded in Profound Knowledge, it is a fitting next step—bringing those ideas into ' +
    'the day-to-day work of unblocking software delivery.',
  schedule: [
    { week: 'Week 1', date: 'Jan 8', chapters: 'Chapters 1–2' },
    { week: 'Week 2', date: 'Jan 15', chapters: 'Chapters 3–4' },
    { week: 'Week 3', date: 'Jan 22', chapters: 'Chapters 5–6' },
    { week: 'Week 4', date: 'Jan 29', chapters: 'Chapters 7–8' },
    { week: 'Week 5', date: 'Feb 5', chapters: 'Chapters 9–11 (end of Part 3)' },
    { week: 'Week 6', date: 'Feb 12', chapters: 'Chapters 12–14 (end of Part 4)' },
    { week: '—', date: 'Feb 19', chapters: 'No meeting · Holiday week', break: true },
    { week: 'Week 7', date: 'Feb 26', chapters: 'Author Week' },
  ] satisfies ScheduleItem[],
};
