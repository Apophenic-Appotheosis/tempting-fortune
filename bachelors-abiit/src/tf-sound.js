/* Tempting Fortune sound pack 2, with Aush's theme on the menus, the big win and the jackpot. Every sound is made here in code: no files, no licences.
   A tiny Game Boy style sound chip (two square waves, a 4-bit wave, noise, 16 volume steps) draws each
   sound once into memory, then plays it through a small-speaker filter.
   House rules baked in: a payout below the stake never gets a win sound, and a face-down Major stays silent.
   Lever, reels and hidden wheels all share one D major 7 family of notes, so any mix of them is in tune. */
(function () {
  "use strict";
  var OUT = 22050, OVER = 4, SR = OUT * OVER;
  var EIGHTH = 7190;                         // samples in an eighth note of the menu music: 92 beats a minute, the recording's own speed

  /* ---------- the chip ---------- */
  var SEMI = { C: 0, "C#": 1, D: 2, "D#": 3, E: 4, F: 5, "F#": 6, G: 7, "G#": 8, A: 9, "A#": 10, B: 11 };
  function hz(n) {
    if (typeof n === "number") return n;
    var m = /^([A-G]#?)(\d)$/.exec(n);
    return 440 * Math.pow(2, (SEMI[m[1]] + 12 * (Number(m[2]) + 1) - 69) / 12);
  }
  // One voice: [kind, start, length, pitch, volume 0-15, options]
  // kinds: p = square, w = soft 4-bit wave, n = noise
  // options: to = slide to this pitch, wah = mouth opens and closes over the note, duty = .125/.25/.5, hold = share of the length at full volume, vib = wobble, buzz = metallic noise,
  //   rise = share of the length spent fading in, sing = a wobble that starts late and grows, like a singer holding a note,
  //   mix = how loud this voice is beside the others, on top of its 16 volume steps, ring = dies away like a bell: fast, then slowly
  function draw(score, into) {
    var len = 0;
    score.forEach(function (v) { len = Math.max(len, v[1] + v[2]); });
    var out = into || new Float32Array(Math.ceil((len + .02) * OUT));
    score.forEach(function (v) {
      var kind = v[0], n = Math.floor(v[2] * SR), f0 = hz(v[3]), o = v[5] || {}, f1 = o.to ? hz(o.to) : f0;
      var duty = o.duty || .5, rise = o.rise || 0, hold = Math.max(o.hold || 0, rise), ph = 0, reg = 0x7fff, bit = 1, at = Math.floor(v[1] * OUT), sum = 0;
      var top = v[4], vib = o.vib, sing = o.sing, wah = o.wah, buzz = o.buzz, slides = f1 !== f0, noise = kind === "n", square = kind === "p", late = .08 * SR, mix = o.mix || 1, ring = o.ring;
      for (var i = 0; i < n; i++) {
        var u = i / n, s;
        var f = slides ? f0 * Math.pow(f1 / f0, u) : f0;
        if (vib) f *= 1 + vib * Math.sin(2 * Math.PI * 6 * i / SR);
        if (sing && i > late) f *= 1 - sing * Math.min(1, (i - late) / SR / .5) * Math.sin(2 * Math.PI * 5 * (i - late) / SR);
        var left = u < rise ? u / rise : u < hold ? 1 : 1 - (u - hold) / (1 - hold);
        var level = Math.ceil(top * (ring && u > hold ? left * left : left)) / 15 * mix;
        ph += f / SR;
        if (noise) {
          while (ph >= 1) {
            ph--; var x = (reg ^ (reg >> 1)) & 1; reg = (reg >> 1) | (x << 14);
            if (buzz) reg = (reg & ~64) | (x << 6);
            bit = reg & 1;
          }
          s = bit ? 1 : -1;
        } else {
          ph -= Math.floor(ph);
          if (square) { var dy = wah ? .1 + .4 * Math.sin(Math.PI * Math.min(1, u * 1.15)) : duty; s = ((ph < dy ? 1 : -1) - (2 * dy - 1)) * (wah ? .45 + dy : 1); }
          else s = Math.round((ph < .5 ? ph * 4 - 1 : 3 - ph * 4) * 7.5) / 7.5 * 1.3;
        }
        sum += s * level;
        if (i % OVER === OVER - 1) { out[at + (i - OVER + 1) / OVER] += sum / OVER * .25; sum = 0; }
      }
    });
    return out;
  }

  /* ---------- little helpers for writing tunes ---------- */
  function run(notes, start, step, len, vol, o) {
    return notes.map(function (n, i) { return n && ["p", start + i * step, len, n, vol, o]; }).filter(Boolean);
  }
  function thunk(t, big) {
    return [["n", t, .05, 5200, 11, { to: 900 }], ["w", t, .11 + big * .05, 330, 15, { to: 95 }], ["p", t, .03, 180, 7, { duty: .25 }]];
  }
  function tick(n) { return [["p", 0, .055, n, 11, { duty: .25 }], ["n", 0, .01, 8000, 5]]; }
  function glass(t, v) { return [["p", t, .09, "E6", v, { duty: .125 }], ["w", t, .07, "E5", v]]; }
  function wood(t, v) { return [["w", t, .08, "B4", v], ["p", t, .03, "B4", v / 2, { duty: .5 }], ["n", t, .012, 3200, v / 2]]; }
  // The World drum rolls 20 + n numbers in 2.11 s after a .14 s wait. These are the moments each number passes.
  function drumTimes(steps) {
    var a = [], k = 1, last = -1;
    for (var i = 0; i <= 3000 && k <= steps; i++) {
      var u = i / 3000, x = 3 * (1 - u) * (1 - u) * u * .15 + 3 * (1 - u) * u * u * .16 + u * u * u, y = 3 * (1 - u) * (1 - u) * u * .46 + 3 * (1 - u) * u * u + u * u * u;
      while (k <= steps && y >= k / steps - 1e-9) { var t = .14 + 2.11 * x; if (t - last > .05) { a.push(t); last = t; } k++; }
    }
    return a;
  }
  function clink(t, vol, up) { return [["p", t, .05, up ? "B5" : "A5", vol, { duty: .25, hold: .5 }], ["p", t + .05, .2, up ? "E6" : "D6", vol, { duty: .25 }]]; }
  // Pot and Lot: more steps for a bigger change, up or down. The open scale has no third, so it fits under upright and
  // inverted Majors alike. Only the player's own Lot going down keeps the minor one.
  function steps(n, up, kind, base, minor) {
    var scale = minor ? [0, 3, 5, 7, 10, 12, 15] : [0, 2, 7, 9, 12, 14, 19], a = [];
    for (var i = 0; i < n; i++) {
      var k = up ? i : n - 1 - i;
      a.push([kind, i * .045, i === n - 1 ? .14 : .05, base * Math.pow(2, scale[k] / 12), kind === "w" ? 14 : 8, { duty: .25, hold: .3 }]);
    }
    return a;
  }

  /* ---------- the sounds. gain evens them out, so change that first if one is too loud ----------
     swell: extra gain for sizes 1 to 6, so a bigger change is also a louder one and the player's Lot stays a little above the Pot */
  var POT = [.7, .75, .8, .85, .95, 1.05], LOT = [1.72, 1.47, .88, .74, .78, .76], LESS = [1.53, 1.31, 1.15, .97, 1.02, .93];
  var PILE = [["Small", 1], ["Medium", 3], ["Huge", 6]];
  var SOUNDS = {
    /* machine */
    lever: { group: "Machine", label: "Lever pull", kind: "mech", gain: .5, score: function () {
      return ["D3", "F#3", "A3", "C#4"].reduce(function (a, n, i) {
        var t = i * .055; return a.concat([["n", t, .02, 6500 - i * 900, 9, { buzz: true }], ["p", t, .62 - t, n, 10, { duty: .125, hold: .15 }], ["w", t, .5 - t, n, 6]]); }, []).concat(thunk(.22, 1)); } },
    tick1: { group: "Reels", label: "Reel 1 tick", kind: "mech", gain: .34, score: function () { return tick("D5"); } },
    tick2: { group: "Reels", label: "Reel 2 tick", kind: "mech", gain: .34, score: function () { return tick("F#5"); } },
    tick3: { group: "Reels", label: "Reel 3 tick", kind: "mech", gain: .34, score: function () { return tick("A5"); } },
    tick4: { group: "Reels", label: "Reel 4 tick", kind: "mech", gain: .34, score: function () { return tick("C#6"); } },
    tick5: { group: "Reels", label: "Hidden World wheel tick (glassy)", kind: "mech", gain: .28, score: function () { return glass(0, 11); } },
    tick6: { group: "Reels", label: "Hidden Wheel or Woe tick (wooden)", kind: "mech", gain: .27, score: function () { return wood(0, 14); } },
    stop1: { group: "Reels", label: "Reel 1 stops", kind: "mech", gain: .95, score: function () { return thunk(0, 0).concat([["p", .01, .07, "D4", 5, { duty: .25 }]]); } },
    stop2: { group: "Reels", label: "Reel 2 stops", kind: "mech", gain: .95, score: function () { return thunk(0, 0).concat([["p", .01, .07, "F#4", 5, { duty: .25 }]]); } },
    stop3: { group: "Reels", label: "Reel 3 stops", kind: "mech", gain: .95, score: function () { return thunk(0, 0).concat([["p", .01, .07, "A4", 5, { duty: .25 }]]); } },
    stop4: { group: "Reels", label: "Reel 4 stops", kind: "mech", gain: 1, score: function () { return thunk(0, 1).concat([["p", .01, .1, "C#5", 6, { duty: .25 }]]); } },
    coin: { group: "Machine", label: "Coin in, or changing the stake", gain: .6, score: function () { return clink(0, 10); } },
    tap: { group: "Machine", label: "Menu tap", gain: .65, score: function () { return [["p", 0, .025, 720, 9, { duty: .25 }], ["p", .025, .03, 960, 7, { duty: .25 }]]; } },
    deny: { group: "Machine", label: "Not allowed", gain: .55, score: function () { return [["p", 0, .08, 233, 10, { hold: .7 }], ["p", .11, .12, 196, 10, { hold: .6 }]]; } },
    /* cards */
    select: { group: "Cards", kind: "chip", label: "Card picked up", gain: .7, score: function () { return [["p", 0, .03, "A4", 9, { duty: .25 }], ["p", .03, .05, "D5", 8, { duty: .25 }]]; } },
    place: { group: "Cards", kind: "mech", label: "Card into the spread", gain: 1.1, score: function () { return [["n", 0, .05, 3500, 6, { to: 9500 }], ["n", .055, .035, 4200, 13, { to: 1200 }], ["w", .055, .07, 290, 13, { to: 150 }]]; } },
    hang: { group: "Cards", kind: "mech", label: "Card onto the gallows", gain: 1, score: function () { return [["n", 0, .03, 7000, 9, { buzz: true }], ["p", .03, .16, 300, 6, { to: 215, duty: .125, vib: .04 }], ["n", .19, .04, 3000, 11, { to: 1000 }], ["w", .19, .09, 240, 12, { to: 130 }]]; } },
    flip: { group: "Cards", label: "Card turned over, version A: paper", kind: "mech", gain: .95, score: function () { return [["n", 0, .055, 8500, 8, { to: 2600 }], ["n", .075, .03, 4600, 13, { to: 1500 }], ["w", .075, .06, 250, 12, { to: 150 }]]; } },
    flipB: { group: "Cards", label: "Card turned over, version B: quick fwip", kind: "mech", gain: .8, score: function () { return [["p", 0, .07, 260, 8, { to: 980, duty: .125, hold: .6 }], ["n", .06, .03, 5200, 12, { to: 1800 }]]; } },
    flipC: { group: "Cards", label: "Card turned over, version C: slow and heavy", kind: "mech", gain: .95, score: function () { return [["n", 0, .13, 2200, 7, { to: 7500 }], ["n", .15, .05, 2600, 13, { to: 700 }], ["w", .15, .12, 185, 15, { to: 98 }]]; } },
    die: { group: "Cards", kind: "chip", label: "Card dies", gain: .7, score: function () { return [["p", 0, .22, 520, 9, { to: 90, duty: .25, hold: .3 }], ["n", .04, .22, 5000, 8, { to: 700 }]]; } },
    major: { group: "Cards", label: "A Major lands or is revealed, upright", gain: .62, score: function () {
      return run(["D5", "G#5", "A5", "D6"], 0, .06, .16, 9, { duty: .25, hold: .2 }).concat([["w", 0, .7, "D4", 12, { hold: .3 }], ["p", .24, .5, "D6", 6, { duty: .125, vib: .012 }], ["p", .28, .46, "G#5", 4, { duty: .125, vib: .012 }]]); } },
    majorInv: { group: "Cards", label: "A Major lands or is revealed, inverted", gain: .62, score: function () {
      return run(["C6", "A5", "F5", "D5"], 0, .07, .17, 9, { duty: .25, hold: .2 }).concat([["w", 0, .8, "D4", 12, { hold: .3 }], ["p", .28, .55, "F5", 6, { duty: .125, vib: .014 }], ["p", .32, .5, "C5", 5, { duty: .125, vib: .014 }], ["p", .36, .45, "A4", 4, { duty: .125 }]]); } },
    /* pot and lot. size runs 1 to 6 */
    potUp: { group: "Pot and Lot", label: "Pot goes up", kind: "chip", gain: 0.55, swell: POT, sizes: PILE, score: function (n) { return steps(n, true, "p", 587); } },
    potDown: { group: "Pot and Lot", label: "Pot goes down", kind: "chip", gain: 0.55, swell: POT, sizes: PILE, score: function (n) { return steps(n, false, "p", 587); } },
    lotUp: { group: "Pot and Lot", label: "Lot goes up", kind: "chip", gain: 0.8, swell: LOT, sizes: PILE, score: function (n) { return steps(n, true, "w", 294); } },
    lotDown: { group: "Pot and Lot", label: "Lot goes down", kind: "chip", gain: 0.8, swell: LESS, sizes: PILE, score: function (n) { return steps(n, false, "w", 294, true); } },
    ahead: { group: "Pot and Lot", label: "Lot passes the Pot (you can cash out)", gain: .45, score: function () { return [["p", 0, .1, "A5", 9, { duty: .5, hold: .4 }], ["p", .1, .32, "C#6", 9, { duty: .5, hold: .2 }], ["w", .1, .3, "D5", 9]]; } },
    /* specials */
    shutter: { group: "World and Wheel", kind: "mech", label: "A shutter opens", gain: .7, score: function () { return [0, .04, .08, .12, .16].map(function (t, i) { return ["n", t, .03, 2200 + i * 900, 9, { buzz: true }]; }).concat([["w", .2, .12, 200, 12, { to: 400 }]]); } },
    world: { group: "World and Wheel", label: "World wheel rolls and lands", gain: .48, sizes: [["Lands on 1", 1], ["Lands on 20", 20]], score: function (n) {
      var a = []; drumTimes(20 + n).forEach(function (t, i, all) { a = a.concat(glass(t, 5 + Math.round(5 * i / all.length))); });
      return a.concat([["w", 2.27, .5, "D4", 12], ["p", 2.27, .12, "A5", 9, { duty: .25 }], ["p", 2.35, .5, "E6", 9, { duty: .25, vib: .01 }]]); } },
    wheel: { group: "World and Wheel", label: "Wheel or Woe turns and lands", gain: .6, score: function () {
      var a = [], t = .14; for (var i = 0; i < 14; i++) { a = a.concat(wood(t, 8 + Math.round(5 * i / 14))); t += .07 + i * .012; }
      return a.concat([["w", t, .4, "B3", 14], ["p", t, .3, "F#4", 9, { hold: .3 }]]); } },
    wheelWin: { group: "World and Wheel", label: "It lands on Wheel", gain: .55, score: function () { return run(["D5", "F#5", "A5", "D6", "F#6"], 0, .07, .13, 9, { duty: .25, hold: .3 }).concat([["w", 0, .5, "D4", 12, { hold: .3 }]]); } },
    woe: { group: "World and Wheel", label: "It lands on Woe", gain: .65, score: function () { return [["p", 0, .22, "D#4", 11, { hold: .6 }], ["p", .22, .55, "D4", 11, { to: "A3", hold: .4, vib: .02 }], ["n", .22, .4, 1400, 7, { to: 400 }]]; } },
    token: { group: "World and Wheel", label: "Free World token", kind: "chip", gain: .55, score: function () { return clink(0, 9).concat(clink(.11, 9, true)); } },
    /* the Moon: the same clink in four moods */
    moon: { group: "Moon", label: "Waxing or waning Moon pays", gain: .55, score: function () { return clink(0, 9).concat(clink(.11, 9, true), [["w", 0, .4, "D5", 7]]); } },
    moonFull: { group: "Moon", label: "Full Moon pays (more, and fuller)", gain: .52, score: function () {
      return [].concat(clink(0, 9), clink(.1, 9, true), clink(.2, 9), clink(.3, 10, true), [["w", 0, 1, "D4", 13, { hold: .4 }], ["p", .4, .7, "F#5", 7, { hold: .2 }], ["p", .4, .7, "A5", 7, { duty: .25, hold: .2 }], ["p", .4, .7, "D6", 7, { duty: .125, vib: .012, hold: .2 }]]); } },
    moonWait: { group: "Moon", label: "Inverted Moon holds back (nights 1 and 2)", gain: .6, score: function () {
      return clink(0, 7).concat([["p", .11, .06, "B5", 6, { duty: .25 }], ["p", .17, .85, "D#6", 6, { duty: .125, vib: .02, hold: .3 }], ["w", 0, 1.05, "D4", 9, { hold: .8 }], ["w", .3, .75, "G#4", 11, { hold: .8 }]]); } },
    moonPay: { group: "Moon", label: "Inverted Moon pays it all (night 3)", gain: .42, score: function () {
      var a = [["w", 0, .5, "D4", 11, { hold: .9 }], ["w", 0, .5, "G#4", 11, { to: "A4", hold: .9 }]].concat(run(["D5", "E5", "F#5", "A5", "B5", "D6"], 0, .08, .11, 9, { duty: .25, hold: .4 }));
      a.push(["w", .5, 1.4, "D4", 14, { hold: .4 }], ["p", .5, 1.4, "F#5", 8, { hold: .3 }], ["p", .5, 1.4, "A5", 8, { duty: .25, hold: .3 }], ["p", .5, 1.4, "D6", 10, { duty: .25, hold: .3, vib: .01 }]);
      for (var i = 0; i < 10; i++) a = a.concat(clink(.62 + i * .1, Math.max(4, 9 - Math.floor(i / 2)), i % 2)); return a; } },
    magic: { group: "World and Wheel", kind: "chip", label: "Magic button", gain: .6, score: function () { return run(["D5", "D#5", "F#5", "G5", "A5", "A#5", "C#6", "D6"], 0, .04, .09, 9, { duty: .125 }).concat([["p", .32, .25, "D6", 6, { duty: .125, vib: .02 }]]); } },
    fortune: { group: "World and Wheel", label: "Fortune draw (the rare 25 coins)", gain: .47, score: function () { return run(["D5", "A5", "D6", "F#6", "A5", "D6", "F#6", "A6"], 0, .075, .12, 10, { duty: .25, hold: .4 }).concat([["w", 0, .6, "D4", 13, { hold: .8 }], ["w", .6, .9, "G4", 13, { hold: .4 }], ["p", .6, .9, "D6", 10, { duty: .25, hold: .4, vib: .01 }], ["p", .6, .9, "B5", 7, { hold: .4 }]], clink(.75, 7), clink(.86, 7, true), clink(.97, 6), clink(1.08, 6, true), clink(1.19, 5)); } },
    say: { group: "Machine", label: "The machine talks (message bar blip)", gain: .5, score: function () { return [0, .06, .12, .2, .26].map(function (t, i) { return ["p", t, .045, [330, 392, 311, 415, 294][i], 9, { duty: .125, hold: .5 }]; }); } },
    /* end of a run */
    win: { group: "End of a run", label: "Cash out above your stake", gain: .5, score: function () {
      return [["p", 0, .12, "A5", 8, { duty: .25, hold: .3 }], ["p", .12, .42, "D6", 8, { duty: .25, hold: .15 }], ["w", 0, .5, "F#4", 10, { hold: .2 }]]; } },
    bigWin: { group: "End of a run", label: "Big win: your theme, quick and bright", song: true, gain: .58, score: bigTheme },
    jackpot: { group: "End of a run", label: "Jackpot: your theme as a slow song", song: true, gain: .5, score: slowTheme },
    short: { group: "End of a run", label: "Cash out equal to or below your stake", gain: .75, score: function () { return [["p", 0, .12, "A4", 7, { hold: .5 }], ["p", .15, .24, "F4", 7, { hold: .4 }]]; } },
    fold: { group: "End of a run", label: "Fold: wah wahhh", kind: "chip", gain: .5, score: function () {
      return [["p", 0, .3, "A4", 13, { wah: true, to: "G#4", hold: .75 }], ["p", .36, .85, "F4", 13, { wah: true, to: "D4", hold: .6, vib: .022 }], ["w", 0, .3, "A3", 9, { hold: .7 }], ["w", .36, .85, "F3", 10, { to: "D3", hold: .5 }]]; } },
    lose: { group: "End of a run", label: "Lose (with a small snicker)", gain: .46, score: function () {
      return [["p", 0, .17, "D5", 10, { to: "C#5", hold: .6 }], ["p", .19, .17, "C5", 10, { to: "B4", hold: .6 }], ["p", .38, .5, "A#4", 10, { to: "D4", hold: .4, vib: .02 }], ["w", .38, .5, "D4", 13, { to: "D3" }]]
        .concat([.98, 1.07, 1.16].map(function (t, i) { return ["p", t, .06, 700 - i * 70, 4, { to: 520 - i * 60, duty: .125 }]; })); } },
    /* warnings */
    doom: { group: "Warnings", label: "Ragnarok heartbeat (each spin closer)", kind: "mech", gain: .95, sizes: [["Dun", 1], ["Dundun", 2], ["Dundundundun", 3]], score: function (n) {
      var a = [], beats = Math.pow(2, n - 1), gap = [0, .3, .24, .165][n];
      for (var i = 0; i < beats; i++) { var top = i % 2 ? 294 : 330; a.push(["w", i * gap, .14, top, 15, { to: top / 2 }], ["n", i * gap, .03, 3000, 10], ["p", i * gap, .07, top, 10, { duty: .25, to: top / 2 }]); }
      return a; } },
    menu: { group: "Music", label: "Main menu: your theme, round and round", loop: 140 * EIGHTH, gain: 1.2, score: menuTheme },
    lastCall: { group: "Warnings", label: "Last call, or the lever jams", gain: .55, score: function () { return [0, .3].reduce(function (a, t) { return a.concat([["p", t, .5, "G5", 9, { duty: .125 }], ["p", t, .4, "C#6", 5, { duty: .125 }], ["w", t, .3, "G4", 9]]); }, []); } }
  };
  /* ---------- Aush's theme, for the big win and the jackpot ----------
     Read off Aush's magic-theme-song.mp3 (B major, 92 beats a minute) and moved up three semitones to D, the key of the
     lever and the reels. Up there its six opening bell notes are the four reel ticks, played up and back down.
     A bar is 8 eighth notes: melody on the first four, the last one held; the second voice under it; bass on 1 and 5; the
     chord. The rising harp is an addition, kept a safe distance from the held note. */
  var BELL = ["D5", "F#5", "A5", "C#6", "A5", "F#5"];
  var THEME = [
    // melody, second voice, bass, chord, harp
    ["A5 E5 C#5 F#5", "F#5 C#5 A4 D5", "D3 A3", "F#3 A3 C#4 E4", "A4 D5 E5 F#5 A5 C#6 E6 A6"],    // D major 9
    ["G5 E5 B4 D5", "E5 C#5 G4 B4", "B2 F#3", "D3 F#3 A3 C#4", "F#4 A4 B4 D5 F#5 A5 C#6 F#6"],     // B minor 9
    ["A5 F#5 D5 F#5", "F#5 D5 B4 D5", "G2 D3", "B2 D3 F#3 A3", "G4 B4 D5 A5 B5 D6 F#6 A6"],        // G major 9
    ["G5 E5 D5 F#5", "E5 B4 A4 C#5", "E3 B3", "G3 B3 D4 F#4", "E4 B4 E5 F#5 B5 D6 F#6 B6"],         // E minor 9
    ["B5 A5 F#5 G5", "G5 E5 D5 E5", "G2 D3", "B2 D3 F#3 A3", "B4 D5 G5 A5 B5 D6 G6 B6"],           // G major 9
    ["A5 G5 E5 G5", "F#5 E5 C#5 E5", "B2 F#3", "D3 F#3 A3 C#4", "B4 D5 A5 B5 D6 E6 A6 B6"],        // B minor 9
    ["A5 G5 E5 C#5", "F#5 E5 C#5 A4", "A2 E3", "C#3 E3 G3 A3", "E4 G4 A4 E5 G5 A5 C#6 E6"]         // A 7
  ].map(function (bar) { return bar.map(function (x) { return x.split(" "); }); });
  // The jackpot. Bells alone, the tune on a soft voice, the middle part, then the tune again an octave up with the bells
  // round it, as in the recording. The end slows down into one last chord.
  function slowTheme() {
    var E = .37, a = [];
    function at(n) { var k = Math.max(0, n - 82); return .45 + E * (n + .03 * k * k); }
    function add(kind, n, len, pitch, vol, o) { a.push([kind, at(n), at(n + len) - at(n), pitch, vol, o]); }
    function bells(n, vol) {
      BELL.forEach(function (p, i) {
        add("w", n + i, 3.4, p, vol, { hold: .06 }); add("p", n + i, 1.8, p, Math.round(vol * .7), { duty: .125 }); add("p", n + i + 1.5, 1.6, p, 2, { duty: .125 });
      });
    }
    a = a.concat(run(["D4", "F#4", "A4", "D5", "E5", "F#5", "A5", "D6"], 0, .05, .4, 4, { duty: .125 }));   // a star falls upwards
    add("w", 0, 6.2, "D3", 10, { rise: .1, hold: .4 });
    THEME[0][3].forEach(function (p) { add("w", 0, 6.2, p, 3, { rise: .4, hold: .8 }); });
    bells(0, 9);
    [0, 1, 2, 3, 4, 5, 6, 0, 1, 2].forEach(function (which, b) {
      var bar = THEME[which], n = 6 + b * 8, part = b < 3 ? 0 : b < 7 ? 1 : 2, up = part === 2 ? 2 : 1;
      bar[0].forEach(function (p, i) {
        var last = i === 3, len = last ? 4.6 : 1.5, o = { hold: last ? .5 : .55, sing: last ? .018 : .01 };
        add("w", n + i, len, hz(p) * up, [14, 11, 13][part], o);
        add("p", n + i, len, p, [3, 6, 6][part], o);
        add("p", n + i + 1.5, last ? 3 : 1.3, hz(p) * up, [3, 4, 4][part], { duty: .25 });
        add("p", n + i, last && part < 2 ? 3.6 : 1.4, hz(bar[1][i]) * up, [5, 6, 5][part], { duty: .25, hold: .4 });
      });
      add("w", n, 4.2, bar[2][0], 12, { hold: .3 }); add("w", n + 4, 4.1, bar[2][1], 10, { hold: .3 });
      bar[3].forEach(function (p, i) {
        add("w", n, 8.3, p, [3, 3, 4][part], { rise: .12, hold: .75 });
        if (part === 1) add("p", n + i, 1.7, p, 6, { duty: .125 });
      });
      bar[4].forEach(function (p, i) { add("p", n + 4 + i / 2, 1.5, p, part ? 6 : 5, { duty: .125 }); });
    });
    bells(62, 7); bells(74, 7);                                         // round the high tune, every 12 eighths
    add("n", 58, 4, 9000, 3, { rise: .95 }); add("n", 62, 3, 9000, 4);  // a breath in, then the wave breaks
    add("w", 86, 7, "D3", 11, { hold: .4 }); THEME[0][3].forEach(function (p) { add("w", 86, 7, p, 3, { rise: .1, hold: .6 }); });
    bells(86, 8);
    var end = at(92);
    a.push(["w", end, 3.4, "D3", 12, { hold: .25 }]);
    ["D4", "A4", "D5", "F#5", "A5", "C#6", "E6", "A6"].forEach(function (p, i) { a.push(["p", end + i * .12, 3.2 - i * .12, p, 5, { duty: .125, vib: .005 }]); });
    [1.5, 1.95, 2.4].forEach(function (t, i) { a.push(["p", end + t, .3, "A6", 4 - i, { duty: .125 }]); });
    return a;
  }
  // The big win: the first three bars at more than twice the speed, over the same bells, then up F# A C# to a bright top D.
  function bigTheme() {
    var E = .15, t0 = .24, top = t0 + 18 * E, a = run(BELL.slice(0, 4), 0, .055, .11, 8, { duty: .25, hold: .4 });
    [0, 1, 2].forEach(function (b) {
      var bar = THEME[b], t = t0 + b * 6 * E;
      (b < 2 ? bar[0] : bar[0].concat("A5", "C#6")).forEach(function (p, i) {
        var len = E * (b < 2 && i === 3 ? 2.9 : .95);
        a.push(["p", t + i * E, len, p, 11, { duty: .25, hold: .6 }], ["p", t + i * E, len, bar[1][i] || ["F#5", "A5"][i - 4], 6, { hold: .6 }]);
      });
      BELL.slice(0, b < 2 ? 6 : 3).forEach(function (p, i) { a.push(["p", t + i * E, E * .9, hz(p) * 2, 3, { duty: .125 }]); });
      [["D4", "A3"], ["B3", "F#3"], ["G3", "A3"]][b].forEach(function (p, i) { a.push(["w", t + i * 3 * E, E * 2.8, p, 13, { hold: .6 }], ["n", t + i * 3 * E, .1 - i * .05, 9000, 7 - i * 2]); });
    });
    a.push(["p", top, 1.35, "D6", 11, { duty: .25, hold: .35, vib: .008 }], ["p", top, 1.35, "A5", 6, { duty: .25, hold: .35 }], ["p", top, 1.35, "F#5", 7, { hold: .35 }], ["w", top, 1.35, "D4", 13, { hold: .35 }], ["n", top, .3, 9000, 8]);
    for (var c = 0; c < 9; c++) a = a.concat(clink(top + .18 + c * .09, Math.max(3, 7 - Math.floor(c / 2)), c % 2));
    return a;
  }

  // The main menu. The recording as it is, at its own speed and with its own instruments, only moved up to D: bells over a long
  // low D, the tune, bells, the tune with bells round it, the middle part, the tune an octave up, bells alone. That takes 140
  // eighth notes, and there it is back at the start. An eighth is a whole number of samples, so every round is exactly as long.
  function menuTheme() {
    var a = [];
    function add(kind, n, len, pitch, mix, o) { o.mix = mix; a.push([kind, n * EIGHTH / OUT, len * EIGHTH / OUT, pitch, 15, o]); }
    function pad(n, len, notes) { notes.forEach(function (p) { add("w", n, len, p, .2, { rise: 1 / len, hold: 2.5 / len, ring: true }); }); }
    [0, 36, 48, 60, 104, 116, 128].forEach(function (n) {
      BELL.forEach(function (p, i) { add("w", n + i, 4.4, p, .42, { rise: .04, ring: true }); });
    });
    [0, 36].forEach(function (n) { add("w", n, 5.5, "D3", 1.2, { rise: .015, ring: true }); add("w", n, 12, "D3", .25, { rise: .007, ring: true }); });
    var wide = ["D3"].concat(THEME[0][3], "F#4");
    pad(0, 13, wide);
    // An addition: the recording ends on bells alone and dies away. Here a soft chord holds under them and on past the join.
    wide.forEach(function (p) { add("w", 128, 15, p, .16, { rise: .3, hold: .7, ring: true }); });
    [[12, 0], [20, 1], [28, 2], [48, 0], [56, 1], [64, 2], [72, 3], [80, 4], [88, 5], [96, 6], [104, 0, 2], [112, 1, 2], [120, 2, 2]].forEach(function (x) {
      var n = x[0], bar = THEME[x[1]], up = x[2] || 1;
      bar[0].forEach(function (p, i) {
        add("p", n + i, 1.8, hz(p) * up, 1, { sing: .06 }); add("p", n + i + 1.5, 1.8, hz(p) * up, .25, { sing: .06 });
        add("p", n + i, 1.8, hz(bar[1][i]) * up, .52, { duty: .25 });
      });
      bar[2].forEach(function (p, i) { add("w", n + i * 4, 5, p, 1.42, { rise: .015, ring: true }); });
      pad(n, 10.5, bar[3].slice(0, x[1] === 6 ? 3 : 4));
    });
    return a;
  }

  /* ---------- playing ---------- */
  var TONES = { clean: [60, 12000], gameboy: [170, 6500], tinny: [450, 3200] };
  var Ctx = window.AudioContext || window.webkitAudioContext, ctx = null, master, music, low, high, cache = {}, live = [], asked = 0, tone = "gameboy";
  var vol = { master: 80, sfx: 80, music: 60, mute: false };
  // Quieter than the slider number at the low end, as ears expect.
  function level(slider) { return vol.mute ? 0 : Math.pow(vol.master / 100 * vol[slider || "sfx"] / 100, 1.3); }
  function build() {
    if (ctx || !Ctx) return;
    // Ambient: mixes with the player's own music, and the iPhone's silent switch still silences the game.
    try { if (navigator.audioSession) navigator.audioSession.type = "ambient"; } catch (e) {}
    ctx = new Ctx();
    master = ctx.createGain(); music = ctx.createGain(); high = ctx.createBiquadFilter(); low = ctx.createBiquadFilter();
    var safe = ctx.createDynamicsCompressor();
    high.type = "highpass"; low.type = "lowpass"; low.Q.value = high.Q.value = .5;
    safe.threshold.value = -8; safe.ratio.value = 12; safe.attack.value = .002; safe.release.value = .12;
    master.connect(high); music.connect(high); high.connect(low); low.connect(safe); safe.connect(ctx.destination);
    master.gain.value = level(); music.gain.value = level("music"); setTone(tone); setTimeout(warm, 1500);
    menuMusic(wanted);
  }
  function setTone(t) { if (TONES[t]) tone = t; if (ctx) { high.frequency.value = TONES[tone][0]; low.frequency.value = TONES[tone][1]; } }
  function unlock() {                         // browsers only start sound inside a tap
    build();
    if (!ctx || ctx.state === "running") return;
    asked = Date.now();
    var p = ctx.resume(), mine = asked;
    if (p && p.then) p.then(function () { if (Date.now() - mine > 1000) silence(); }, function () {});
  }
  ["pointerup", "touchend", "click", "keydown"].forEach(function (e) { document.addEventListener(e, unlock, true); });
  document.addEventListener("visibilitychange", function () {
    if (!ctx) return;
    if (document.hidden) { silence(); ctx.suspend(); }
    else {
      asked = 0; ctx.resume().catch(function () {});
      if (theme && wanted) { theme.vol.gain.setValueAtTime(0, ctx.currentTime); theme.vol.gain.setTargetAtTime(SOUNDS.menu.gain, ctx.currentTime, .3); }   // the music comes back softly
    }
  });
  function ready() { return ctx && level() > 0 && (ctx.state === "running" || Date.now() - asked < 1000); }
  function sizeOf(n) { n = Math.abs(n); return n < 5 ? 1 : n < 10 ? 2 : n < 20 ? 3 : n < 40 ? 4 : n < 80 ? 5 : 6; }
  function samples(name, size) { var s = SOUNDS[name]; return round(name, draw(s.score(s.sizes ? size || s.sizes[1][1] : 0))); }
  // A loop is cut to its exact length, and whatever still rings after the end goes on top of the start, so the join can't be heard.
  function round(name, d) {
    var n = SOUNDS[name].loop;
    if (!n) return d;
    var out = new Float32Array(n);
    out.set(d.subarray(0, n));
    for (var i = n; i < d.length; i++) out[i - n] += d[i];
    return out;
  }
  // A worn-out speaker: holds samples, crushes them to a few levels and wobbles the pitch
  function ruin(d) {
    var out = new Float32Array(d.length), top = 0, keep = 0;
    for (var i = 0; i < d.length; i++) top = Math.max(top, Math.abs(d[i]));
    for (i = 0; i < d.length; i++) {
      if (i % 7 === 0) { var j = Math.max(0, Math.min(d.length - 1, Math.round(i + 60 * Math.sin(i / 700)))); keep = Math.max(-1, Math.min(1, Math.round(d[j] / top * 5) / 2.5)) * top * .7; }
      out[i] = keep;
    }
    return out;
  }
  // Now and then a sound misses. Mechanical ones land a little off pitch; electronic ones go off key or break up.
  // Tunes, Major chords, the Moon and payouts never miss. wear: 0 = never, 1 = as in the game, 99 = every time.
  var wear = 1;
  function miss(name) {
    var kind = SOUNDS[name].kind, off = Math.random() < .5 ? -1 : 1, hit = Math.random();
    if (!kind || !wear) return { rate: 1, gain: 1 };
    if (kind === "mech") {
      var often = /^tick/.test(name) ? .03 : .12, tiny = /^tick/.test(name) ? .003 : .012;
      return { rate: hit < often * wear ? 1 + off * (.035 + Math.random() * .035) : 1 + (Math.random() * 2 - 1) * tiny, gain: .92 + Math.random() * .08, missed: hit < often * wear };
    }
    if (hit >= .08 * wear) return { rate: 1, gain: 1 };
    return Math.random() < .5 ? { rate: Math.pow(2, off / 12), gain: 1, missed: true } : { rate: 1, gain: 1, bad: true, missed: true };
  }
  function buffer(name, size, bad) {
    var key = name + (SOUNDS[name].sizes ? size || "" : "") + (bad ? "!" : "");
    if (!cache[key]) { jobs.forEach(function (x) { if (x.name === name) finish(x); }); var d = drawn[name] || samples(name, size); delete drawn[name]; if (bad) d = ruin(d); cache[key] = ctx.createBuffer(1, d.length, OUT); cache[key].getChannelData(0).set(d); }
    return cache[key];
  }
  // Tunes are long, so they are drawn ahead in small bites that never hold up the game: the menu music as soon as a menu asks for
  // it, the big win and the jackpot soon after the first tap. One of those needed before it is ready is finished on the spot.
  var jobs = [], drawn = {}, biting = false;
  function prepare(n) {
    if (cache[n] || drawn[n] || jobs.some(function (x) { return x.name === n; })) return;
    var left = SOUNDS[n].score(0), len = 0;
    left.forEach(function (v) { len = Math.max(len, v[1] + v[2]); });
    jobs.push({ name: n, left: left, data: new Float32Array(Math.ceil((len + .02) * OUT)) });
    if (!biting) { biting = true; setTimeout(bite, 0); }
  }
  function bite() {
    var job = jobs[0], t = Date.now();
    if (!job) { biting = false; return; }
    var menu = job.name === "menu" && wanted;   // on the opening screen and the menus nothing else needs the time, so the theme is ready before most first taps
    while (job.left.length && Date.now() - t < (menu ? 24 : 7)) draw([job.left.shift()], job.data);
    if (!job.left.length) finish(job);
    setTimeout(bite, menu ? 4 : 20);
  }
  function warm() { Object.keys(SOUNDS).forEach(function (n) { if (SOUNDS[n].song || SOUNDS[n].loop) prepare(n); }); }
  function finish(job) {
    draw(job.left.splice(0), job.data); drawn[job.name] = round(job.name, job.data);
    jobs = jobs.filter(function (x) { return x !== job; });
    if (job.name === "menu") menuMusic(wanted);
  }

  /* ---------- the menu music ---------- */
  // menuMusic(true) while a menu is showing, menuMusic(false) when the game screen opens. Calling it again changes nothing, so it can
  // go wherever a screen is drawn. It starts at the first tap, or as soon after that as the loop is drawn, and always from the top.
  // The Music slider sets its volume. The sound effects have their own way out, so turning them off never touches it.
  // secs, for the test page: with true, start that far into the loop; with false, how long the fade takes.
  var wanted = false, theme = null;
  function menuMusic(on, secs) {
    wanted = !!on;
    if (wanted) prepare("menu");
    if (!ctx || (wanted && theme && secs == null)) return;
    var now = ctx.currentTime, fade = wanted ? .15 : secs || 2;
    if (theme) { theme.vol.gain.setTargetAtTime(0, now, fade / 5); theme.node.stop(now + fade); theme = null; }
    if (!wanted || !(drawn.menu || cache.menu)) return;
    var wait = live.some(function (x) { return SOUNDS[x.name].song; }) ? .7 : 0;       // a jackpot song from the game fades first
    if (wait) hush();
    theme = { node: ctx.createBufferSource(), vol: ctx.createGain(), at: now + wait - (secs || 0) };
    theme.node.buffer = buffer("menu"); theme.node.loop = true; theme.vol.gain.value = 0; theme.vol.gain.setTargetAtTime(SOUNDS.menu.gain, now, .15);
    theme.node.connect(theme.vol); theme.vol.connect(music); theme.node.start(now + wait, secs || 0);
  }

  // o: after = seconds from now, size = 1-6 for Pot and Lot, gain, rate (pitch)
  function play(name, o) {
    o = o || {};
    if (name === "lever") pulled = true;
    if (!SOUNDS[name] || !ready()) return null;
    if (name === "say" && live.some(function (x) { return SOUNDS[x.name].song; })) return null;   // the machine's blips are off key, so they stay out of a song
    var b = ctx.createBufferSource(), v = ctx.createGain(), m = miss(name);
    if (name === "lever") hush();
    b.buffer = buffer(name, o.size, m.bad); b.playbackRate.value = (o.rate || 1) * m.rate;
    v.gain.value = SOUNDS[name].gain * (SOUNDS[name].swell ? SOUNDS[name].swell[(o.size || 3) - 1] : 1) * (o.gain == null ? 1 : o.gain) * m.gain;
    b.connect(v); v.connect(master);
    var it = { name: name, node: b, vol: v, missed: !!m.missed, at: ctx.currentTime + (o.after || 0) };
    b.onended = function () { live = live.filter(function (x) { return x !== it; }); v.disconnect(); };
    b.start(it.at); live.push(it);
    if (window.TFSound.onplay) window.TFSound.onplay(name, o);
    return it;
  }
  // A new pull: drop whatever was still queued, and fade a song or a rolling wheel
  function hush() {
    live.forEach(function (x) {
      var now = ctx.currentTime;
      if (x.at > now) try { x.node.stop(); } catch (e) {}
      else if (SOUNDS[x.name].song || x.name === "world" || x.name === "wheel") { x.vol.gain.setTargetAtTime(0, now, .12); try { x.node.stop(now + .7); } catch (e) {} }
    });
  }
  // Everything off. A sound cut dead makes a pop, so it lets go over a few hundredths of a second.
  // spare: names that may ring out if they have already started.
  function silence(spare) {
    live = live.filter(function (x) {
      var now = ctx.currentTime;
      if (spare && x.at <= now + .03 && spare.test(x.name)) return true;
      try { if (x.at > now) x.node.stop(); else { x.vol.gain.setTargetAtTime(0, now, .008); x.node.stop(now + .05); } } catch (e) {}
    });
  }

  /* ---------- the reels ---------- */
  var spin = null, rolled = false, STOPS = ["stop1", "stop2", "stop3", "stop4", "stop2", "stop1"];
  // plan.major is the face-up Major the reel stops on (or just true)
  // About 18 land face up in a run, so on the reels they stay under a win, and a second one in the same spin drops further.
  // Turned over by hand they play at full strength.
  var LANDS = .75;
  function sting(c) { return c && c.inv ? "majorInv" : "major"; }
  // Seconds at which each step passes. The same curve the picture uses: steady run, then slower and slower (p.ease).
  function stepTimes(p) {
    var a = [], cruise = p.run / p.v;
    for (var k = 1; k <= p.run + p.slow; k++) a.push(k <= p.run ? k / p.v : cruise + (p.end - cruise) * (1 - Math.pow(Math.max(0, 1 - (k - p.run) / p.slow), 1 / (p.ease || 2))));
    return a;
  }
  function reels(plans) {
    var s = spin = { items: [], ends: [] }, majors = 0;
    rolled = true;
    plans.forEach(function (p, i) {
      if (!p) return;
      var t = stepTimes(p);
      t.slice(0, -1).forEach(function (sec, k) { s.items.push(play("tick" + (i % 6 + 1), { after: sec, gain: .55 + .45 * k / t.length })); });
      s.items.push(play(STOPS[i % 6], { after: p.end }));
      if (p.major) s.items.push(play(sting(p.major), { after: p.end + .06, gain: majors++ ? .5 : LANDS }));
      s.ends.push({ at: ctx ? ctx.currentTime + p.end : 0, major: p.major });
    });
  }
  function reelsStop() {                      // the player tapped to skip
    if (!spin || !ctx) return;
    var now = ctx.currentTime, left = spin.ends.filter(function (e) { return e.at > now; });
    spin.items.forEach(function (x) { if (x && x.at > now) try { x.node.stop(); } catch (e) {} });
    if (left.length) { play("stop4"); left = left.filter(function (e) { return e.major; }); if (left.length) play(sting(left[left.length - 1].major), { after: .06, gain: LANDS }); }
    spin = null;
  }

  /* ---------- the board: compare with last time and play what changed ---------- */
  var was = null, ending = null, pulled = false;   // pulled: the lever went down since the last board
  function snap(s) {
    var g = s.g, w = g.w || {}, up = {}, at = {}, arcana = {}, moon = (g.hang || []).filter(function (c) { return c && c.s === 4 && c.r === 18 && !c.hidden; })[0];
    [["hand", g.hand], ["hand", g.pair], ["hang", g.hang], ["draw", g.draw]].forEach(function (z) {
      (z[1] || []).forEach(function (c) { if (c) { at[c.id] = z[0]; up[c.id] = !c.hidden; if (c.s === 4) arcana[c.id] = { inv: !!c.inv }; } });
    });
    return { turns: s.wheelTurns, key: (g.practice ? "p" : "") + g.runs, live: !!g.live, spin: g.spin || 0, pot: g.pot || 0, lot: s.lot || 0, at: at, up: up, arcana: arcana, moon: moon ? { id: moon.id, phase: moon.phase || 0, inv: !!moon.inv } : null,
      majors: (g.draw || []).filter(function (c) { return c && c.s === 4 && !c.hidden; }).map(function (c) { return c.id; }),
      dead: (g.dead || []).length, world: (g.hand || []).some(function (c) { return c && c.s === 4 && c.r === 21 && !c.copy && !c.hidden; }),
      bottom: g.bottom ? g.bottom + "@" + g.spin : "", tokens: (g.worldTokens || 0), earned: g.earned || 0,
      wheel: !!w.open, raw: w.result == null ? "" : w.result, taps: w.taps || 0, due: w.due || 0, end: !!g.endAt, left: g.endAt ? g.endAt - g.spin : 0, beat: 0, num: parseInt(g.bottom, 10) || 10, jam: !!s.jam };
  }
  function isPreview(s) { return !!s.g.practice; }
  function board(s) {
    if (!s || !s.g) return;
    var n = snap(s), o = was, viaReels = rolled, spun = rolled || pulled, over = ending; was = n; rolled = pulled = false; ending = null;
    var fresh = !o || o.key !== n.key || !o.live;      // a new run. Practice runs keep the old run number, so a finished board counts too
    // Ragnarok: one beat on the first spin, then two, then four. After a reload it goes by the spins left.
    if (n.end) n.beat = !fresh && o.end ? o.beat + (n.spin !== o.spin ? 1 : 0) : !fresh || spun ? 1 : Math.max(1, (/Ignoble/.test(s.g.bossName || "") ? 3 : 6) - n.left + 1);
    if (over) { end(over, spun); return; }
    if (!n.live || !o && !spun) return;
    if (fresh) {
      if (!isPreview(s) && n.spin > 1) return;    // back to a run already under way: nothing new happened
      o = { live: true, spin: 0, pot: s.g.practice ? n.pot : s.g.stake || n.pot, lot: s.g.practice ? n.lot : 0, at: n.spin ? n.at : {}, up: n.up, majors: [], dead: n.dead, tokens: 0, earned: 0, bottom: "", raw: "", taps: 0, due: 0, turns: n.turns };
    }
    var t = 0, turn = n.spin !== o.spin, moved = "", shown = null;
    function cue(name, wait, x) { x = x || {}; x.after = t; play(name, x); t += wait; }
    Object.keys(n.at).forEach(function (id) {
      if (n.arcana[id] && n.up[id] && o.up[id] === false && !(viaReels && n.at[id] === "draw")) { shown = n.arcana[id]; if (n.at[id] === o.at[id]) return; }
      if (n.at[id] !== o.at[id]) { if (n.at[id] === "hang") moved = "hang"; else if (n.at[id] === "hand" && moved !== "hang") moved = "place"; else if (!turn && !moved) moved = "flip"; }
      else if (!turn && !moved && n.up[id] && !o.up[id]) moved = "flip";
    });
    if (s.revealed && s.revealed.s === 4 && !shown) shown = { inv: !!s.revealed.inv };   // turned over and gone in the same move, like an inverted Fool
    if (moved) cue(moved, .16);
    if (!viaReels) n.majors.forEach(function (id) { if (o.majors.indexOf(id) < 0 && !shown) shown = n.arcana[id]; });
    if (shown) cue(sting(shown), .35);
    if (n.dead > o.dead) cue("die", .2);
    if (n.world && !o.world || n.wheel && !o.wheel) cue("shutter", .3);
    // The warning comes before the scores, so a quick next pull can't cut it off.
    if (turn && n.jam && !o.jam) cue("lastCall", .5); else if (n.end && (turn || !o.end)) cue("doom", [0, .2, .45, .7][Math.min(3, n.beat)], { size: Math.min(3, n.beat), rate: 1 + .05 * Math.min(3, Math.max(0, n.beat - 3)) });
    // The two hidden wheels turn together, under whatever else is happening. Without the reel animation they just land.
    var landing = 0;
    if (n.bottom && n.bottom !== o.bottom && n.world) {
      if (viaReels || !turn) { play("world", { size: n.num }); landing = 2.7; } else cue("stop2", .2);
    }
    // Wheel or Woe turns when it is due, at the start of a round while open, or when the player respins it
    var again = n.taps > o.taps && !turn;
    if (n.raw !== "" && (typeof n.turns === "number" ? n.turns > o.turns : n.raw !== o.raw || again || turn && o.wheel && (o.due === n.spin || n.spin > 1 && n.spin % (s.round || 4) === 1))) {
      var lands = viaReels || again ? 2.35 : 0;
      if (lands) play("wheel"); else if (n.raw !== "Woe" && n.raw !== "Wheel") cue("stop1", .2);
      if (n.raw === "Woe" || n.raw === "Wheel") play(n.raw === "Woe" ? "woe" : "wheelWin", { after: lands || t });
    }
    if (n.tokens > o.tokens) { if (landing) play("token", { after: landing }); else cue("token", .3); }
    // The Moon: phase 1 waxing, 2 full, 3 waning. Inverted, it holds everything back until phase 3.
    var m = o.moon, same = m && n.moon && n.moon.id === m.id, phase = same ? n.moon.phase : m ? m.phase + 1 : 0;
    if (n.earned > o.earned) { var pays = m && turn && phase > m.phase; if (pays && m.inv) cue("moonPay", 1.7); else if (pays && phase === 2) cue("moonFull", .6); else cue("moon", .35); }
    else if (same && n.moon.inv && phase > m.phase && phase < 3) cue("moonWait", .6);
    if (n.pot !== o.pot) cue(n.pot > o.pot ? "potUp" : "potDown", .1 + .045 * sizeOf(n.pot - o.pot), { size: sizeOf(n.pot - o.pot) });
    if (n.lot > n.pot && !(o.lot > o.pot)) cue("ahead", .4);
    else if (n.lot !== o.lot) cue(n.lot > o.lot ? "lotUp" : "lotDown", .1 + .045 * sizeOf(n.lot - o.lot), { size: sizeOf(n.lot - o.lot) });
  }
  // Which ending to play. Only a payout above the stake counts as a win.
  function pickEnding(r) {
    var paid = Number(r.paid) || 0, stake = Number(r.stake) || 0;
    if (/fold/i.test(r.reason || "") && !paid) return "fold";
    if (!paid) return "lose";
    if (paid <= stake) return "short";
    if (r.jackpot || r.reason === "jackpot") return "jackpot";
    return stake > 0 && paid >= stake * window.TFSound.bigWinAt ? "bigWin" : "win";
  }
  // After a pull the last reel lands first, then the ending. After a button press the ending answers at once.
  function end(r, spun) { silence(spun ? /^stop/ : null); play(pickEnding(r), { after: spun ? .25 : 0 }); }

  window.TFSound = {
    version: 2, bigWinAt: 5, sounds: SOUNDS, onplay: null,
    play: play, reels: reels, reelsStop: reelsStop, board: board, silence: silence, unlock: unlock,
    // The run is over. It waits for the next board(), so a loss can't sound before the reels stop.
    end: function (r) { ending = r; }, endingFor: pickEnding,
    count: function () { return live.length; },
    settings: function (s) { ["master", "sfx", "music", "mute"].forEach(function (k) { if (s && s[k] != null) vol[k] = s[k]; }); if (ctx) { master.gain.setTargetAtTime(level(), ctx.currentTime, .01); music.gain.setTargetAtTime(level("music"), ctx.currentTime, .05); } if (!level()) silence(); },
    // The menu music. music(true) on every menu, music(false) in the game. musicAt() = seconds into the loop, or null when it isn't playing.
    music: menuMusic, musicAt: function () { return theme ? Math.max(0, ctx.currentTime - theme.at) % (SOUNDS.menu.loop / OUT) : null; },
    wear: function (n) { if (n != null) wear = n; return wear; },
    tone: function (t) { if (t) setTone(t); return tone; },
    samples: function (name, size) { return cache[name] ? cache[name].getChannelData(0) : drawn[name] || samples(name, size); }, warm: warm, stepTimes: stepTimes, rate: OUT
  };
})();
