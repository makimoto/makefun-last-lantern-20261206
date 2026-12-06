// Stage geometry and pacing shared by every module. The stage is a
// fixed 1200x600 canvas; all coordinates in the game are expressed in
// that space and the page scales the whole stage to fit its frame.

export const STAGE_WIDTH = 1200;
export const STAGE_HEIGHT = 600;

// Walking pace, in stage pixels per millisecond before the depth
// squash walk.js applies. Together with the cap below it keeps any
// single crossing well inside a second, so a click is answered by an
// arrival, not by a wait.
export const WALK_SPEED = 0.87;
export const MAX_WALK_MS = 760;

// Milliseconds a pickup banner ("Full Oil Can acquired") stays up.
export const PICKUP_BANNER_MS = 2800;
