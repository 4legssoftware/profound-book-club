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

  test('Signals & Levers and Leader\'s Handbook both include Tribus-related resources', () => {
    const expectedIds = [
      'germ-theory-of-management',
      'continuum-for-transformation-of-teams',
    ];

    for (const book of ['signals-and-levers', 'leaders-handbook'] as const) {
      const ids = filterResources(resources, { book }).map((resource) => resource.id);
      for (const id of expectedIds) {
        assert.equal(ids.includes(id), true, `${id} should be related to ${book}`);
      }
    }

    const continuum = resources.find(
      (resource) => resource.id === 'continuum-for-transformation-of-teams',
    );
    assert.ok(continuum);
    assert.equal(continuum.attribution, 'Dennis Sergent · The Sergent Results Group');
    assert.deepEqual(
      permittedFiles(continuum).map((file) => file.url),
      ['/resource-files/continuum-for-transformation-of-teams.pdf'],
    );
  });
});
