import { z } from 'zod';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid id');

export const bookSchema = z.object({
  body: z.object({
    slotId: objectId,
  }),
});

export const cancelSchema = z.object({
  params: z.object({
    id: objectId,
  }),
});

export const listSlotsSchema = z.object({
  query: z.object({
    date: z.string().optional(),
    status: z.enum(['available', 'booked']).optional(),
    page: z.coerce.number().int().positive().optional(),
    limit: z.coerce.number().int().positive().max(100).optional(),
  }),
});
