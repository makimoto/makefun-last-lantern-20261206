// The puzzle chain and what every hotspot does. The chain is strictly
// causal — nothing can be brute-forced or skipped: the drawer needs the
// key, the barrel needs the empty can, the wick needs the scissors, the
// tank needs the full can, and the lamp lights only with Nona's
// matches, which she hands over once the wick is trimmed and the tank
// is full. Clicking the lamp before then names exactly what is missing,
// in words that match what Pip actually holds at that moment.

export function createPuzzles(story, inventory) {
  const F = { drawerOpen: false, teaServed: false, wickTrimmed: false, tankFilled: false };

  function pipLines(line) {
    story.say('Pip', line);
    return { sound: 'look' };
  }

  function pipTakes(item, line) {
    story.say('Pip', line);
    return { sound: 'take', item };
  }

  // Guidance for an unprepared lamp click, phrased from the inventory
  // Pip really has: he is never told to use scissors he has not found,
  // and once Nona has given him the matches the guidance points at the
  // lamp itself rather than back at Nona.
  function missingWork() {
    if (story.matchesGiven) return 'The matches are in my pocket. Strike one at the lamp.';
    const wickPart = inventory.has('scissors')
      ? 'trim the burnt wick'
      : 'find the drawer scissors for the burnt wick';
    const oilPart = inventory.has('oil') ? 'pour in the oil' : 'bring oil from the jetty';
    if (!F.wickTrimmed && !F.tankFilled) return 'The lamp needs work: ' + wickPart + ', and ' + oilPart + '.';
    if (!F.wickTrimmed) {
      return inventory.has('scissors')
        ? 'The oil is in. Use the scissors to trim the burnt wick.'
        : 'The oil is in. Find the drawer scissors for the burnt wick.';
    }
    if (!F.tankFilled) return 'The wick is trimmed. Now ' + oilPart + '.';
    return 'Fresh wick, full tank. Nona has the matches.';
  }

  function readyLine() {
    return 'Fresh wick, full tank. Time to ask Nona for the matches.';
  }

  const HANDLERS = {
    portrait() {
      story.seePortrait();
      return pipLines("Dad looks as if he's still listening for the ferry.");
    },

    drawer(item) {
      if (F.drawerOpen) return pipLines("The drawer is open. I've got the wick scissors.");
      if (item !== 'key') return pipLines("It's locked. The brass key from Nona's apron should fit.");
      F.drawerOpen = true;
      inventory.replace('key');
      inventory.add('scissors');
      story.findScissors();
      return pipTakes('scissors', "Nona's key fits. These scissors are for trimming the lamp's wick.");
    },

    fireplace() {
      if (F.teaServed) return pipLines('The rest can stay warm by the fire.');
      if (inventory.has('tea')) return pipLines('A cup of hot tea for Nona.');
      inventory.add('tea');
      return pipTakes('tea', "The tea's still hot. I'll take Nona a cup.");
    },

    lamp(item) {
      if (item === 'matches' && story.matchesGiven) {
        if (F.wickTrimmed && F.tankFilled) {
          // A single match is struck; the box stays in Pip's pocket, so
          // the finale's inventory still shows it — the story's key item
          // must not silently vanish at its climax.
          inventory.clear('matches');
          story.lightTheLamp();
          return { sound: 'light' };
        }
        return pipLines(missingWork());
      }
      if (item === 'scissors' && !F.wickTrimmed) {
        F.wickTrimmed = true;
        inventory.clear(item);
        story.say('Pip', F.tankFilled ? readyLine() : 'The burnt wick is trimmed. Now the lamp needs oil.');
        return { sound: 'use' };
      }
      if (item === 'oil' && !F.tankFilled) {
        F.tankFilled = true;
        inventory.replace('oil', 'can');
        story.say('Pip', F.wickTrimmed ? readyLine() : 'The tank is full. The wick still needs trimming.');
        return { sound: 'use' };
      }
      return pipLines(missingWork());
    },

    nona(item) {
      if (item === 'tea') {
        inventory.replace('tea');
        F.teaServed = true;
        story.serveTea();
        return { sound: 'talk' };
      }
      const outcome = story.talk(F.wickTrimmed && F.tankFilled, missingWork(), F.drawerOpen);
      if (outcome === 'matches') {
        inventory.add('matches');
        return { sound: 'talk', item: 'matches' };
      }
      return { sound: outcome };
    },

    barrel() {
      if (F.tankFilled) return pipLines('The lamp has all the oil it needs.');
      if (!inventory.has('can')) return pipLines('The oil can is already full.');
      inventory.replace('can', 'oil');
      story.findOil();
      return pipTakes('oil', 'The can is full. This will carry the lamp through dawn.');
    },

    cat() {
      return pipLines("She's dreaming of a ferry that brings fish.");
    },

    radio() {
      story.say('Radio', 'Dawn ferry to lighthouse. Rounding the point soon. Standing by.');
      return { sound: 'look' };
    },
  };

  // How a hotspot presents itself right now. Verb and name follow the
  // state (render.js adds the selected item to the hover tag on top).
  function describe(id, spot) {
    if (id === 'drawer' && F.drawerOpen) return { name: 'Drawer', verb: 'Look' };
    if (id === 'barrel' && (!inventory.has('can') || F.tankFilled)) return { name: spot.name, verb: 'Look' };
    if (id === 'fireplace' && (F.teaServed || inventory.has('tea'))) return { name: 'Fireplace', verb: 'Look' };
    if (id === 'lamp' && story.matchesGiven && inventory.has('matches')) return { name: spot.name, verb: 'Use' };
    if (id === 'nona' && inventory.selected === 'tea') return { name: spot.name, verb: 'Use' };
    return { name: spot.name, verb: spot.verb };
  }

  return {
    get trimmed() { return F.wickTrimmed; },
    get filled() { return F.tankFilled; },
    get drawerOpen() { return F.drawerOpen; },
    describe,
    interact(id, requestedItem) {
      const held = inventory.has(requestedItem) ? requestedItem : null;
      return HANDLERS[id](held);
    },
  };
}
