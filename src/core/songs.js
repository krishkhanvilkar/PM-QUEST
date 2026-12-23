// The score. One tune runs through all of it: up a fifth, then step by step back home. On the night
// train it is alone and in minor. In the city it runs, at the wall it marches, in the dunes it goes
// the long way round. Upstairs, in the morning, it is finally in major.
//
// Chords are names. Melodies are `note:sixteenths`, `-` is a rest, bars are split by `|`.
// Drum rows are sixteenths: `X` hard, `x` normal, `o` soft.
const THEME = 'A4:4 E5:6 D5:2 C5:4 | B4:8 G4:4 A4:4 | F4:4 C5:6 B4:2 A4:4 | G#4:8 B4:4 E5:4 | A4:4 E5:6 D5:2 C5:4 | B4:4 C5:4 D5:4 G5:4 | E5:6 D5:2 C5:4 B4:4 | A4:14 -:2';
const HOME = 'C5:4 G5:6 F5:2 E5:4 | D5:8 B4:4 C5:4 | A4:4 E5:6 D5:2 C5:4 | B4:8 D5:4 G5:4 | C5:4 G5:6 F5:2 E5:4 | D5:4 E5:4 F5:4 B5:4 | A5:6 G5:2 F5:4 E5:4 | D5:4 E5:4 C5:8';
const FAR = 'D4:4 A4:6 G4:2 F#4:4 | Eb4:8 C4:4 D4:4 | G4:4 D5:6 C5:2 Bb4:4 | A4:8 F#4:4 D4:4 | D4:4 A4:6 Bb4:2 A4:4 | G4:4 F#4:4 A4:4 D5:4 | C5:6 Bb4:2 G4:4 Eb4:4 | D4:14 -:2';

