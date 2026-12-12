export const road = (z: number) => -.32 * z - Math.sin(z * .62) * .65;
export const gems = [[-.45, 8], [.53, 5.6], [0, 3.3]] as const;

export function ground(z: number) {
  return Math.max(0, Math.min(.69, (3.2 - z) * .64));
}

export function createQuest() {
  return {
    active: false, keys: new Set<string>(), collected: new Set<number>(),
    lane: 0, z: 10.6, lift: 0, speedY: 0, stride: 0, swing: 0, facing: 0,
    won: false, opened: false, phrase: 0, flash: 0, update: (_count: number, _won: boolean) => {},
  };
}
export type Quest = ReturnType<typeof createQuest>;

export function advance(q: Quest, dt: number) {
  q.flash = Math.max(0, q.flash - dt * 2);
  if (q.won) return;
  const held = (code: string) => Number(q.keys.has(code));
  const dx = held('right') - held('left');
  const dz = held('down') - held('up');
  const step = dt * 3.6 / Math.max(1, Math.hypot(dx, dz));
  q.lane = Math.max(-1, Math.min(1, q.lane + dx * step));
  q.z = Math.max(.86, Math.min(10.8, q.z + dz * step));
  if (q.keys.delete('jump') && q.lift === 0) q.speedY = 5;
  q.speedY -= 12 * dt;
  q.lift = Math.max(0, q.lift + q.speedY * dt);
  if (!q.lift) q.speedY = 0;
  if (dx || dz) {
    q.stride += 12 * dt;
    const turn = Math.atan2(dx, -dz) - q.facing;
    q.facing += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, 15 * dt);
  }
  q.swing = q.lift ? .55 : (dx || dz) ? Math.sin(q.stride) * .65 : 0;
  gems.forEach(([x, z], index) => {
    if (q.collected.has(index) || Math.hypot(q.lane - x, q.z - z) > .78) return;
    q.collected.add(index);
    q.flash = 1;
    q.update(q.collected.size, false);
  });
  if (q.z < 1.24 && q.collected.size === gems.length && !q.won) {
    q.won = true;
    q.swing = q.lift = q.facing = 0;
    q.keys.clear();
    q.flash = 1;
    q.update(q.collected.size, true);
  }
}

export const gateSong = [0, 3, 1] as const;

export function playGateNote(q: Quest, note: number) {
  if (!q.won || q.opened) return;
  q.phrase = gateSong[q.phrase] === note ? q.phrase + 1 : Number(note === gateSong[0]);
  q.opened = q.phrase === gateSong.length;
  if (q.opened) q.flash = 1;
}
