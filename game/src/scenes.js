// Scene tables. Each room lists where Pip starts, where he re-enters,
// and every hotspot: its rectangle on the plate, the point its marker
// sits on, the point Pip walks to, and which side its caption hangs.
// The verb stored here is only the default presentation —
// puzzles.describe() refines it from game state, so an opened drawer
// stops calling itself Locked. Exits say "Go", never "Use": leaving a
// room is not using an object.

function spot(name, verb, rect, mark, walk, caption, exit) {
  const entry = { name, verb, rect, mark, walk, caption };
  if (exit) entry.exit = exit;
  return entry;
}

export const SCENES = {
  room: {
    title: 'Lamp Room',
    art: 'lamp-room',
    start: [493, 551, 1],
    entrance: [1111, 532, -1],
    hotspots: {
      fireplace: spot('Fireplace Tea', 'Take', [30, 264, 204, 184], [201, 414], [219, 511, -1], 'below'),
      portrait: spot('Portrait', 'Look', [240, 128, 139, 159], [254, 203], [373, 509, -1], 'left'),
      drawer: spot('Locked Drawer', 'Use', [242, 319, 174, 142], [338, 365], [377, 516, -1], 'below'),
      lamp: spot('Oil Lamp', 'Use', [448, 81, 290, 431], [639, 250], [527, 537, 1], 'right'),
      nona: spot('Nona', 'Talk', [759, 308, 139, 176], [866, 392], [751, 526, 1], 'left'),
      jetty: spot('To the Jetty', 'Go', [1093, 145, 107, 350], [1145, 444], [1144, 525, 1], 'left', 'jetty'),
    },
  },
  jetty: {
    title: 'The Jetty',
    art: 'jetty',
    entrance: [150, 521, 1],
    hotspots: {
      room: spot('To the Lamp Room', 'Go', [0, 211, 205, 264], [105, 424], [120, 514, -1], 'right', 'room'),
      barrel: spot('Oil Barrel', 'Take', [205, 299, 159, 168], [294, 369], [356, 517, -1], 'right'),
      cat: spot('Harbour Cat', 'Look', [935, 345, 132, 78], [998, 376], [999, 519, 1], 'left'),
      radio: spot('Radio Hut', 'Look', [861, 137, 339, 201], [1092, 257], [1063, 522, 1], 'below'),
    },
  },
};
