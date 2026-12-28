import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { chronology } from './chronology';
import { currentBook } from './currentBook';
import { site } from './site';
import { upcomingBook } from './upcomingBook';

describe('book catalog consistency', () => {
  test('exactly one chronology row is current and matches currentBook', () => {
    const currentRows = chronology.filter((book) => book.current);
    assert.equal(currentRows.length, 1);
    assert.equal(currentRows[0].title, currentBook.title);
    assert.equal(currentRows[0].author, currentBook.author);
  });

  test('Volumes Read matches completed chronology rows', () => {
    const completed = chronology.filter((book) => !book.current).length;
    const volumesRead = site.heroStats.find((stat) => stat.label === 'Volumes Read')?.num;
    assert.equal(volumesRead, String(completed));
  });

  test('upcomingBook is either null or a complete announcement', () => {
    if (upcomingBook === null) {
      return;
    }
    assert.ok(upcomingBook.number);
    assert.ok(upcomingBook.title);
    assert.ok(upcomingBook.author);
    assert.ok(upcomingBook.startDate);
  });

  test('Signals & Levers is the current selection with its reading schedule', () => {
    assert.equal(upcomingBook, null);
    assert.equal(currentBook.number, 'XIX');
    assert.equal(
      currentBook.title,
      'Signals & Levers: Systems Thinking Tools to Unblock Software Delivery',
    );
    assert.equal(currentBook.author, 'Elisabeth Hendrickson & Joel Tosi');
    assert.equal(currentBook.status, 'Currently reading');
    assert.equal(currentBook.season, 'winter 2027');
    assert.equal(currentBook.schedule.length, 8);
    assert.deepEqual(
      currentBook.schedule.map((row) => ({
        week: row.week,
        date: row.date,
        chapters: row.chapters,
        break: row.break ?? false,
      })),
      [
        { week: 'Week 1', date: 'Jan 8', chapters: 'Chapters 1–2', break: false },
        { week: 'Week 2', date: 'Jan 15', chapters: 'Chapters 3–4', break: false },
        { week: 'Week 3', date: 'Jan 22', chapters: 'Chapters 5–6', break: false },
        { week: 'Week 4', date: 'Jan 29', chapters: 'Chapters 7–8', break: false },
        {
          week: 'Week 5',
          date: 'Feb 5',
          chapters: 'Chapters 9–11 (end of Part 3)',
          break: false,
        },
        {
          week: 'Week 6',
          date: 'Feb 12',
          chapters: 'Chapters 12–14 (end of Part 4)',
          break: false,
        },
        { week: '—', date: 'Feb 19', chapters: 'No meeting · Holiday week', break: true },
        { week: 'Week 7', date: 'Feb 26', chapters: 'Author Week', break: false },
      ],
    );
    assert.equal(
      currentBook.schedule.some((row) => /50 pages/i.test(row.chapters)),
      false,
    );
  });
});
