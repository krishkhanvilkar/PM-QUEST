// The score. Chords are MIDI notes, one row per bar; patterns are sixteenth notes.
const N = '................';
export const SONGS = {
  // Night train: a slow walk-on. Low brass-like pad, a lone line, heels on concrete.
  night: {
    bpm: 84, pad: 0.05, padUp: 0, bass: 'x.......x..5....', bassLen: 3, bassTone: 420, arp: '0...2...1...2...', arpVol: 0.03, arpAlways: true, arpUp: 12, leadAlways: true, leadVol: 0.05,
    chords: [[52, 55, 59, 62], [52, 55, 58, 62], [48, 52, 55, 59], [47, 51, 54, 57]],
    kick: 'x.........x.....', snare: '....x.......x...', hat: '..x...x...x...x.',
    lead: [[[0, 71, 6], [8, 74, 6]], [[0, 73, 10]], [[0, 71, 4], [6, 67, 8]], [[2, 66, 12]]],
  },
  // The city: bright, wet, running late.
  city: {
    bpm: 122, pad: 0.032, bass: 'x.xx.x^.x.xx.x^.', bassTone: 760, arp: '0213021302130214', arpVol: 0.045, leadVol: 0.062,
    chords: [[57, 60, 64, 67], [53, 57, 60, 64], [48, 52, 55, 59], [55, 59, 62, 65], [57, 60, 64, 67], [53, 57, 60, 64], [50, 53, 57, 60], [52, 56, 59, 62]],
    kick: 'x...x...x...x...', snare: '....x.......x..x', hat: '..x...x...x...x.',
    lead: [[[0, 76, 3], [4, 79, 2], [6, 76, 2], [10, 74, 5]], [[0, 72, 6], [8, 69, 6]], [[0, 71, 3], [4, 72, 2], [6, 74, 2], [10, 79, 5]], [[0, 74, 12]], [[0, 76, 3], [4, 79, 2], [6, 81, 2], [10, 79, 5]], [[0, 76, 6], [8, 72, 6]], [[0, 74, 3], [4, 77, 3], [8, 81, 6]], [[0, 80, 6], [8, 76, 6]]],
  },
  // The dunes: phrygian, heavy, patient.
  dunes: {
    bpm: 96, pad: 0.04, bass: 'x..x..x.x..x.5..', bassTone: 520, bassLen: 1.8, arp: '0.1.2.1.0.3.2.1.', arpVol: 0.036, leadVol: 0.07, swing: 0.08,
    chords: [[50, 53, 57], [51, 55, 58], [50, 53, 57], [48, 51, 55]],
    kick: 'x..x..x.x..x..x.', snare: '....x.....x.....', hat: 'x.x.x.x.x.x.x.x.',
    lead: [[[0, 74, 6], [6, 75, 2], [8, 74, 6]], [[0, 79, 4], [4, 78, 2], [6, 75, 8]], [[0, 74, 3], [3, 72, 3], [6, 70, 3], [10, 69, 6]], [[0, 67, 4], [4, 70, 4], [8, 72, 8]]],
  },
  // The wall: a march with its chin up.
  wall: {
    bpm: 134, pad: 0.036, bass: 'x.x.x.x.x.x.x.x.', bassTone: 640, arp: '0.2.1.2.3.2.1.2.', arpVol: 0.034, leadVol: 0.075,
    chords: [[50, 53, 57], [46, 50, 53], [53, 57, 60], [48, 52, 55], [50, 53, 57], [46, 50, 53], [43, 46, 50], [45, 49, 52]],
    kick: 'x...x...x...x...', snare: '....x..x.x..x...', hat: 'x.x.x.x.x.x.x.x.',
    lead: [[[0, 74, 4], [4, 77, 4], [8, 81, 8]], [[0, 79, 3], [3, 77, 3], [6, 74, 10]], [[0, 77, 4], [4, 81, 4], [8, 84, 8]], [[0, 83, 3], [3, 79, 3], [6, 76, 10]], [[0, 74, 4], [4, 77, 4], [8, 81, 8]], [[0, 82, 6], [6, 81, 2], [8, 77, 8]], [[0, 79, 4], [4, 82, 4], [8, 86, 8]], [[0, 85, 16]]],
  },
  // Morning in the office: resolution. Major at last.
  office: {
    bpm: 92, pad: 0.05, bass: 'x.....x.x.......', bassTone: 480, bassLen: 2.6, arp: '0.2.1.3.2.1.3.2.', arpVol: 0.04, arpAlways: true, leadAlways: true, leadVol: 0.055,
    chords: [[53, 57, 60, 64], [55, 59, 62, 65], [52, 55, 59, 62], [57, 60, 64, 67]],
    kick: 'x.......x.......', snare: '....x.......x...', hat: '..x...x...x...x.',
    lead: [[[0, 76, 6], [8, 79, 6]], [[0, 74, 10]], [[0, 71, 4], [4, 74, 4], [8, 79, 8]], [[0, 76, 14]]],
  },
  none: { bpm: 60, chords: [[60]], bass: N },
};
