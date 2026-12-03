import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { renderTemplate, TEMPLATES } from '../templates.js';

describe('renderTemplate', () => {
  const sampleData = {
    devoteeName: 'Aarav Sharma',
    bookingId: 'AS-1001',
    pujaName: 'Rudrabhishek Puja',
    videoUrl: 'https://cdn.example.com/AS-1001.mp4',
  };

  it('renders Booking Confirmed template', () => {
    const msg = renderTemplate('Booking Confirmed', sampleData);
    assert.equal(
      msg,
      'Namaste Aarav Sharma, your booking AS-1001 for Rudrabhishek Puja is confirmed. We will keep you updated.'
    );
  });

  it('renders Puja Started template', () => {
    const msg = renderTemplate('Puja Started', sampleData);
    assert.equal(
      msg,
      'Namaste Aarav Sharma, your Rudrabhishek Puja (booking AS-1001) has started.'
    );
  });

  it('renders Puja Completed template', () => {
    const msg = renderTemplate('Puja Completed', sampleData);
    assert.equal(
      msg,
      'Namaste Aarav Sharma, your Rudrabhishek Puja (booking AS-1001) is completed. Blessings to you and your family.'
    );
  });

  it('renders Video Available template with videoUrl', () => {
    const msg = renderTemplate('Video Available', sampleData);
    assert.equal(
      msg,
      'Namaste Aarav Sharma, the video of your Rudrabhishek Puja (booking AS-1001) is ready: https://cdn.example.com/AS-1001.mp4'
    );
  });

  it('replaces missing placeholders with empty string', () => {
    const msg = renderTemplate('Puja Started', { devoteeName: 'Meera' });
    assert.equal(msg, 'Namaste Meera, your  (booking ) has started.');
  });

  it('throws for an unknown status', () => {
    assert.throws(
      () => renderTemplate('Unknown Stage', sampleData),
      /No notification template found/i
    );
  });

  it('exposes all 4 templates', () => {
    assert.deepEqual(Object.keys(TEMPLATES), [
      'Booking Confirmed',
      'Puja Started',
      'Puja Completed',
      'Video Available',
    ]);
  });
});
