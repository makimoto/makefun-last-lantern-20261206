(() => {
  'use strict';

  function createPuzzles(story, inventory) {
    let drawerOpen = false;
    let teaServed = false;
    let trimmed = false;
    let filled = false;

    function say(line, speaker = 'Pip') {
      story.say(speaker, line);
      return { sound: 'look' };
    }

    function gain(item, line) {
      story.say('Pip', line);
      return { sound: 'take', item };
    }

    function missing() {
      const wick = inventory.has('scissors') ? 'Trim the burnt wick' : 'Find the drawer scissors for the burnt wick';
      const oil = inventory.has('oil') ? 'pour in the oil' : 'bring oil from the jetty';
      if (!trimmed && !filled) return `${wick} and ${oil}.`;
      if (!trimmed) return 'The oil is in. Use the scissors to trim the burnt wick.';
      if (!filled) return `The wick is trimmed. Now ${oil}.`;
      return 'Fresh wick, full tank. Nona has the matches.';
    }

    const actions = {
      portrait() {
        story.seePortrait();
        return say("Dad looks as if he's still listening for the ferry.");
      },
      drawer(item) {
        if (drawerOpen) return say("The drawer is open. I've got the wick scissors.");
        if (item !== 'key') return say("It's locked. The brass key from Nona's apron should fit.");
        drawerOpen = true;
        inventory.replace('key');
        inventory.add('scissors');
        story.findScissors();
        return gain('scissors', "Nona's key fits. These scissors are for trimming the lamp's wick.");
      },
      fireplace() {
        if (teaServed) return say('The rest can stay warm by the fire.');
        if (inventory.has('tea')) return say('A cup of hot tea for Nona.');
        inventory.add('tea');
        return gain('tea', "The tea's still hot. I'll take Nona a cup.");
      },
      lamp(item) {
        if (item === 'scissors' && !trimmed) {
          trimmed = true;
          inventory.clear(item);
          story.say('Pip', filled ? 'Fresh wick, full tank. Time to ask Nona for the matches.' :
            'The burnt wick is trimmed. Now the lamp needs oil.');
          return { sound: 'use' };
        }
        if (item === 'oil' && !filled) {
          filled = true;
          inventory.replace('oil', 'can');
          story.say('Pip', trimmed ? 'Fresh wick, full tank. Time to ask Nona for the matches.' :
            'The tank is full. The wick still needs trimming.');
          return { sound: 'use' };
        }
        return say(missing());
      },
      nona(item) {
        if (item === 'tea') {
          inventory.replace('tea');
          teaServed = true;
          story.serveTea();
          return { sound: 'talk' };
        }
        return { sound: story.talk(trimmed && filled, missing()) };
      },
      barrel() {
        if (filled) return say('The lamp has all the oil it needs.');
        if (!inventory.has('can')) return say('The oil can is already full.');
        inventory.replace('can', 'oil');
        story.findOil();
        return gain('oil', 'The can is full. This will carry the lamp through dawn.');
      },
      cat() {
        return say("She's dreaming of a ferry that brings fish.");
      },
      radio() {
        return say('Dawn ferry to lighthouse. Rounding the point soon. Standing by.', 'Radio');
      },
    };

    function describe(id, hotspot) {
      if (id === 'drawer' && drawerOpen) return { name: 'Drawer', verb: 'Look' };
      if (id === 'barrel' && !inventory.has('can')) return { name: hotspot.name, verb: 'Look' };
      if (id === 'barrel' && filled) return { name: hotspot.name, verb: 'Look' };
      if (id === 'fireplace' && (teaServed || inventory.has('tea'))) {
        return { name: 'Fireplace', verb: 'Look' };
      }
      if (id === 'nona' && inventory.selected === 'tea') return { name: hotspot.name, verb: 'Use' };
      return hotspot;
    }

    return {
      get trimmed() { return trimmed; },
      get filled() { return filled; },
      describe,
      interact(id, requestedItem) {
        const item = inventory.has(requestedItem) ? requestedItem : null;
        return actions[id](item);
      },
    };
  }

  window.Lantern.createPuzzles = createPuzzles;
})();
