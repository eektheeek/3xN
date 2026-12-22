import { describe, expect, it } from 'vitest';
import {
  calcTargetVolume,
  formatExerciseStats,
  formatTargetLabel,
  formatVolumeLabel,
} from './workoutStats';

describe('calcTargetVolume', () => {
  it('multiplies sets × reps for reps kind', () => {
    expect(calcTargetVolume({ sets: 3, reps: 12, holdSec: 0 }, 'reps')).toBe(36);
  });

  it('multiplies sets × holdSec for hold kind', () => {
    expect(calcTargetVolume({ sets: 3, reps: 0, holdSec: 60 }, 'hold')).toBe(180);
  });
});

describe('formatVolumeLabel', () => {
  it('returns number string for reps', () => {
    expect(formatVolumeLabel(36, 'reps')).toBe('36');
  });

  it('formats hold seconds', () => {
    expect(formatVolumeLabel(125, 'hold')).toBe('2м 5с');
  });
});

describe('formatTargetLabel', () => {
  it('appends на сторону for unilateral reps', () => {
    expect(
      formatTargetLabel(
        { sets: 3, reps: 12, holdSec: 0, weightKg: 0, assistKg: 0 },
        { kind: 'reps', unilateral: true },
      ),
    ).toBe('3×12 на сторону');
  });

  it('appends на сторону for unilateral hold', () => {
    expect(
      formatTargetLabel(
        { sets: 3, reps: 0, holdSec: 60, weightKg: 0, assistKg: 0 },
        { kind: 'hold', unilateral: true },
      ),
    ).toBe('3×60с на сторону');
  });
});

describe('formatExerciseStats', () => {
  it('summarizes sided sets as L/R counts', () => {
    expect(
      formatExerciseStats(
        [
          { reps: 12, weightKg: 0, durationSec: 0, side: 'left' },
          { reps: 12, weightKg: 0, durationSec: 0, side: 'right' },
          { reps: 12, weightKg: 0, durationSec: 0, side: 'left' },
          { reps: 12, weightKg: 0, durationSec: 0, side: 'right' },
          { reps: 12, weightKg: 0, durationSec: 0, side: 'left' },
          { reps: 12, weightKg: 0, durationSec: 0, side: 'right' },
        ],
        { kind: 'reps' },
      ),
    ).toBe('Л 3 · П 3 · Повторов: 72');
  });
});
