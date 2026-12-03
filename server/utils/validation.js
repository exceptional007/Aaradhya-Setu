import mongoose from 'mongoose';

export function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function buildBookingLookupQuery(id) {
  if (mongoose.isValidObjectId(id)) {
    return { $or: [{ _id: id }, { bookingId: id }] };
  }
  return { bookingId: id };
}

export function validateCreateBookingInput(body) {
  const errors = [];

  const devoteeName = typeof body?.devoteeName === 'string' ? body.devoteeName.trim() : '';
  const phone = typeof body?.phone === 'string' ? body.phone.trim() : '';
  const pujaName = typeof body?.pujaName === 'string' ? body.pujaName.trim() : '';
  const bookingId = typeof body?.bookingId === 'string' ? body.bookingId.trim() : '';
  const pujaDateRaw = body?.pujaDate;
  const amountRaw = body?.amount;

  if (!devoteeName) errors.push('devoteeName is required');
  if (!phone) errors.push('phone is required');
  if (!pujaName) errors.push('pujaName is required');

  const pujaDate = new Date(pujaDateRaw);
  if (!pujaDateRaw || Number.isNaN(pujaDate.getTime())) {
    errors.push('pujaDate must be a valid date');
  }

  const amount = Number(amountRaw);
  if (amountRaw === undefined || amountRaw === null || amountRaw === '' || !Number.isFinite(amount) || amount < 0) {
    errors.push('amount must be a non-negative number');
  }

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    data: {
      ...(bookingId ? { bookingId } : {}),
      devoteeName,
      phone,
      pujaName,
      pujaDate,
      amount,
    },
  };
}
