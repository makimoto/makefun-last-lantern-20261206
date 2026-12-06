// Nona's side of the story: the current dialogue line, whether she has
// been spoken to, the matches handover and the lit ending — and her
// memory. Everything notable Pip does is appended to an ordered log,
// and the memories she can recall are kept in the order they formed.
// Recall lines come in two shapes: an "earliest" shape, used only when
// that action really was the first thing Pip did, and a plainer shape
// for anything later, so she never claims a first that was not one.
// She is awake and talking from the opening frame, so no line of hers
// may claim Pip acted while she slept.

const RECALL = {
  portrait: {
    greeting: "I saw you stop at your father's portrait. He'd have liked that, Pip.",
    ready: "You stopped at your father's portrait. Wick and oil are ready. Take my matches.",
    endingEarliest: "You looked at your father's portrait first — he'd be proud.",
    endingLater: "You stopped at your father's portrait along the way — he'd be proud.",
  },
  oil: {
    greeting: 'You went down to the jetty for oil before you asked me a thing. You know the work.',
    ready: 'You fetched the oil yourself, before asking. Here — take my matches.',
    endingEarliest: 'You brought the oil in before you asked me anything. I trust you with the dawn watch.',
    endingLater: 'You fetched the oil without being told twice. I trust you with the dawn watch.',
  },
  tea: {
    greeting: 'Tea for me, before the lamp. You always did look after me, Pip.',
    ready: 'You brought me tea along the way. Now take my matches. Your father would be glad.',
    endingEarliest: 'You brought me tea before you asked a thing. That warmth is what I remember.',
    endingLater: 'You brought me tea along the way. That warmth is what I remember.',
  },
};

const REPAIR_ENDING = {
  drawer: 'You turned my old key in the drawer. Look how far that little turn carried us.',
  barrel: 'You fetched the oil yourself, before the drawer. Look how far that light reaches.',
};

const OPENING_LINE = 'The ferry rounds the point at dawn — the lamp must burn again, Pip.';

export function createStory() {
  const S = {
    log: [],
    memories: [],
    line: { speaker: 'Nona', line: OPENING_LINE },
    firstRepair: null,
    spokenTo: false,
    matchesGiven: false,
    lit: false,
  };

  function logOnce(action) {
    if (S.log.indexOf(action) === -1) S.log.push(action);
  }

  function rememberOnce(action) {
    if (S.memories.indexOf(action) === -1) S.memories.push(action);
  }

  function firstMemory() {
    const key = S.memories[0];
    if (!key) return null;
    return { lines: RECALL[key], wasFirst: S.log[0] === key };
  }

  function speak(line) {
    S.line = { speaker: 'Nona', line };
  }

  return {
    get dialogue() { return S.line; },
    get awake() { return S.spokenTo; },
    get lit() { return S.lit; },
    get matchesReady() { return S.matchesGiven && !S.lit; },
    get matchesGiven() { return S.matchesGiven; },

    say(speaker, line) {
      S.line = { speaker, line };
    },

    seePortrait() {
      logOnce('portrait');
      rememberOnce('portrait');
    },

    findOil() {
      logOnce('oil');
      if (!S.spokenTo) rememberOnce('oil');
      if (!S.firstRepair) S.firstRepair = 'barrel';
    },

    findScissors() {
      logOnce('drawer');
      if (!S.firstRepair) S.firstRepair = 'drawer';
    },

    serveTea() {
      const nothingBefore = S.log.length === 0;
      logOnce('tea');
      rememberOnce('tea');
      S.spokenTo = true;
      speak(nothingBefore
        ? 'Tea before anything else. You used to bring it to me on the dawn watch.'
        : RECALL.tea.greeting);
    },

    // An ordinary visit returns 'talk'. The visit on which the lamp
    // stands ready returns 'matches' as Nona hands them over; the
    // lighting itself happens at the lamp, in puzzles.js.
    talk(ready, missing, drawerOpen) {
      const firstConversation = !S.spokenTo;
      S.spokenTo = true;
      logOnce('talk');
      const memory = firstMemory();

      if (!ready) {
        if (firstConversation && memory) speak(memory.lines.greeting);
        else if (firstConversation && !drawerOpen) speak("The brass key is from my apron. Try the drawer under the portrait.");
        else speak(missing);
        return 'talk';
      }

      if (!S.matchesGiven) {
        S.matchesGiven = true;
        speak(memory ? memory.lines.ready : 'The wick is trimmed and the lamp is full. Here, take my matches.');
        return 'matches';
      }

      speak('The matches are yours, Pip. Strike one at the lamp.');
      return 'talk';
    },

    // Pip strikes the match at the prepared lamp: the story ends, and
    // Nona closes it by naming what she remembers best.
    lightTheLamp() {
      S.lit = true;
      const memory = firstMemory();
      if (memory) speak(memory.wasFirst ? memory.lines.endingEarliest : memory.lines.endingLater);
      else speak(REPAIR_ENDING[S.firstRepair]);
    },
  };
}
