-- Unilateral catalog flag; optional left/right side on performed sets.

ALTER TABLE exercises ADD COLUMN unilateral INTEGER NOT NULL DEFAULT 0
    CHECK (unilateral IN (0, 1));

ALTER TABLE sets ADD COLUMN side TEXT NULL
    CHECK (side IS NULL OR side IN ('left', 'right'));
