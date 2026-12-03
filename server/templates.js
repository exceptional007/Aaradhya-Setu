export const TEMPLATES = {
  'Booking Confirmed':
    'Namaste {{devoteeName}}, your booking {{bookingId}} for {{pujaName}} is confirmed. We will keep you updated.',
  'Puja Started':
    'Namaste {{devoteeName}}, your {{pujaName}} (booking {{bookingId}}) has started.',
  'Puja Completed':
    'Namaste {{devoteeName}}, your {{pujaName}} (booking {{bookingId}}) is completed. Blessings to you and your family.',
  'Video Available':
    'Namaste {{devoteeName}}, the video of your {{pujaName}} (booking {{bookingId}}) is ready: {{videoUrl}}',
};

/**
 * Pure template rendering function.
 * Replaces {{key}} placeholders with values from data.
 *
 * @param {string} status
 * @param {Record<string, unknown>} [data]
 * @returns {string}
 */
export function renderTemplate(status, data = {}) {
  const template = TEMPLATES[status];
  if (!template) {
    throw new Error(`No notification template found for status "${status}".`);
  }

  return template.replace(/\{\{(\w+)\}\}/g, (_, key) => {
    const value = data?.[key];
    return value === undefined || value === null ? '' : String(value);
  });
}
