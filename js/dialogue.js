/**
 * Funny catchphrases, Hubby reactions, SPG whispers & Holiday Ranks
 */

export const HUBBY_APPROACHING = [
  '“Honey, where’s the remote?”',
  '“Why do I hear jingle bells?!”',
  '“Did another Amazon box arrive?”',
  '“Is someone humming Mariah Carey?”',
  '“Wait… why does it smell like pine?”',
  '“Babe, what are you doing in there?”',
  '“I swear I just saw glitter…”',
  '“Hey SPG, did you touch the ladder?”',
];

export const HUBBY_FOOLED = [
  '“Hmm… could’ve sworn I saw tinsel.”',
  '“Why are you whistling like that?”',
  '“Must be losing my mind…”',
  '“Weird… smelled like cinnamon.”',
  '“Okay, carry on then…”',
  '“Wait… nothing to see here? Fine.”',
  '“I’ve got my eye on you, Sweetypie.”',
  '“Thought I heard a staple gun…”',
];

export const HUBBY_FAKEOUT = [
  '“Oh wait, forgot my phone.”',
  '“Never mind, false alarm.”',
  '“Ooh, text from the guys…”',
];

export const HUBBY_STRIKE_1 = [
  '“WAIT A SECOND! Is that garland?!”',
  '“SPG! Put the ornaments DOWN!”',
  '“I KNEW I heard jingle bells!!”',
  '“Why do you have pine needles in your hair?!”',
];

export const HUBBY_STRIKE_2 = [
  '“ARE YOU SERIOUSLY HANGING LIGHTS?!”',
  '“IT’S NOT EVEN DECEMBER YET!!”',
  '“THAT’S IT — ONE MORE WREATH AND WE TALK!”',
  '“HOW MANY TREES DID YOU BUY?!”',
];

export const HUBBY_BUSTED_GENERIC = [
  '“CAUGHT RED-AND-GREEN HANDED!!”',
  '“DROP THE TINSEL AND STEP AWAY!”',
  '“YOU TURNED THE WHOLE HOUSE INTO THE NORTH POLE!”',
  '“SWEETYPIIIE!! NOT ANOTHER CHRISTMAS TREE!!”',
];

export const HUBBY_BUSTED_BY_ROOM = {
  living: '“HOW DID YOU FIT A 9-FOOT TREE IN HERE ALREADY?!”',
  kitchen: '“WHO PUTS GARLAND ON THE RANGE HOOD?!”',
  bedroom: '“WHY ARE THERE TWINKLE LIGHTS ON MY PILLOW?!”',
  bathroom: '“IS THAT A SANTA HAT ON THE TOILET?!”',
  office: '“YOU TINSELED MY MONITOR?! I HAVE A ZOOM CALL!!”',
  garage: '“WAIT… DID YOU PUT REINDEER ANTLERS ON THE CAR?!”',
  closet: '“NOT MY PINK PAISLEY SHIRTS!!”',
  mudroom: '“EVEN THE LAUNDRY ROOM?! REALLY, SPG?!”',
  patio: '“A SANTA HAT ON MY GRILL?! BUSTED!!”',
};

export const DISTRACTION_LINES = {
  tv: [
    '“WAIT — IS IT 4TH AND GOAL?!”',
    '“HOLD ON, THE GAME’S BACK ON!”',
    '“DON’T PAUSE IT, I’M COMING!”',
  ],
  snacks: [
    '“OOH! ARE THOSE GARLIC WINGS?!”',
    '“WAIT… FRESH SNACKS?! BRB!”',
    '“I SMELL NACHOS!!”',
  ],
  thermostat: [
    '“WHO TOUCHED THE THERMOSTAT?!”',
    '“IT WAS SET TO 68!! WHO CHANGED IT?!”',
    '“THERMOSTAT ALERT!! I’M ON MY WAY!”',
  ],
};

export const SPG_CASUAL_LINES = [
  '“Just dusting! ♪”',
  '“Nothing festive here! 😇”',
  '“Lovely weather today! ♫”',
  '“What tinsel? 🤷‍♀️”',
  '“Just admiring the walls!”',
];

export const ADAM_TIMES_UP = [
  '“TIME’S UP!! WHY IS THIS ROOM HALF-COVERED IN TINSEL?!”',
  '“TOO SLOW, SPG! I WALKED RIGHT IN ON THE CHRISTMAS TREE!!”',
  '“OUT OF TIME! DROP THE GARLAND AND STEP AWAY!!”',
  '“BUSTED!! YOU DIDN’T FINISH BEFORE I GOT IN HERE!”',
];

export const ROOM_CLEAR_SUBTITLES = [
  'Adam suspects absolutely nothing...',
  'Stealth level: North Pole Ninja!',
  'Pine-scented perfection achieved!',
  'Onward to the next unsuspecting room!',
  'Even Santa is impressed by this speed!',
  'Glitter deployed. Zero witnesses.',
];

export function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function getHolidayRank(roomsCleared) {
  if (roomsCleared <= 0) return { title: 'Tinsel Trainee', emoji: '🎀' };
  if (roomsCleared <= 2) return { title: 'Sneaky Little Elf', emoji: '🧝‍♀️' };
  if (roomsCleared <= 4) return { title: 'Undercover Mrs. Claus', emoji: '🤶' };
  if (roomsCleared <= 6) return { title: 'Ninja Noel', emoji: '🥷' };
  if (roomsCleared <= 8) return { title: 'Holiday Spec-Ops', emoji: '🌟' };
  if (roomsCleared <= 11) return { title: 'Supreme Tinsel Queen', emoji: '👑' };
  return { title: 'Unstoppable Christmas Legend', emoji: '🎄' };
}
