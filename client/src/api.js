const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/+$/, '');

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export function getBookings({ search = '', status = '', sort = '-createdAt' } = {}) {
  const params = new URLSearchParams();
  if (search.trim()) params.set('search', search.trim());
  if (status) params.set('status', status);
  if (sort) params.set('sort', sort);
  const query = params.toString();
  return request(`/api/bookings${query ? `?${query}` : ''}`);
}

export function createBooking(payload) {
  return request('/api/bookings', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function getBookingById(id) {
  return request(`/api/bookings/${encodeURIComponent(id)}`);
}

export function advanceBooking(id, payload = {}) {
  return request(`/api/bookings/${encodeURIComponent(id)}/advance`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function getNotifications(bookingId = '') {
  const params = new URLSearchParams();
  if (bookingId.trim()) params.set('bookingId', bookingId.trim());
  const query = params.toString();
  return request(`/api/notifications${query ? `?${query}` : ''}`);
}

export function seedBookings() {
  return request('/api/seed', { method: 'POST' });
}
