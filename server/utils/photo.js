import { httpError } from './helpers.js';

// Photos are resized in the browser to ~160px and stored as a small data URL
export function checkPhoto(body) {
  if (body.photo === undefined || body.photo === null) return;
  if (typeof body.photo !== 'string' || !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(body.photo)) {
    throw httpError(400, 'Photo must be a JPG, PNG or WebP image');
  }
  if (body.photo.length > 60000) throw httpError(400, 'Photo is too large. Please choose a smaller image.');
}
