/**
 * Proves the core requirement: when many users hit the SAME slot at the same
 * instant, exactly one booking succeeds and the rest are cleanly rejected.
 *
 * Uses an in-memory MongoDB *replica set* so transactions work without any
 * external database. No Atlas connection needed to run this test.
 */
import { jest } from '@jest/globals';
import mongoose from 'mongoose';
import { MongoMemoryReplSet } from 'mongodb-memory-server';

let replSet;

beforeAll(async () => {
  jest.setTimeout(60000);
  replSet = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
  process.env.MONGODB_URI = replSet.getUri();
  process.env.JWT_SECRET = 'test_secret_value_long_enough';
  process.env.NODE_ENV = 'test';
  await mongoose.connect(process.env.MONGODB_URI);
});

afterAll(async () => {
  await mongoose.disconnect();
  if (replSet) await replSet.stop();
});

describe('concurrent booking of a single slot', () => {
  test('exactly one of many concurrent requests wins', async () => {
    const { Slot } = await import('../src/models/Slot.js');
    const { User } = await import('../src/models/User.js');
    const { appointmentService } = await import('../src/services/appointment.service.js');

    // Ensure indexes are built before the race (unique indexes are the backstop).
    await Promise.all([Slot.syncIndexes(), (await import('../src/models/Appointment.js')).Appointment.syncIndexes()]);

    const day = new Date();
    day.setUTCDate(day.getUTCDate() + 1);
    day.setUTCHours(0, 0, 0, 0);
    const startTime = new Date(day);
    startTime.setUTCHours(10, 0, 0, 0);
    const endTime = new Date(day);
    endTime.setUTCHours(11, 0, 0, 0);

    const slot = await Slot.create({ date: day, startTime, endTime, status: 'available' });

    // 10 different users all attempt the same slot simultaneously.
    const users = await User.create(
      Array.from({ length: 10 }, (_, i) => ({
        name: `User ${i}`,
        email: `user${i}@test.com`,
        password: 'password123',
      }))
    );

    const results = await Promise.allSettled(
      users.map((u) => appointmentService.book(u._id, slot._id.toString()))
    );

    const succeeded = results.filter((r) => r.status === 'fulfilled');
    const failed = results.filter((r) => r.status === 'rejected');

    expect(succeeded).toHaveLength(1);
    expect(failed).toHaveLength(9);

    // Slot ended up booked exactly once.
    const refreshed = await Slot.findById(slot._id);
    expect(refreshed.status).toBe('booked');

    // Every loser got a 409 conflict, not a 500.
    for (const f of failed) {
      expect(f.reason.statusCode).toBe(409);
    }
  });
});