export const SONGS = {
  // The first thing anyone hears. Someone is walking towards you and is in no hurry about it
  title: {
    bpm: 104, mix: 0.9, swing: 0.08, room: 0.46, form: ['in', 'hook', 'theme', 'low', 'big', 'hook'], sections: {
      in: { chords: 'Am Am F E7', pad: ['strings', 0.04], choir: 0.02, bass: { p: 'x..x..x...x.x...', v: 0.3, len: 1.8 }, stab: { p: 'X...............', v: 0.05 }, drums: { taiko: 'X.....x.....x.xx', kick: 'x.........x.....', snap: '....x.......x...', hat: 'o.x.o.x.o.x.o.x.' } },
      hook: { chords: 'Am Am F G Am Am F E7', pad: ['warm', 0.036], bass: { p: 'x..x..x.^.x.x.5.', v: 0.3, len: 1.8 }, stab: { p: '......X.........', v: 0.04 }, arp: { p: '..2...3...4...3.', on: 'keys', v: 0.06, up: 12 }, lead: { m: 'A4:3 C5:3 E5:2 D5:2 C5:2 A4:4 | -:4 E5:3 D5:3 C5:2 A4:4 | A4:3 C5:3 F5:2 E5:2 C5:2 A4:4 | B4:3 D5:3 B4:2 G4:8 | A4:3 C5:3 E5:2 D5:2 C5:2 A4:4 | -:4 E5:3 G5:3 E5:2 C5:4 | F5:3 E5:3 C5:2 A4:4 C5:4 | B4:6 G#4:2 E4:4 -:4', on: 'wire', v: 0.27 }, drums: { kick: 'x.....x...x.....', snap: '....x.......x...', clap: '............o...', hat: 'x.o.x.oox.o.x.oo', taiko: 'x.............x.' } },
      theme: { chords: 'Am G F E7 Am G F Am', pad: ['strings', 0.044], choir: 0.022, bass: { p: 'x..x..x.x..x..^.', v: 0.3, len: 1.8 }, arp: { p: '0.2.1.3.2.1.3.2.', on: 'pluck', v: 0.03, up: 12 }, lead: { m: THEME, on: 'horn', v: 0.095 }, drums: { kick: 'x...x...x...x...', snare: '....x.......x..o', snap: '....x.......x...', hat: 'o.x.o.x.o.x.o.x.', taiko: 'x.....x.x.......' } },
      low: { chords: 'F G Am Am', soft: true, pad: ['choir', 0.034], bass: { p: 'x...............', v: 0.3, len: 13 }, lead: { m: 'A4:4 C5:6 B4:2 A4:4 | B4:8 D5:4 G4:4 | A4:14 -:2 | -:16', on: 'keys', v: 0.22 }, drums: { snap: '....x.......x...', taiko: 'o.......o.....oo' }, rise: true },
      big: { chords: 'Am G F E7 Am G F Am', pad: ['strings', 0.05], choir: 0.032, bass: { p: 'xx.xx.x^xx.xx.x^', v: 0.29 }, stab: { p: 'X.....X.....X...', v: 0.05 }, arp: { p: '0213021302130214', on: 'pluck', v: 0.034, up: 24 }, lead: { m: THEME, on: 'horn', v: 0.095, also: ['wire', 0.24, 12] }, drums: { kick: 'x..xx...x..xx.x.', snare: '....X.......X..x', clap: '....x.......x...', hat: 'oxxooxxooxxooxxo', open: '..............x.', taiko: 'X..x..x.X..x.xxx' } },
    },
  },
  // Heels on a platform. Upright bass, brushed drums, a horn that has seen things
  night: {
    bpm: 86, mix: 1.2, swing: 0.16, room: 0.5, form: ['a', 'theme', 'b', 'theme'], sections: {
      a: { chords: 'Em9 Em9 Cmaj7 B7', pad: ['warm', 0.045], bass: { p: 'x.....5.x...^...', v: 0.3, len: 3 }, arp: { p: '....2.....3.....', on: 'keys', v: 0.1, up: 12 }, drums: { ride: 'x...x..xx...x..x', snap: '....x.......x...', kick: 'o.........o.....' } },
      theme: { chords: 'Em9 D Cmaj7 B7 Em9 D Cmaj7 Em9', pad: ['warm', 0.045], bass: { p: 'x.....5.x...^...', v: 0.3, len: 3 }, lead: { m: THEME, by: -5, on: 'horn', v: 0.085 }, arp: { p: '..1...2...3...2.', on: 'keys', v: 0.06, up: 12 }, drums: { ride: 'x...x..xx...x..x', snap: '....x.......x...', kick: 'x.........x.....' } },
      b: { chords: 'Am9 D7 Gmaj7 Cmaj7 Am9 F#m7 B7sus4 B7', pad: ['strings', 0.04], bass: { p: 'x...5...x...^.5.', v: 0.3, len: 2.4 }, lead: { m: 'C5:6 B4:2 A4:8 | A4:6 F#4:2 D4:8 | B4:6 A4:2 G4:4 F#4:4 | E4:14 -:2 | E5:6 D5:2 C5:8 | C#5:6 A4:2 E4:8 | E4:4 F#4:4 A4:4 B4:4 | D#5:14 -:2', on: 'keys', v: 0.17 }, drums: { ride: 'x...x..xx...x..x', snap: '....x.......x...', kick: 'x.........x.....' } },
    },
  },
  // Rain, neon, somebody's wedding two streets over
  city: {
    bpm: 118, mix: 1.1, room: 0.34, form: ['in', 'a', 'theme', 'b', 'low', 'big'], boss: ['chase', 'big', 'chase', 'b'], sections: {
      in: { chords: 'Am9 Am9 Fmaj7 Fmaj7', pad: ['warm', 0.035], bass: { p: 'x..x..x.x..x..x.', v: 0.28 }, arp: { p: '0.2.1.3.2.1.3.2.', on: 'pluck', v: 0.034, up: 12 }, drums: { kick: 'x...x...x...x...', hat: '..x...x...x...x.', na: '..x..x....x..x..', ge: 'x.......x.......' } },
      a: { chords: 'Am9 Fmaj7 Cadd9 G Am9 Fmaj7 Dm9 E7', pad: ['warm', 0.035], bass: { p: 'x.xx.x^.x.xx.x^.', v: 0.28 }, arp: { p: '0213021302130214', on: 'pluck', v: 0.034, up: 12 }, lead: { m: 'E5:3 G5:3 E5:2 D5:3 C5:3 D5:2 | C5:6 A4:6 -:4 | E5:3 G5:3 E5:2 D5:3 C5:3 E5:2 | D5:6 B4:6 -:4 | E5:3 G5:3 E5:2 D5:3 C5:3 D5:2 | C5:6 A4:6 -:4 | F5:3 E5:3 D5:2 F5:3 A5:3 F5:2 | G#5:6 E5:6 -:4', on: 'wire', v: 0.24 }, drums: { kick: 'x...x...x...x..o', snare: '....x.......x...', hat: 'o.x.o.x.o.x.o.xo', na: '..x..x....x..xx.', te: '...o..o....o....', ge: 'x.....x.x.......' } },
      theme: { chords: 'Am G F E7 Am G F Am', pad: ['strings', 0.036], bass: { p: 'x.xx.x^.x.xx.x^.', v: 0.28 }, arp: { p: '0213021302130214', on: 'pluck', v: 0.028, up: 12 }, lead: { m: THEME, on: 'lead', v: 0.07 }, drums: { kick: 'x...x...x...x...', clap: '....x.......x...', snare: '....x.......x..o', hat: 'o.x.o.x.o.x.o.x.', open: '..............x.', ge: 'x.....x.x.......' } },
      b: { chords: 'Dm9 G Em7 Am7 Dm9 G E7sus4 E7', pad: ['strings', 0.04], bass: { p: 'x..x..x.x..x..^.', v: 0.28 }, arp: { p: '0.1.2.3.4.3.2.1.', on: 'keys', v: 0.08, up: 12 }, lead: { m: 'F5:6 E5:2 D5:8 | D5:6 B4:2 G4:8 | G5:6 E5:2 D5:4 B4:4 | C5:12 -:4 | F5:4 A5:6 G5:2 F5:4 | G5:6 D5:2 B4:8 | A4:4 B4:4 D5:4 E5:4 | G#5:12 -:4', on: 'lead', v: 0.066 }, drums: { kick: 'x.....x.x.....x.', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.', na: '..x..x....x..x..', ge: 'x.......x.......' } },
      low: { chords: 'Fmaj7 G Am9 Am9', soft: true, pad: ['warm', 0.05], bass: { p: 'x...............', v: 0.3, len: 12 }, lead: { m: 'A4:4 E5:6 D5:2 C5:4 | B4:8 G4:4 A4:4 | E4:14 -:2 | -:16', on: 'keys', v: 0.2 }, drums: { na: 'x..x..x.x..x.xx.', te: '.o..o..o.o..o...', ge: 'x.....x.....x...' }, rise: true },
      big: { chords: 'Am G F E7 Am G F Am', pad: ['strings', 0.046], choir: 0.02, bass: { p: 'xxx^xx^xxxx^xx^x', v: 0.27 }, arp: { p: '0213421302134214', on: 'pluck', v: 0.034, up: 24 }, lead: { m: THEME, on: 'lead', v: 0.072, also: ['wire', 0.2, 12] }, drums: { kick: 'x...x...x...x.x.', clap: '....x.......x...', snare: '....x.......x..x', hat: 'oxxooxxooxxooxxo', open: '..x...x...x...x.', na: '..x..x....x..xx.', ge: 'x.....x.x.....x.' } },
      chase: { chords: 'Am Am Bb Am F F E7 E7', pad: ['strings', 0.036], bass: { p: 'xxxxxx^xxxxxxx^x', v: 0.28 }, stab: { p: 'X.....X...X.....', v: 0.05 }, arp: { p: '0120120120120123', on: 'pluck', v: 0.034, up: 12 }, lead: { m: 'A4:2 -:2 A4:2 C5:2 E5:4 D5:4 | C5:2 -:2 C5:2 B4:2 A4:8 | D5:2 -:2 D5:2 F5:2 Bb5:4 F5:4 | E5:2 -:2 E5:2 C5:2 A4:8 | A5:4 G5:2 F5:2 C5:8 | A5:4 G5:2 F5:2 A5:8 | G#5:6 E5:2 B4:8 | D5:4 E5:4 G#5:4 B5:4', on: 'lead', v: 0.06 }, drums: { kick: 'x..xx..xx..xx.x.', snare: '....X..o.o..X..x', hat: 'xoxoxoxoxoxoxoxo', taiko: 'x.....x...x.....', na: 'x.xx.xx.x.xx.xx.' } },
    },
  },
  // Every institution has a drum
  wall: {
    bpm: 128, mix: 0.8, room: 0.44, form: ['in', 'a', 'theme', 'b', 'low', 'big'], boss: ['siege', 'big', 'siege', 'theme'], sections: {
      in: { chords: 'Dm Dm Bb C', pad: ['strings', 0.04], choir: 0.02, bass: { p: 'x.......x.......', v: 0.28, len: 6 }, drums: { taiko: 'X..x..x.X..x..xx', snare: 'o.ooo.ooo.ooo.oo' } },
      a: { chords: 'Dm Bb F C Dm Bb Gm A7', pad: ['strings', 0.036], bass: { p: 'x.x.x.x.x.x.x.^.', v: 0.28 }, arp: { p: '0.2.1.2.3.2.1.2.', on: 'pluck', v: 0.034, up: 12 }, lead: { m: 'D5:4 F5:4 A5:8 | G5:3 F5:3 D5:10 | F5:4 A5:4 C6:8 | B5:3 G5:3 E5:10 | D5:4 F5:4 A5:8 | Bb5:6 A5:2 F5:8 | G5:4 Bb5:4 D6:8 | C#6:12 -:4', by: -12, on: 'horn', v: 0.085 }, drums: { kick: 'x.......x.......', taiko: 'x..x..x.x..x..x.', snare: '..o.x.oo..o.x.ox' } },
      theme: { chords: 'Dm C Bb A7 Dm C Bb Dm', pad: ['strings', 0.04], choir: 0.022, bass: { p: 'x.x.x.x.x.x.x.^.', v: 0.28 }, stab: { p: 'X...............', v: 0.05 }, lead: { m: THEME, by: 5, on: 'horn', v: 0.095 }, drums: { kick: 'x...x...x...x...', taiko: 'x..x..x.x..x..x.', snare: '..o.x.oo..o.x.xx' } },
      b: { chords: 'Gm Dm Bb F Gm Dm Eb A7', pad: ['choir', 0.03], bass: { p: 'x...x...x...x...', v: 0.28, len: 3 }, arp: { p: '0.1.2.1.0.1.2.1.', on: 'keys', v: 0.08, up: 12 }, lead: { m: 'Bb4:6 A4:2 G4:8 | A4:6 F4:2 D4:8 | D5:6 C5:2 Bb4:8 | C5:14 -:2 | Bb4:4 D5:4 G5:8 | F5:4 D5:4 A4:8 | G4:4 Bb4:4 Eb5:8 | C#5:4 E5:4 A5:8', on: 'lead', v: 0.06 }, drums: { taiko: 'x.....x...x.....', ride: 'x...x...x...x...', snare: '....o.......o.oo' } },
      low: { chords: 'Bb C Dm Dm', soft: true, pad: ['choir', 0.034], bass: { p: 'x...............', v: 0.28, len: 13 }, lead: { m: 'D5:4 A5:6 G5:2 F5:4 | E5:8 C5:4 D5:4 | A4:14 -:2 | -:16', on: 'wire', v: 0.26 }, drums: { taiko: 'x.......o.......' }, rise: true },
      big: { chords: 'Dm C Bb A7 Dm C Bb Dm', pad: ['strings', 0.048], choir: 0.03, bass: { p: 'xxx.xxx.xxx.xx^x', v: 0.28 }, stab: { p: 'X.....X.........', v: 0.055 }, arp: { p: '0123212301232123', on: 'pluck', v: 0.032, up: 24 }, lead: { m: THEME, by: 5, on: 'horn', v: 0.095, also: ['lead', 0.04, 12] }, drums: { kick: 'x...x...x...x.x.', taiko: 'X..x..x.X..x.xxx', snare: '..o.X.oo..o.X.xx', open: '....x.......x...' } },
      siege: { chords: 'Dm Dm Eb Dm Bb Bb A7 A7', pad: ['strings', 0.038], choir: 0.024, bass: { p: 'x.xxx.xxx.xxx.xx', v: 0.28 }, stab: { p: 'X..X..X.....X...', v: 0.055 }, arp: { p: '0010012000100121', on: 'pluck', v: 0.036, up: 12 }, lead: { m: 'D5:2 -:2 D5:2 F5:2 A5:8 | G5:4 F5:4 D5:8 | Eb5:2 -:2 Eb5:2 G5:2 Bb5:8 | A5:4 F5:4 D5:8 | Bb4:4 D5:4 F5:4 Bb5:4 | A5:4 F5:4 D5:8 | C#5:4 E5:4 G5:4 A5:4 | C#6:12 -:4', by: -12, on: 'horn', v: 0.08 }, drums: { kick: 'x..x..x.x..x..xx', taiko: 'X.xX.xX.X.xX.xXx', snare: '....X.oo....X.xx', hat: 'xoxoxoxoxoxoxoxo' } },
    },
  },
  // Heat, distance, one signal bar
  dunes: {
    bpm: 98, mix: 0.95, swing: 0.06, room: 0.5, form: ['in', 'a', 'theme', 'b', 'low', 'big'], boss: ['storm', 'big', 'storm', 'a'], sections: {
      in: { chords: 'D5 D5 D5 D5', pad: ['choir', 0.028], bass: { p: 'x.......x.......', v: 0.3, len: 7 }, lead: { m: '-:4 D4:2 Eb4:2 F#4:6 Eb4:2 | D4:12 -:4 | -:4 A4:2 Bb4:2 A4:2 G4:2 F#4:4 | Eb4:4 D4:12', on: 'wire', v: 0.3 }, drums: { ge: 'x.....x.........', na: '....x.....x.x...', taiko: 'o...............' } },
      a: { chords: 'D D Eb D Cm Cm Eb D', pad: ['warm', 0.034], bass: { p: 'x..x..x.x..x.5..', v: 0.3, len: 1.8 }, arp: { p: '0.1.2.1.0.2.1.2.', on: 'pluck', v: 0.032, up: 12 }, lead: { m: 'D5:3 Eb5:1 D5:2 C5:2 A4:8 | F#4:2 G4:2 A4:4 Bb4:2 A4:6 | G4:3 A4:1 Bb4:4 G4:8 | F#4:4 A4:4 D5:8 | Eb5:3 D5:1 C5:4 G4:8 | C5:2 D5:2 Eb5:4 D5:2 C5:6 | Bb4:4 G4:4 Eb4:8 | F#4:4 Eb4:4 D4:8', on: 'wire', v: 0.27 }, drums: { kick: 'x.....x.x.......', ge: 'x..x..x.x..x....', na: '....x..x..x.x..x', te: '.oo...o..o...oo.', hat: 'o.o.o.o.o.o.o.o.' } },
      theme: { chords: 'D Cm Gm D D D Cm D', pad: ['strings', 0.04], choir: 0.018, bass: { p: 'x..x..x.x..x.5..', v: 0.3, len: 1.8 }, lead: { m: FAR, by: 12, on: 'lead', v: 0.066 }, drums: { kick: 'x..x..x.x..x..x.', taiko: 'x.....x.....x...', clap: '....x.......x...', na: '..x.x..x..x.x..x', hat: 'x.o.x.o.x.o.x.o.' } },
      b: { chords: 'Gm Cm F Bb Gm Cm D D', pad: ['strings', 0.04], bass: { p: 'x...x...x...x.5.', v: 0.3, len: 2.6 }, arp: { p: '0.1.2.3.2.1.2.1.', on: 'keys', v: 0.08, up: 12 }, lead: { m: 'Bb4:6 A4:2 G4:8 | Eb5:6 D5:2 C5:8 | C5:6 A4:2 F4:8 | D5:14 -:2 | G5:6 F5:2 D5:8 | Eb5:6 D5:2 C5:8 | A4:4 C5:4 D5:8 | F#5:14 -:2', on: 'horn', v: 0.085 }, drums: { kick: 'x.....x.x.....x.', ge: 'x.....x.x.......', na: '....x..x....x..x', ride: 'x...x...x...x...' } },
      low: { chords: 'D5 Cm D5 D5', soft: true, pad: ['choir', 0.034], bass: { p: 'x...............', v: 0.3, len: 13 }, lead: { m: FAR.split(' | ').slice(0, 2).join(' | ') + ' | D4:14 -:2 | -:16', on: 'keys', v: 0.22 }, drums: { ge: 'x.......x.......', te: '..o..o....o..o..' }, rise: true },
      big: { chords: 'D Cm Gm D D D Cm D', pad: ['strings', 0.048], choir: 0.03, bass: { p: 'x.xx.xx.x.xx.x5.', v: 0.29 }, arp: { p: '0121012101210123', on: 'pluck', v: 0.03, up: 24 }, lead: { m: FAR, by: 12, on: 'lead', v: 0.066, also: ['wire', 0.24, 0] }, drums: { kick: 'x..x..x.x..x..x.', taiko: 'X..x..x.X..x.xx.', clap: '....x.......x...', na: 'x.xxx.xxx.xxx.xx', open: '......x.......x.' } },
      storm: { chords: 'D D Eb Eb D D Cm D', pad: ['strings', 0.036], choir: 0.024, bass: { p: 'xx.xx.xxxx.xx.xx', v: 0.29 }, stab: { p: 'X.....X.....X...', v: 0.052 }, arp: { p: '0120120120120121', on: 'pluck', v: 0.034, up: 12 }, lead: { m: 'D5:4 Eb5:2 D5:2 A4:8 | D5:4 Eb5:2 F#5:2 A5:8 | G5:4 Bb5:2 G5:2 Eb5:8 | G5:4 F5:2 Eb5:2 Bb4:8 | A4:4 D5:4 F#5:8 | A5:4 G5:2 F#5:2 D5:8 | Eb5:4 D5:2 C5:2 G4:8 | F#4:4 A4:4 D5:8', on: 'lead', v: 0.06 }, drums: { kick: 'x..x..xxx..x..x.', taiko: 'X.x.X.xxX.x.X.xx', snare: '....X.......X..x', na: 'xxx.xxx.xxx.xxxx', hat: 'xoxoxoxoxoxoxoxo' } },
    },
  },
  // Sand, a lift with no building, nobody shooting. It has all been worth it, but it does not say so yet
  dawn: {
    bpm: 74, mix: 1.15, swing: 0.1, room: 0.62, form: ['a', 'b'], sections: {
      a: { chords: 'Am9 Fmaj7 Cadd9 G', soft: true, pad: ['warm', 0.05], choir: 0.016, bass: { p: 'x...............', v: 0.3, len: 14 }, arp: { p: '0...2...1...3...', on: 'keys', v: 0.11, up: 12 }, lead: { m: 'E5:10 D5:2 C5:4 | A4:14 -:2 | G4:4 C5:4 E5:8 | D5:14 -:2', on: 'wire', v: 0.27 }, drums: { taiko: 'o..o............' } },
      b: { chords: 'Fmaj7 G Am9 E7sus4', soft: true, pad: ['strings', 0.044], choir: 0.024, bass: { p: 'x...............', v: 0.3, len: 14 }, arp: { p: '0.2.1.3.2.4.3.1.', on: 'keys', v: 0.085, up: 12 }, lead: { m: 'A4:4 E5:6 D5:2 C5:4 | B4:8 D5:4 G5:4 | E5:14 -:2 | B4:6 D5:2 E5:8', on: 'horn', v: 0.075, also: ['wire', 0.14, 0] }, drums: { taiko: 'o..o......o.....', snap: '............o...' } },
    },
  },
  // The jacket. Four bars to put it on, then the floor goes, and the key goes with it
  suit: {
    bpm: 90, mix: 0.8, room: 0.52, crash: true, form: ['swing', 'up'], sections: {
      swing: { chords: 'Am G F G', pad: ['strings', 0.052], choir: 0.034, bass: { p: 'x..x..x.x..x..^.', v: 0.31, len: 1.8 }, stab: { p: 'X.........X.....', v: 0.06 }, arp: { p: '0213021302130214', on: 'pluck', v: 0.03, up: 12 }, lead: { m: 'A4:4 E5:6 D5:2 C5:4 | B4:6 D5:2 G5:8 | A5:6 G5:2 E5:4 C5:4 | D5:6 E5:2 G5:4 B5:4', on: 'horn', v: 0.098, also: ['wire', 0.22, 12] }, drums: { kick: 'x.....x.x.......', taiko: 'X..x..x.x..x.xxx', snare: '....x.......x...', snap: '....X.......X...', hat: 'o.x.o.x.o.x.o.xo' }, rise: true },
      up: { chords: 'Cadd9 G Am F Cadd9 G Fmaj7 G', pad: ['strings', 0.05], choir: 0.036, bass: { p: 'x.....x.x...5.^.', v: 0.31, len: 2.4 }, arp: { p: '0213243102132431', on: 'pluck', v: 0.03, up: 12 }, lead: { m: 'C5:4 G5:6 F5:2 E5:4 | D5:6 E5:2 G5:8 | A5:6 G5:2 E5:4 C5:4 | D5:4 F5:4 A5:8 | C6:6 B5:2 G5:8 | D5:4 G5:4 B5:8 | A5:6 G5:2 F5:4 E5:4 | D5:14 -:2', by: -12, on: 'horn', v: 0.098, also: ['wire', 0.2, 12] }, drums: { kick: 'x...x...x...x...', taiko: 'x.....x.....x.x.', clap: '....x.......x...', snap: '....x.......x...', ride: 'x...x...x...x...', hat: '..x...x...x...x.' } },
    },
  },
  // The same tune with the lights on
  office: {
    bpm: 94, mix: 1.1, swing: 0.12, room: 0.42, form: ['a', 'home', 'b', 'home'], sections: {
      a: { chords: 'Fmaj7 G6 Em7 Am9', pad: ['warm', 0.04], bass: { p: 'x.....x...x.....', v: 0.3, len: 3 }, arp: { p: '0.2.1.3.2.4.3.1.', on: 'keys', v: 0.1, up: 12 }, drums: { kick: 'x.......x.o.....', snap: '....x.......x...', hat: 'x.o.x.oox.o.x.o.' } },
      home: { chords: 'Cadd9 G F G Cadd9 G Fmaj7 Cadd9', pad: ['strings', 0.044], choir: 0.012, bass: { p: 'x.....x.x...5.^.', v: 0.3, len: 2.2 }, arp: { p: '0.2.1.3.2.4.3.1.', on: 'keys', v: 0.075, up: 12 }, lead: { m: HOME, on: 'horn', v: 0.075, also: ['wire', 0.16, 0] }, drums: { kick: 'x.....x.x.......', snare: '....o.......o...', snap: '....x.......x...', hat: 'x.o.x.oox.o.x.oo', na: '......x..x....x.', ge: 'x.........x.....' } },
      b: { chords: 'Am9 Em7 Fmaj7 Cadd9 Dm9 Em7 Fmaj7 G', pad: ['strings', 0.044], bass: { p: 'x.....x.x.....^.', v: 0.3, len: 2.4 }, lead: { m: 'E5:6 C5:2 A4:8 | D5:6 B4:2 G4:8 | C5:6 A4:2 F4:4 A4:4 | G4:14 -:2 | F5:6 E5:2 D5:8 | G5:6 E5:2 B4:8 | A4:4 C5:4 E5:4 F5:4 | D5:14 -:2', on: 'wire', v: 0.26 }, arp: { p: '..2...3...4...3.', on: 'keys', v: 0.07, up: 12 }, drums: { kick: 'x.....x.x.......', snap: '....x.......x...', hat: 'x.o.x.oox.o.x.oo', ride: 'x...............' }, rise: true },
    },
  },
};
