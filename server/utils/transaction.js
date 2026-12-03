import mongoose from 'mongoose';

/**
 * Runs an operation inside a MongoDB transaction when connected to a replica set.
 * Falls back to non-transactional execution on standalone MongoDB instances.
 *
 * @param {(session: mongoose.ClientSession | null) => Promise<T>} work
 * @returns {Promise<T>}
 * @template T
 */
export async function withOptionalTransaction(work) {
  const session = await mongoose.startSession();
  try {
    let result;
    await session.withTransaction(async () => {
      result = await work(session);
    });
    return result;
  } catch (err) {
    const isStandaloneError =
      err?.code === 20 ||
      err?.codeName === 'IllegalOperation' ||
      /Transaction numbers are only allowed on a replica set/i.test(err?.message || '');

    if (isStandaloneError) {
      return await work(null);
    }
    throw err;
  } finally {
    await session.endSession();
  }
}
