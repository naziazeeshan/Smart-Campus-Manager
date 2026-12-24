import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gradeFor, summarizeResults } from '../utils/grade.js';

test('gradeFor maps percentages to grades at the boundaries', () => {
  assert.deepEqual(gradeFor(100), { grade: 'A+', gradePoint: 4.0 });
  assert.equal(gradeFor(90).grade, 'A+');
  assert.equal(gradeFor(89.9).grade, 'A');
  assert.equal(gradeFor(80).grade, 'A');
  assert.equal(gradeFor(79.9).grade, 'B');
  assert.equal(gradeFor(70).grade, 'B');
  assert.equal(gradeFor(60).grade, 'C');
  assert.equal(gradeFor(50).grade, 'D');
  assert.deepEqual(gradeFor(49.9), { grade: 'F', gradePoint: 0.0 });
  assert.equal(gradeFor(0).gradePoint, 0);
});

test('summarizeResults handles an empty list', () => {
  assert.deepEqual(summarizeResults([]), { totalExams: 0, averagePercentage: null, gpa: null, passed: 0, failed: 0 });
});

test('summarizeResults weights GPA by credit hours and counts pass/fail', () => {
  const results = [
    { marksObtained: 90, percentage: 90, gradePoint: 4.0, exam: { passingMarks: 40, subject: { creditHours: 4 } } },
    { marksObtained: 30, percentage: 30, gradePoint: 0.0, exam: { passingMarks: 40, subject: { creditHours: 2 } } },
    { marksObtained: 70, percentage: 70, gradePoint: 3.0, exam: { passingMarks: 40 } }, // no subject -> 1 credit
  ];
  const s = summarizeResults(results);
  assert.equal(s.totalExams, 3);
  assert.equal(s.passed, 2);
  assert.equal(s.failed, 1);
  assert.equal(s.averagePercentage, 63.3);
  assert.equal(s.gpa, 2.71); // (4*4 + 0*2 + 3*1) / 7
});

test('summarizeResults ignores results whose exam was removed', () => {
  const s = summarizeResults([{ marksObtained: 50, percentage: 50, gradePoint: 1, exam: null }]);
  assert.equal(s.totalExams, 0);
});
