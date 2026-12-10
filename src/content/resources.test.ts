import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { filterResources, permittedFiles, resources } from './resources';

describe('resource library', () => {
  test("book browsing returns the Leader's Handbook pairing", () => {
    const result = filterResources(resources, { book: 'new-economics' });
    assert.equal(
      result.some((resource) => resource.title === 'Abandon Performance Appraisals'),
      true,
    );
    assert.equal(
      result.some((resource) => resource.title === 'Basic Principles of Effectiveness'),
      false,
    );
  });

  test('topic browsing returns only matching resources', () => {
    const result = filterResources(resources, { topic: 'Leadership & culture' });
    assert.ok(result.length > 0);
    assert.equal(
      result.every((resource) => resource.topics.includes('Leadership & culture')),
      true,
    );
    assert.equal(
      result.some((resource) => resource.title === 'The Germ Theory of Management'),
      false,
    );
  });

  test('book and topic filters combine with search', () => {
    assert.deepEqual(
      filterResources(resources, {
        book: 'new-economics',
        topic: 'Leadership & culture',
        q: 'abandon',
      }).map((resource) => resource.title),
      ['Abandon Performance Appraisals'],
    );
  });

  test("the Leader's Handbook review is a permitted article for that book", () => {
    const review = resources.find((resource) => resource.id === 'leaders-handbook-review');
    assert.ok(review);
    assert.equal(review.bookIds.includes('leaders-handbook'), true);
    assert.equal(
      filterResources(resources, { book: 'leaders-handbook' }).some(
        (resource) => resource.id === 'leaders-handbook-review',
      ),
      true,
    );
    assert.deepEqual(
      permittedFiles(review).map((file) => file.url),
      [
        'https://testandanalysis.home.blog/2026/12/08/a-workbook-for-leaders-in-test-and-quality-a-review-of-the-leaders-handbook-by-peter-r-scholtes/',
      ],
    );
  });
});
