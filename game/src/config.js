// Shared stage geometry and pacing for The Last Lantern.
// The canvas is a fixed 1200x600 stage; every other module works in these
// coordinates and the page scales the stage with container queries.

export const STAGE_WIDTH = 1200;
export const STAGE_HEIGHT = 600;

// Pip crosses a room quickly: this speed (px per ms, with the depth squash
// applied in walk.js) plus a hard cap keep any single walk snappy, so a
// click is answered by an arrival well inside a second.
export const WALK_SPEED = 0.87;
export const MAX_WALK_MS = 760;

// How long a pickup banner ("Full Oil Can acquired") stays on screen.
export const PICKUP_BANNER_MS = 2800;
