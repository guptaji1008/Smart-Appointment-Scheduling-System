// Seeds a few days of hourly appointment slots. Run with: npm run seed
import mongoose from 'mongoose';
import { connectDB, disconnectDB } from './config/db.js';
import { Slot } from './models/Slot.js';

function startOfUtcDay(date) {
  const d = new Date(date);
  d.setUTCHours(0, 0, 0, 0);
  return d;
}

async function seed() {
  await connectDB();
  await Slot.deleteMany({});

  const slots = [];
  const today = startOfUtcDay(new Date());

  // Next 5 days, hourly slots from 09:00 to 17:00 UTC.
  for (let dayOffset = 1; dayOffset <= 5; dayOffset += 1) {
    const day = new Date(today);
    day.setUTCDate(day.getUTCDate() + dayOffset);

    for (let hour = 9; hour < 17; hour += 1) {
      const startTime = new Date(day);
      startTime.setUTCHours(hour, 0, 0, 0);
      const endTime = new Date(startTime);
      endTime.setUTCHours(hour + 1, 0, 0, 0);

      slots.push({ date: day, startTime, endTime, status: 'available' });
    }
  }

  await Slot.insertMany(slots);
  console.log(`Seeded ${slots.length} slots across 5 days`);

  await disconnectDB();
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
