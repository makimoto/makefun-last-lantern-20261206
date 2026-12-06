// Nona's side of the story: the current dialogue line, whether she has
// been spoken to yet, the matches handover, the lit ending — and her
// memory. Every notable thing Pip does is appended to an ordered action
// log, and memories are recorded in the order they happen. Her recall
// lines come in two shapes: an "earliest" shape used only when that
// action really was the first thing Pip did, and a plainer shape used
// otherwise, so she never claims something happened first when it did
// not. She is awake and speaking from the opening frame, so no line may
// claim Pip acted "while she slept".

const MEMORY_LINES = {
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

const REPAIR_ENDINGS = {
  drawer: 'You turned my old key in the drawer. Look how far that little turn carried us.',
  barrel: 'You fetched the oil yourself, before the drawer. Look how far that light reaches.',
};

export function createStory() {
  const actionLog = [];
  const remembered = [];
  let dialogue = {
    speaker: 'Nona',
    line: 'The ferry rounds the point at dawn — the lamp must burn again, Pip.',
  };
  let firstRepair = null;
  let spokenTo = false;
  let matchesGiven = false;
  let lit = false;

  function note(action) {
    if (!actionLog.includes(action)) actionLog.push(action);
  }

  function recall() {
    const key = remembered[0];
    if (!key) return null;
    const lines = MEMORY_LINES[key];
    const earliest = actionLog[0] === key;
    return { lines, earliest };
  }

  return {
    get dialogue() { return dialogue; },
    get awake() { return spokenTo; },
    get lit() { return lit; },
    get matchesReady() { return matchesGiven && !lit; },
    get matchesGiven() { return matchesGiven; },

    say(speaker, line) {
      dialogue = { speaker, line };
    },

    seePortrait() {
      note('portrait');
      if (!remembered.includes('portrait')) remembered.push('portrait');
    },

    findOil() {
      note('oil');
      if (!spokenTo && !remembered.includes('oil')) remembered.push('oil');
      if (!firstRepair) firstRepair = 'barrel';
    },

    findScissors() {
      note('drawer');
      if (!firstRepair) firstRepair = 'drawer';
    },

    serveTea() {
      const isEarliest = actionLog.length === 0;
      note('tea');
      if (!remembered.includes('tea')) remembered.push('tea');
      spokenTo = true;
      dialogue = {
        speaker: 'Nona',
        line: isEarliest
          ? 'Tea before anything else. You used to bring it to me on the dawn watch.'
          : MEMORY_LINES.tea.greeting,
      };
    },

    // Returns 'talk' for an ordinary conversation, or 'matches' on the
    // visit where the lamp is ready and Nona hands the matches over.
    // Lighting itself happens at the lamp (puzzles.js), not here.
    talk(ready, missing, drawerOpen) {
      const firstConversation = !spokenTo;
      spokenTo = true;
      note('talk');
      const memory = recall();

      if (!ready) {
        if (firstConversation && memory) {
          dialogue = { speaker: 'Nona', line: memory.lines.greeting };
        } else if (firstConversation && !drawerOpen) {
          dialogue = { speaker: 'Nona', line: "The brass key is from my apron. Try the drawer under the portrait." };
        } else {
          dialogue = { speaker: 'Nona', line: missing };
        }
        return 'talk';
      }

      if (!matchesGiven) {
        matchesGiven = true;
        dialogue = {
          speaker: 'Nona',
          line: memory ? memory.lines.ready : 'The wick is trimmed and the lamp is full. Here, take my matches.',
        };
        return 'matches';
      }

      dialogue = { speaker: 'Nona', line: 'The matches are yours, Pip. Strike one at the lamp.' };
      return 'talk';
    },

    // Called when Pip strikes a match at the prepared lamp.
    lightTheLamp() {
      lit = true;
      const memory = recall();
      const ending = memory
        ? (memory.earliest ? memory.lines.endingEarliest : memory.lines.endingLater)
        : REPAIR_ENDINGS[firstRepair];
      dialogue = { speaker: 'Nona', line: ending };
    },
  };
}
