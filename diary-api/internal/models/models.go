package models

// User is the public account projection (never includes password hash).
type User struct {
	ID        string `json:"id"`
	Email     string `json:"email"`
	CreatedAt string `json:"createdAt"`
}

// Exercise kinds (catalog).
const (
	ExerciseKindReps = "reps"
	ExerciseKindHold = "hold"
)

// Performed set sides (unilateral logging).
const (
	SetSideLeft  = "left"
	SetSideRight = "right"
)

// Exercise is a catalog movement the user can log.
type Exercise struct {
	ID             string            `json:"id"`
	Name           string            `json:"name"`
	MuscleGroup    string            `json:"muscleGroup"`
	Kind           string            `json:"kind"` // reps | hold
	SupportsAssist bool              `json:"supportsAssist"`
	Unilateral     bool              `json:"unilateral"`
	ProtocolID     string            `json:"protocolId,omitempty"`
	CreatedAt      string            `json:"createdAt"`
	Target         *ExerciseTarget   `json:"target,omitempty"`
	Protocol       *IntervalProtocol `json:"protocol,omitempty"`
}

// IntervalProtocol is a saved Tabata / interval template.
type IntervalProtocol struct {
	ID          string `json:"id"`
	Name        string `json:"name"`
	PrepareSec  int    `json:"prepareSec"` // countdown before first work
	WorkSec     int    `json:"workSec"`
	RestSec     int    `json:"restSec"`
	WarmupExtra bool   `json:"warmupExtra"` // rounds = sets + 1 when true
	CreatedAt   string `json:"createdAt"`
}

// ExerciseTarget is the current goal for an exercise.
type ExerciseTarget struct {
	ExerciseID string  `json:"exerciseId"`
	TargetSets int     `json:"sets"`
	TargetReps int     `json:"reps"`    // used when kind=reps
	HoldSec    int     `json:"holdSec"` // used when kind=hold (seconds per set)
	WeightKg   float64 `json:"weightKg"`
	AssistKg   float64 `json:"assistKg"` // 0 when unused; only meaningful if exercise.supportsAssist
}

// StatsPeriod is the query window for exercise history charts.
const (
	StatsPeriod30d = "30d"
	StatsPeriodAll = "all"
)

// ExerciseStatsPoint is one gym visit where the exercise was logged.
type ExerciseStatsPoint struct {
	SessionID       string `json:"sessionId"`
	PerformedAt     string `json:"performedAt"`
	IsDeload        bool   `json:"isDeload"`
	SetsCount       int    `json:"setsCount"`
	Volume          int    `json:"volume"`          // reps: Σ reps; hold: Σ durationSec (all sides)
	VolumeLeft      int    `json:"volumeLeft"`      // Σ for side=left
	VolumeRight     int    `json:"volumeRight"`     // Σ for side=right
	VolumeUndivided int    `json:"volumeUndivided"` // Σ for sets with no side
	TargetVolume    *int   `json:"targetVolume"`    // snapshot sets×reps or sets×holdSec (per side)
}

// ExerciseStatsSummary aggregates points in the selected period.
type ExerciseStatsSummary struct {
	SessionCount int     `json:"sessionCount"`
	AvgSets      float64 `json:"avgSets"`
	TotalVolume  int     `json:"totalVolume"`
}

// ExerciseStats is the response for GET /v1/exercises/{id}/stats.
type ExerciseStats struct {
	ExerciseID          string               `json:"exerciseId"`
	Kind                string               `json:"kind"`
	Period              string               `json:"period"`
	CurrentTargetVolume *int                 `json:"currentTargetVolume"`
	Summary             ExerciseStatsSummary `json:"summary"`
	Points              []ExerciseStatsPoint `json:"points"`
}

