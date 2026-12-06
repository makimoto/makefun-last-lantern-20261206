(() => {
  'use strict';

  const memories = {
    portrait: {
      greeting: "I saw you stop at your father's portrait. My brave boy, and now yours to remember.",
      ready: "You stopped at your father's portrait. Wick and oil are ready. Take my matches.",
      ending: "You looked at your father's portrait first — he'd be proud.",
    },
    oil: {
      greeting: 'You went down to the jetty for oil while I slept. You know the work already.',
      ready: 'You fetched oil while I slept. Here are my matches. Let the coast see us.',
      ending: 'You brought the oil in before you woke me. I can trust you with the dawn watch.',
    },
    tea: {
      greeting: 'Tea before anything else. You used to bring it to me on the watch at dawn.',
      ready: 'You brought me tea first. Now take my matches. Your father would be glad.',
      ending: 'You brought me tea before you asked a thing. That warmth is what I remember.',
    },
  };

  const repairEndings = {
    drawer: 'You turned my old key in the drawer. Look how far that little turn carried us.',
    barrel: 'You went for oil before anything else. Now look how far that light reaches.',
  };

  function createStory() {
    const remembered = [];
    let dialogue = {
      speaker: 'Nona',
      line: 'The ferry rounds the point at dawn — the lamp must burn again, Pip.',
    };
    let firstRepair;
    let awake = false;
    let offeredMatches = false;
    let lit = false;

    function say(speaker, line) {
      dialogue = { speaker, line };
    }

    function remember(memory) {
      if (!remembered.includes(memory)) remembered.push(memory);
    }

    function findOil() {
      if (!awake) remember('oil');
      firstRepair ??= 'barrel';
    }

    function serveTea() {
      if (!awake) {
        remember('tea');
        say('Nona', memories.tea.greeting);
      } else {
        say('Nona', 'That hits the spot, Pip. Leave the pot here and mind your hands at the lamp.');
      }
      awake = true;
    }

    function talk(ready, missing) {
      const memory = memories[remembered[0]];
      const justWoke = !awake;
      awake = true;

      if (!ready) {
        if (justWoke && memory) say('Nona', memory.greeting);
        else if (justWoke) say('Nona', 'The brass key is from my apron. Try the drawer under the portrait.');
        else say('Nona', missing);
        return 'talk';
      }

      if (!offeredMatches) {
        offeredMatches = true;
        say('Nona', memory?.ready ?? 'The wick is trimmed and the lamp is full. Here, take my matches.');
        return 'talk';
      }

      lit = true;
      say('Nona', memory?.ending ?? repairEndings[firstRepair]);
      return 'light';
    }

    return {
      get dialogue() { return dialogue; },
      get awake() { return awake; },
      get lit() { return lit; },
      get matchesReady() { return offeredMatches && !lit; },
      say,
      talk,
      serveTea,
      findOil,
      seePortrait() { remember('portrait'); },
      findScissors() { firstRepair ??= 'drawer'; },
    };
  }

  window.Lantern.createStory = createStory;
})();
