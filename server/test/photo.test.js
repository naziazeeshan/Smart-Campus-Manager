import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkPhoto } from '../utils/photo.js';

const GOOD = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQ';

test('checkPhoto accepts a small JPEG/PNG/WebP data URL and ignores a missing photo', () => {
  assert.doesNotThrow(() => checkPhoto({ photo: GOOD }));
  assert.doesNotThrow(() => checkPhoto({ photo: 'data:image/png;base64,iVBORw0KGgo=' }));
  assert.doesNotThrow(() => checkPhoto({}));
  assert.doesNotThrow(() => checkPhoto({ photo: undefined }));
});

test('checkPhoto rejects non-images, scripts and oversized photos', () => {
  assert.throws(() => checkPhoto({ photo: 'https://example.com/a.jpg' }), /JPG, PNG or WebP/);
  assert.throws(() => checkPhoto({ photo: 'data:text/html;base64,PHNjcmlwdD4=' }), /JPG, PNG or WebP/);
  assert.throws(() => checkPhoto({ photo: 'data:image/svg+xml;base64,PHN2Zz4=' }), /JPG, PNG or WebP/);
  assert.throws(() => checkPhoto({ photo: 12345 }), /JPG, PNG or WebP/);
  assert.throws(() => checkPhoto({ photo: `data:image/jpeg;base64,${'A'.repeat(70000)}` }), /too large/);
});
