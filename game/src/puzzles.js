// The puzzle chain and every hotspot's behaviour. The chain is strictly
// causal and cannot be brute-forced or skipped: the drawer needs the key,
// the barrel needs the empty can, the wick needs the scissors, the tank
// needs the full can, and the lamp can only be lit with Nona's matches —
// which she hands over only once the wick is trimmed and the tank full.
// Clicking the lamp at any earlier point names exactly what is missing,
// in words that match what Pip actually holds.

export function createPuzzles(story, inventory) {
  let drawerOpen = false;
  let teaServed = false;
  let wickTrimmed = false;
  let tankFilled = false;

  function pipSays(line, speaker = 'Pip') {
    story.say(speaker, line);
    return { sound: 'look' };
  }

  function pipGains(item, line) {
    story.say('Pip', line);
    return { sound: 'take', item };
  }

  // Guidance for an unprepared lamp click. Every branch is phrased from
  // the inventory Pip really has: he is never told to use scissors he
  // has not found, and once Nona has given him the matches the guidance
  // points at the lamp itself, not back at Nona.
  function whatIsMissing() {
    if (story.matchesGiven) return 'The matches are in my pocket. Strike one at the lamp.';
    const wickPart = inventory.has('scissors')
      ? 'trim the burnt wick'
      : 'find the drawer scissors for the burnt wick';
    const oilPart = inventory.has('oil') ? 'pour in the oil' : 'bring oil from the jetty';
    if (!wickTrimmed && !tankFilled) return `The lamp needs work: ${wickPart}, and ${oilPart}.`;
    if (!wickTrimmed) {
      return inventory.has('scissors')
        ? 'The oil is in. Use the scissors to trim the burnt wick.'
        : 'The oil is in. Find the drawer scissors for the burnt wick.';
    }
    if (!tankFilled) return `The wick is trimmed. Now ${oilPart}.`;
    return 'Fresh wick, full tank. Nona has the matches.';
  }

  const actions = {
    portrait() {
      story.seePortrait();
      return pipSays("Dad looks as if he's still listening for the ferry.");
    },

    drawer(item) {
      if (drawerOpen) return pipSays("The drawer is open. I've got the wick scissors.");
      if (item !== 'key') return pipSays("It's locked. The brass key from Nona's apron should fit.");
      drawerOpen = true;
      inventory.replace('key');
      inventory.add('scissors');
      story.findScissors();
      return pipGains('scissors', "Nona's key fits. These scissors are for trimming the lamp's wick.");
    },

    fireplace() {
      if (teaServed) return pipSays('The rest can stay warm by the fire.');
      if (inventory.has('tea')) return pipSays('A cup of hot tea for Nona.');
      inventory.add('tea');
      return pipGains('tea', "The tea's still hot. I'll take Nona a cup.");
    },

    lamp(item) {
      if (item === 'matches' && story.matchesGiven) {
        if (wickTrimmed && tankFilled) {
          // One match is struck; the box stays in Pip's pocket, so the
          // inventory the player sees in the finale still shows it —
          // the item must not silently vanish at the story's climax.
          inventory.clear('matches');
          story.lightTheLamp();
          return { sound: 'light' };
        }
        return pipSays(whatIsMissing());
      }
      if (item === 'scissors' && !wickTrimmed) {
        wickTrimmed = true;
        inventory.clear(item);
        story.say('Pip', tankFilled
          ? 'Fresh wick, full tank. Time to ask Nona for the matches.'
          : 'The burnt wick is trimmed. Now the lamp needs oil.');
        return { sound: 'use' };
      }
      if (item === 'oil' && !tankFilled) {
        tankFilled = true;
        inventory.replace('oil', 'can');
        story.say('Pip', wickTrimmed
          ? 'Fresh wick, full tank. Time to ask Nona for the matches.'
          : 'The tank is full. The wick still needs trimming.');
        return { sound: 'use' };
      }
      return pipSays(whatIsMissing());
    },

    nona(item) {
      if (item === 'tea') {
        inventory.replace('tea');
        teaServed = true;
        story.serveTea();
        return { sound: 'talk' };
      }
      const outcome = story.talk(wickTrimmed && tankFilled, whatIsMissing(), drawerOpen);
      if (outcome === 'matches') {
        inventory.add('matches');
        return { sound: 'talk', item: 'matches' };
      }
      return { sound: outcome };
    },

    barrel() {
      if (tankFilled) return pipSays('The lamp has all the oil it needs.');
      if (!inventory.has('can')) return pipSays('The oil can is already full.');
      inventory.replace('can', 'oil');
      story.findOil();
      return pipGains('oil', 'The can is full. This will carry the lamp through dawn.');
    },

    cat() {
      return pipSays("She's dreaming of a ferry that brings fish.");
    },

    radio() {
      return pipSays('Dawn ferry to lighthouse. Rounding the point soon. Standing by.', 'Radio');
    },
  };

  // How a hotspot presents itself right now: its verb and name can change
  // with state (and the hover tag in render.js adds the selected item).
  function describe(id, hotspot) {
    if (id === 'drawer' && drawerOpen) return { name: 'Drawer', verb: 'Look' };
    if (id === 'barrel' && (!inventory.has('can') || tankFilled)) {
      return { name: hotspot.name, verb: 'Look' };
    }
    if (id === 'fireplace' && (teaServed || inventory.has('tea'))) {
      return { name: 'Fireplace', verb: 'Look' };
    }
    if (id === 'lamp' && story.matchesGiven && inventory.has('matches')) {
      return { name: hotspot.name, verb: 'Use' };
    }
    if (id === 'nona' && inventory.selected === 'tea') return { name: hotspot.name, verb: 'Use' };
    return { name: hotspot.name, verb: hotspot.verb };
  }

  return {
    get trimmed() { return wickTrimmed; },
    get filled() { return tankFilled; },
    get drawerOpen() { return drawerOpen; },
    describe,
    interact(id, requestedItem) {
      const item = inventory.has(requestedItem) ? requestedItem : null;
      return actions[id](item);
    },
  };
}
