import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import type { Exercise } from '../types';
import { defaultSetsForExercise } from './localWorkout';

function baseExercise(overrides: Partial<Exercise> = {}): Exercise {
  return {
    id: 'ex-1',
    name: 'Glute bridge',
    muscleGroup: 'glutes',
    kind: 'reps',
    supportsAssist: false,
    createdAt: '2026-09-21T00:00:00Z',
    target: { exerciseId: 'ex-1', sets: 3, reps: 12, holdSec: 0, weightKg: 0, assistKg: 0 },
    ...overrides,
  };
}

describe('defaultSetsForExercise', () => {
  it('returns N rows without side for bilateral exercises', () => {
    const rows = defaultSetsForExercise(baseExercise());
    expect(rows).toHaveLength(3);
    expect(rows.map((r) => r.side)).toEqual([undefined, undefined, undefined]);
    expect(rows.map((r) => r.setNumber)).toEqual([1, 2, 3]);
  });

  it('returns 2N rows alternating left/right for unilateral', () => {
    const rows = defaultSetsForExercise(baseExercise({ unilateral: true }));
    expect(rows).toHaveLength(6);
    expect(rows.map((r) => r.side)).toEqual(['left', 'right', 'left', 'right', 'left', 'right']);
    expect(rows.map((r) => r.setNumber)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(rows.every((r) => r.reps === 12)).toBe(true);
  });
});