// WorkoutSession is one gym visit / training day.
type WorkoutSession struct {
	ID            string                   `json:"id"`
	PerformedAt   string                   `json:"performedAt"`
	StartedAt     string                   `json:"startedAt,omitempty"`
	DurationSec   int                      `json:"durationSec"`
	IsDeload      bool                     `json:"isDeload"`
	WorkoutPlanID string                   `json:"workoutPlanId,omitempty"`
	CycleID       string                   `json:"cycleId,omitempty"`
	CycleName     string                   `json:"cycleName,omitempty"`
	CycleStep     int                      `json:"cycleStep,omitempty"`
	CreatedAt     string                   `json:"createdAt"`
	Exercises     []WorkoutSessionExercise `json:"exercises,omitempty"`
}

// Cycle is a named sequential track of session templates (e.g. "Дом", "Улица").
type Cycle struct {
	ID          string      `json:"id"`
	Name        string      `json:"name"`
	CurrentStep int         `json:"currentStep"` // 1-based; currentStep > len(steps) means completed
	Completed   bool        `json:"completed"`   // true when all steps finished
	OnHome      bool        `json:"onHome"`      // shown on the home screen
	CreatedAt   string      `json:"createdAt"`
	Steps       []CycleStep `json:"steps"`
}

// CycleStep is one slot in a training cycle.
type CycleStep struct {
	ID                   string `json:"id"`
	CycleID              string `json:"cycleId"`
	Position             int    `json:"position"`
	WorkoutPlanID        string `json:"workoutPlanId"`
	WorkoutPlanName      string `json:"workoutPlanName,omitempty"`
	CompletedSessionID   string `json:"completedSessionId,omitempty"`
	CompletedPerformedAt string `json:"completedPerformedAt,omitempty"`
}

// WorkoutSessionExercise is one exercise block inside a workout session.
type WorkoutSessionExercise struct {
	ID               string          `json:"id"`
	WorkoutSessionID string          `json:"workoutSessionId"`
	ExerciseID       string          `json:"exerciseId"`
	Position         int             `json:"position"`
	ExerciseName     string          `json:"exerciseName,omitempty"`
	Kind             string          `json:"kind,omitempty"` // reps | hold
	SupportsAssist   bool            `json:"supportsAssist,omitempty"`
	Unilateral       bool            `json:"unilateral,omitempty"`
	Target           *ExerciseTarget `json:"target,omitempty"` // goal snapshotted at save time
	Sets             []Set           `json:"sets,omitempty"`
}

// WorkoutSessionSummary is a lightweight row for diary list/calendar views.
type WorkoutSessionSummary struct {
	ID            string   `json:"id"`
	PerformedAt   string   `json:"performedAt"`
	DurationSec   int      `json:"durationSec"`
	IsDeload      bool     `json:"isDeload"`
	CreatedAt     string   `json:"createdAt"`
	ExerciseCount int      `json:"exerciseCount"`
	ExerciseNames []string `json:"exerciseNames"`
	CycleID       string   `json:"cycleId,omitempty"`
	CycleName     string   `json:"cycleName,omitempty"`
	CycleStep     int      `json:"cycleStep,omitempty"`
}

// Set is one performed set.
type Set struct {
	ID                       string  `json:"id"`
	WorkoutSessionExerciseID string  `json:"workoutSessionExerciseId"`
	SetNumber                int     `json:"setNumber"`
	Reps                     int     `json:"reps"`
	DurationSec              int     `json:"durationSec"` // used when kind=hold
	WeightKg                 float64 `json:"weightKg"`
	AssistKg                 float64 `json:"assistKg"`       // 0 when unused
	Side                     string  `json:"side,omitempty"` // left | right; empty = undivided
}

// WorkoutPlan is a saved workout template (stack of exercises).
type WorkoutPlan struct {
	ID        string                `json:"id"`
	Name      string                `json:"name"`
	CreatedAt string                `json:"createdAt"`
	Exercises []WorkoutPlanExercise `json:"exercises,omitempty"`
}

// WorkoutPlanExercise is one exercise slot in a plan.
type WorkoutPlanExercise struct {
	ID            string `json:"id"`
	WorkoutPlanID string `json:"workoutPlanId"`
	ExerciseID    string `json:"exerciseId"`
	Position      int    `json:"position"`
	ExerciseName  string `json:"exerciseName,omitempty"`
}
