import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { advanceWorkflow, WORKFLOW_STAGES } from '../workflow.js';

describe('WORKFLOW_STAGES', () => {
  it('defines the 4 stages in strict order', () => {
    assert.deepEqual(WORKFLOW_STAGES, [
      'Booking Confirmed',
      'Puja Started',
      'Puja Completed',
      'Video Available',
    ]);
  });
});

describe('advanceWorkflow', () => {
  it('advances from Booking Confirmed to Puja Started', () => {
    const result = advanceWorkflow('Booking Confirmed');
    assert.deepEqual(result, {
      ok: true,
      nextStatus: 'Puja Started',
    });
  });

  it('advances from Puja Started to Puja Completed', () => {
    const result = advanceWorkflow('Puja Started');
    assert.deepEqual(result, {
      ok: true,
      nextStatus: 'Puja Completed',
    });
  });

  it('rejects advancing from Puja Completed without videoUrl', () => {
    const missing = advanceWorkflow('Puja Completed');
    assert.equal(missing.ok, false);
    assert.match(missing.error, /videoUrl is required/i);

    const blank = advanceWorkflow('Puja Completed', { videoUrl: '   ' });
    assert.equal(blank.ok, false);
    assert.match(blank.error, /videoUrl is required/i);
  });

  it('advances from Puja Completed to Video Available when videoUrl is provided and trims it', () => {
    const result = advanceWorkflow('Puja Completed', {
      videoUrl: '  https://cdn.example.com/puja.mp4  ',
    });
    assert.deepEqual(result, {
      ok: true,
      nextStatus: 'Video Available',
      videoUrl: 'https://cdn.example.com/puja.mp4',
    });
  });

  it('rejects advancing past Video Available', () => {
    const result = advanceWorkflow('Video Available', {
      videoUrl: 'https://cdn.example.com/puja.mp4',
    });
    assert.equal(result.ok, false);
    assert.match(result.error, /final status/i);
  });

  it('rejects unknown status', () => {
    const result = advanceWorkflow('Cancelled');
    assert.equal(result.ok, false);
    assert.match(result.error, /Invalid current status/i);
  });
});
