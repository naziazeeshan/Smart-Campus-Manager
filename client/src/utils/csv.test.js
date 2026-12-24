import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseCsv, csvToObjects, STUDENT_TEMPLATE } from './csv.js';

test('parseCsv handles quotes, commas inside quotes and escaped quotes', () => {
  const rows = parseCsv('a,"b, c","say ""hi"""\n1,2,3');
  assert.deepEqual(rows, [['a', 'b, c', 'say "hi"'], ['1', '2', '3']]);
});

test('parseCsv handles Windows line endings and a BOM', () => {
  const rows = parseCsv('\uFEFFname,email\r\nAli,a@x.com\r\nSara,s@x.com\r\n');
  assert.deepEqual(rows, [['name', 'email'], ['Ali', 'a@x.com'], ['Sara', 's@x.com']]);
});

test('csvToObjects maps friendly headers and skips blank lines', () => {
  const objs = csvToObjects("Full Name,Father's Name,Class\nAli Khan,Ahmed,BSCS-1A\n\n,,\nSara,Imran,BBA-2A");
  assert.equal(objs.length, 2);
  assert.deepEqual(objs[0], { name: 'Ali Khan', fatherName: 'Ahmed', className: 'BSCS-1A' });
  assert.equal(objs[1].name, 'Sara');
});

test('csvToObjects returns nothing when there is only a header', () => {
  assert.deepEqual(csvToObjects('name,email\n'), []);
});

test('the downloadable template can be read back', () => {
  const objs = csvToObjects(STUDENT_TEMPLATE);
  assert.equal(objs.length, 1);
  assert.equal(objs[0].address, 'House 5, Street 2, Lahore');
  assert.equal(objs[0].courseCode, 'BSCS');
});
