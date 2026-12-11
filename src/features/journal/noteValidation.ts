import { z } from 'zod';

export const NOTE_MAX_LENGTH = 300;
export const noteSchema = z.string()
  .max(NOTE_MAX_LENGTH, `Use at most ${NOTE_MAX_LENGTH} characters for your note.`)
  .trim();
