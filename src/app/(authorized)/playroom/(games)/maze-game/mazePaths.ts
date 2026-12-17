export type Direction = "up" | "down" | "left" | "right";

export type MazePoint = {
  // The center of the path here, in % of the maze image's width and height
  x: number;
  y: number;
  // The next point in each direction the mascot can go
  exits: Partial<Record<Direction, string>>;
};

// Every corner, fork, dead end, and item on the Easy maze: the places the mascot stops.
// Measured from MazeBg.svg (658×482).
export const easyMaze: {
  start: string;
  wholeNote: string;
  // Just above the quarter note, which blocks the path: the wrong note
  quarterNote: string;
  village: string;
  points: Record<string, MazePoint>;
} = {
  start: "o",
  wholeNote: "w",
  quarterNote: "h",
  village: "v",
  points: {
    a: { x: 12.1, y: 14.6, exits: { right: "b" } },
    b: { x: 48.5, y: 14.6, exits: { left: "a", down: "c" } },
    c: { x: 48.5, y: 32.3, exits: { up: "b", right: "d" } },
    d: { x: 87.1, y: 32.3, exits: { up: "f", down: "g", left: "c" } },
    e: { x: 62.1, y: 14.6, exits: { right: "f" } },
    f: { x: 87.1, y: 14.6, exits: { left: "e", down: "d" } },
    g: { x: 87.1, y: 49, exits: { up: "d", down: "h", left: "m" } },
    // Stops short of the quarter note on the corner (81.3), so the note stays in view
    h: { x: 87.1, y: 72, exits: { up: "g" } },
    i: { x: 12.1, y: 32.3, exits: { right: "w", down: "p" } },
    w: { x: 27.3, y: 32.3, exits: { left: "i", right: "j" } },
    j: { x: 33.3, y: 32.3, exits: { left: "w", down: "k" } },
    k: { x: 33.3, y: 49, exits: { up: "j", down: "l", right: "m" } },
    l: { x: 33.3, y: 64.6, exits: { up: "k", left: "q" } },
    m: { x: 71.2, y: 49, exits: { left: "k", right: "g", down: "n" } },
    n: { x: 71.2, y: 64.6, exits: { up: "m", left: "o" } },
    o: { x: 50, y: 64.6, exits: { right: "n" } },
    p: { x: 12.1, y: 49, exits: { up: "i" } },
    q: { x: 12.1, y: 64.6, exits: { right: "l", down: "r" } },
    r: { x: 12.1, y: 81.3, exits: { up: "q", right: "s" } },
    s: { x: 48.5, y: 81.3, exits: { left: "r", down: "v" } },
    v: { x: 48.5, y: 91.7, exits: { up: "s" } },
  },
};
