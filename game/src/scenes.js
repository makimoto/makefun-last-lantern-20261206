// Scene tables for The Last Lantern: for each room, where Pip starts and
// every hotspot's rectangle, marker point, walk-to point and caption side.
// The verb here is only the default presentation; puzzles.describe() may
// refine it from game state (an opened drawer is no longer "Locked").
// Exits say "Go", never "Use": leaving a room is not using an object.

export const SCENES = {
  room: {
    title: 'Lamp Room',
    art: 'lamp-room',
    start: [493, 551, 1],
    entrance: [1111, 532, -1],
    hotspots: {
      fireplace: {
        name: 'Fireplace Tea', verb: 'Take', rect: [30, 264, 204, 184],
        mark: [201, 414], walk: [219, 511, -1], caption: 'below',
      },
      portrait: {
        name: 'Portrait', verb: 'Look', rect: [240, 128, 139, 159],
        mark: [254, 203], walk: [373, 509, -1], caption: 'left',
      },
      drawer: {
        name: 'Locked Drawer', verb: 'Use', rect: [242, 319, 174, 142],
        mark: [338, 365], walk: [377, 516, -1], caption: 'below',
      },
      lamp: {
        name: 'Oil Lamp', verb: 'Use', rect: [448, 81, 290, 431],
        mark: [639, 250], walk: [527, 537, 1], caption: 'right',
      },
      nona: {
        name: 'Nona', verb: 'Talk', rect: [759, 308, 139, 176],
        mark: [866, 392], walk: [751, 526, 1], caption: 'left',
      },
      jetty: {
        name: 'To the Jetty', verb: 'Go', rect: [1093, 145, 107, 350],
        mark: [1145, 444], walk: [1144, 525, 1], caption: 'left', exit: 'jetty',
      },
    },
  },
  jetty: {
    title: 'The Jetty',
    art: 'jetty',
    entrance: [150, 521, 1],
    hotspots: {
      room: {
        name: 'To the Lamp Room', verb: 'Go', rect: [0, 211, 205, 264],
        mark: [105, 424], walk: [120, 514, -1], caption: 'right', exit: 'room',
      },
      barrel: {
        name: 'Oil Barrel', verb: 'Take', rect: [205, 299, 159, 168],
        mark: [294, 369], walk: [356, 517, -1], caption: 'right',
      },
      cat: {
        name: 'Harbour Cat', verb: 'Look', rect: [935, 345, 132, 78],
        mark: [998, 376], walk: [999, 519, 1], caption: 'left',
      },
      radio: {
        name: 'Radio Hut', verb: 'Look', rect: [861, 137, 339, 201],
        mark: [1092, 257], walk: [1063, 522, 1], caption: 'below',
      },
    },
  },
};
