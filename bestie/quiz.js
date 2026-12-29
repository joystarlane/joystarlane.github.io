(function () {
  'use strict';

  // Atlas v1. Keep these category and ID mappings stable for shared links.
  const banks = Object.freeze([
    [10166, 10163, 10162, 10165],
    [10175, 10178, 10105, 10177],
    [10202, 10199, 10132, 10131],
    [10137, 10141, 10064, 10065],
    [10190, 10187, 10189, 10118],
    [10151, 10154, 10079, 10153]
  ].map(Object.freeze));

  // Shared links accept the full wardrobe, regardless of today's website selections.
  const catalogue = [
    [10021,10022,10023,10024,10025,10026,10027,10084,10085,10086,10087,10088,10089,10090,10091,10092,10093,10094,10095,10096,10213,10214,10215,10234,10235,10236,10245,10246,11419,11422,11425,11428,11431,11434],
    [10030,10031,10032,10033,10034,10035,10036,10097,10098,10099,10100,10101,10102,10103,10104,10105,10106,10107,10108,10109,10216,10217,10218,10231,10232,10233,10249,10250,11401,11404,11407,11410,11413,11416],
    [10046,10047,10048,10049,10050,10051,10052,10123,10124,10125,10126,10127,10128,10129,10130,10131,10132,10133,10134,10135,10222,10223,10224,10225,10226,10227,10251,10252,11402,11405,11408,11411,11414,11417],
    [10004,10005,10006,10007,10008,10009,10010,10053,10054,10055,10056,10057,10058,10059,10060,10061,10062,10063,10064,10065,10066,10067,10068,10069,10070,10210,10211,10212,10237,10238,10239,10243,10244,11421,11424,11427,11430,11433,11436],
    [10038,10039,10040,10041,10042,10043,10044,10110,10111,10112,10113,10114,10115,10116,10117,10118,10119,10120,10121,10122,10219,10220,10221,10228,10229,10230,10253,10254,11403,11406,11409,11412,11415,11418],
    [10012,10013,10014,10015,10016,10017,10018,10071,10072,10073,10074,10075,10076,10077,10078,10079,10080,10081,10082,10083,10240,10241,10242,10247,10248,11420,11423,11426,11429,11432,11435]
  ].map((items, i) => new Set([...items, ...banks[i]]));
  const sameArt = [[10234,11431],[10235,11425,11434],[10236,11419,11422,11428],[10238,11427,11436],[10240,11432],[10241,11426,11435],[10242,11420,11423,11429]];

  // OutfitTheme.All uses IDs 1–10. The guide's park (1001) is game-only.
  // Curated from skines.json outfits and Story looks, with one ID per distinct
  // design in each pool. Order is hair, top, bottom, accessory, shoes, face.
  const themes = [
    [ // 1 Date
      [10084, 10089, 10090, 10094, 10165, 10166],
      [10031, 10102, 10106, 10107, 10178, 11413],
      [10047, 10128, 10132, 10133, 10202, 11414],
      [10059, 10060, 10062, 10066, 10137, 11430],
      [10115, 10120, 10122, 10189, 10190, 11415],
      [10073, 10078, 10081, 10083, 10153, 10154]
    ],
    [ // 2 School
      [10026, 10027, 10085, 10087, 10215, 10246],
      [10034, 10098, 10100, 10105, 11407, 11416],
      [10050, 10124, 10135, 10252, 11408, 11417],
      [10004, 10057, 10058, 10063, 10137, 11421],
      [10042, 10044, 10113, 10116, 11409, 11418],
      [10016, 10018, 10073, 10074, 10079, 10153]
    ],
    [ // 3 Shopping
      [10087, 10091, 10095, 10096, 10213, 10245],
      [10032, 10097, 10104, 10108, 10109, 11401],
      [10046, 10123, 10126, 10127, 10130, 10251],
      [10006, 10055, 10059, 10064, 10066, 10070],
      [10040, 10113, 10117, 10121, 10219, 11412],
      [10013, 10074, 10078, 10082, 10240, 10247]
    ],
    [ // 4 Café
      [10026, 10084, 10086, 10090, 10162, 10246],
      [10034, 10099, 10102, 10107, 10218, 11413],
      [10048, 10050, 10130, 10135, 10224, 11408],
      [10057, 10059, 10062, 10063, 10064, 11433],
      [10044, 10112, 10115, 10116, 10120, 10189],
      [10018, 10073, 10079, 10081, 10153, 10240]
    ],
    [ // 5 Picnic
      [10023, 10027, 10084, 10092, 10094, 10215],
      [10032, 10036, 10097, 10105, 10107, 10218],
      [10048, 10123, 10133, 10134, 10224, 10251],
      [10006, 10055, 10058, 10060, 10062, 10067],
      [10040, 10110, 10118, 10119, 10120, 10121],
      [10015, 10016, 10018, 10080, 10151, 10248]
    ],
    [ // 6 Sports
      [10021, 10087, 10095, 10162, 10214, 10235],
      [10100, 10105, 10108, 10216, 10217, 11416],
      [10052, 10131, 10134, 10222, 10223, 11417],
      [10004, 10006, 10055, 10067, 10137, 11421],
      [10040, 10113, 10118, 10121, 10220, 11418],
      [10016, 10018, 10074, 10079, 10151, 10240]
    ],
    [ // 7 Birthday party
      [10022, 10089, 10091, 10093, 10163, 10166],
      [10031, 10102, 10104, 10106, 10175, 10178],
      [10047, 10128, 10132, 10199, 10202, 11414],
      [10005, 10008, 10062, 10066, 10141, 11433],
      [10039, 10117, 10187, 10189, 10190, 11415],
      [10015, 10075, 10078, 10083, 10151, 10154]
    ],
    [ // 8 Concert
      [10021, 10088, 10095, 10234, 10235, 10236],
      [10030, 10101, 10231, 10232, 10233, 11401],
      [10046, 10127, 10225, 10226, 10227, 11402],
      [10004, 10056, 10066, 10069, 10238, 10239],
      [10038, 10114, 10228, 10229, 10230, 11403],
      [10072, 10078, 10082, 10240, 10241, 10242]
    ],
    [ // 9 Work
      [10026, 10086, 10087, 10090, 10162, 10213],
      [10034, 10098, 10099, 10102, 11407, 11413],
      [10048, 10050, 10125, 10130, 10252, 11408],
      [10055, 10057, 10059, 10063, 10064, 11421],
      [10044, 10111, 10112, 10116, 10219, 10221],
      [10016, 10073, 10079, 10153, 10240, 10241]
    ],
    [ // 10 Gala
      [10025, 10085, 10090, 10163, 10165, 10166],
      [10103, 10175, 10177, 10178, 11404, 11410],
      [10125, 10129, 10199, 10202, 11405, 11411],
      [10054, 10059, 10141, 10238, 11424, 11430],
      [10112, 10122, 10187, 10189, 10190, 11406],
      [10073, 10081, 10153, 10154, 10241, 10242]
    ]
  ];

  function make(theme = 1 + Math.floor(Math.random() * themes.length)) {
    if (!Number.isInteger(theme) || theme < 1 || theme > themes.length) {
      throw new RangeError('Invalid creator theme');
    }
    const pairs = themes[theme - 1].map(function (items) {
      const left = Math.floor(Math.random() * items.length);
      const right = Math.floor(Math.random() * (items.length - 1));
      return [items[left], items[right < left ? right : right + 1]];
    });
    return { source: 1, theme, pairs, answers: [] };
  }

  function choicesValid(choices) {
    return Array.isArray(choices) && choices.length === banks.length &&
      banks.every((_, i) => choices[i] === 0 || choices[i] === 1);
  }

  function valid(challenge) {
    if (!challenge || (challenge.source !== 0 && challenge.source !== 1) ||
        !Number.isInteger(challenge.theme) || challenge.theme < 0 || challenge.theme > 65535 ||
        !choicesValid(challenge.answers) || !Array.isArray(challenge.pairs) ||
        challenge.pairs.length !== banks.length) return false;
    return banks.every(function (items, i) {
      const pair = challenge.pairs[i];
      return Array.isArray(pair) && pair.length === 2 && pair[0] !== pair[1] &&
        catalogue[i].has(pair[0]) && catalogue[i].has(pair[1]) &&
        !sameArt.some(ids => ids.includes(pair[0]) && ids.includes(pair[1]));
    });
  }

  function encode(challenge) {
    if (!valid(challenge)) throw new TypeError('Invalid challenge');
    // 30 bytes, big-endian. The first answer is the low bit of the final byte.
    const bytes = new Uint8Array(30);
    const view = new DataView(bytes.buffer);
    bytes.set([1, 1, challenge.source]);
    view.setUint16(3, challenge.theme);
    challenge.pairs.forEach(function (pair, i) {
      view.setUint16(5 + 4 * i, pair[0]);
      view.setUint16(7 + 4 * i, pair[1]);
      bytes[29] |= challenge.answers[i] << i;
    });
    return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_');
  }

  function decode(code) {
    if (typeof code !== 'string' || code.length !== 40 || /[^A-Za-z0-9_-]/.test(code)) return null;
    const raw = atob(code.replace(/-/g, '+').replace(/_/g, '/'));
    const bytes = Uint8Array.from(raw, c => c.charCodeAt(0));
    if (bytes[0] !== 1 || bytes[1] !== 1 || (bytes[29] & 0xc0)) return null;
    const view = new DataView(bytes.buffer);
    const challenge = {
      source: bytes[2],
      theme: view.getUint16(3),
      pairs: banks.map((_, i) => [view.getUint16(5 + 4 * i), view.getUint16(7 + 4 * i)]),
      answers: banks.map((_, i) => (bytes[29] >> i) & 1)
    };
    return valid(challenge) ? challenge : null;
  }

  function score(challenge, guesses) {
    if (!valid(challenge) || !choicesValid(guesses)) throw new TypeError('Invalid round');
    return challenge.pairs.reduce((hits, pair, i) =>
      hits + (pair[challenge.answers[i]] === pair[guesses[i]] ? 1 : 0), 0);
  }

  window.BestieQuiz = Object.freeze({ banks, make, encode, decode, score });
})();
