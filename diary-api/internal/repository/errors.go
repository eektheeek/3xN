package repository

import "errors"

// ErrNotFound indicates that the requested entity does not exist.
var ErrNotFound = errors.New("not found")

// ErrConflict indicates a uniqueness clash (e.g. email already registered).
var ErrConflict = errors.New("conflict")

// ErrInvalidPeriod indicates an unsupported stats period query value.
var ErrInvalidPeriod = errors.New("invalid period")

// ErrInvalidSet indicates a set payload that failed validation (e.g. missing side).
var ErrInvalidSet = errors.New("invalid set")
