// Every duration of stages 3–4, in ms, normal and under reduced motion (R-38), each citing where
// it was set (architecture.md, *Time and animation*). Data only.

export const TIMING = {
  placing: { normal: 300, reduced: 0, source: 'S-02 play-origin; C-03 waiting→placing→chosen' },
  returning: { normal: 300, reduced: 0, source: 'S-02 cancel; C-03 chosen→returning→waiting' },
  changing: { normal: 300, reduced: 0, source: 'S-02 change; C-03 chosen→changing→chosen' },
  bloom: { normal: 200, reduced: 0, source: 'S-02 play-origin; C-02 bud→flower, flower→bud' },
  walk: { normal: 400, reduced: 150, source: 'S-02 moving, slide; C-03 walking' },
  hop: { normal: 500, reduced: 150, source: 'S-02 moving, jump; C-03 hopping' },
  landing: { normal: 200, reduced: 0, source: 'C-03 landing: the trace fades, the wings fold' },
  traceStays: { normal: 0, reduced: 500, source: 'S-02 moving, reduced motion; C-03 landing' },
  notHere: { normal: 400, reduced: 400, source: 'S-02 not-here; C-02 not-here' },
  startOver: { normal: 400, reduced: 0, source: 'S-02 start over; C-03 all → returning' },
  wilt: { normal: 2000, reduced: 2000, source: 'S-02 play-stuck: ≈ 2 s; C-02 wilted' },
  wiltBend: { normal: 400, reduced: 0, source: 'C-02 bud → wilted: bends ≈ 0.4 s, straightens ≈ 0.4 s' },
  swing: { normal: 2000, reduced: 2000, source: 'C-05 swinging: one full swing every 2 s' },
  controlFade: { normal: 150, reduced: 0, source: 'S-02 moving-win; C-05 fading' },
  celebration: { normal: 2500, reduced: 2500, source: 'S-02 play-celebration: ≈ 2.5 s (R-27: ≤ 3 s)' },
  waveGap: { normal: 200, reduced: 0, source: 'S-02 play-celebration; C-03 celebrating: 0.2 s apart' },
  celebrationHop: { normal: 300, reduced: 0, source: 'C-03 celebrating: hops ≈ 16 px up and back in 0.3 s' },
  markAppear: { normal: 1000, reduced: 300, source: 'S-01 mark-appearing; C-08 appearing' },
  hintPulse: { normal: 1200, reduced: 0, source: 'S-02 hint-move; C-06 the pulse: one beat every ≈ 1.2 s (reduced: still)' },
  hintGlide: { normal: 300, reduced: 0, source: 'C-06 move → destination: the hand glides ≈ 0.3 s (reduced: jumps)' },
  hintGrow: { normal: 200, reduced: 0, source: 'C-06 move → destination: the ring grows 38 → 42 px, ≈ 0.2 s' },
  resetHold: { normal: 3000, reduced: 3000, source: 'R-18; C-09 holding: the ring fills in 3 s' },
  resetEmpty: { normal: 200, reduced: 200, source: 'C-09 emptying: ≈ 0.2 s (reduced: the same, S-01)' },
  resetFull: { normal: 50, reduced: 50, source: 'C-09 completing: the ring full for one frame, ≤ ≈ 0.1 s' },
  markReplay: { normal: 1000, reduced: 600, source: 'S-01 mark-appearing; C-08 replaying (reduced: 0.3 s each way)' },
};

export function duration(name, reduced) {
  const t = TIMING[name];
  if (!t) throw new Error(`no duration named ${name}`);
  return reduced ? t.reduced : t.normal;
}
