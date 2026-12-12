import { useEffect, useRef, useState } from 'react';

export const keys = ['A', '←', '↓', '↑', '→'];
const pitches = [392, 440, 494, 587, 659];
const melody = [0, 3, 4, 2, 3, 1, 0, 1, 2, 4, 3, 1, 0, 2, 1, 3];

export function useMusic() {
  const context = useRef<AudioContext>();
  const [playing, setPlaying] = useState(false);

  function note(index: number, soft = false) {
    const audio = context.current ??= new AudioContext();
    if (audio.state === 'suspended') void audio.resume();
    const voice = audio.createOscillator();
    const volume = audio.createGain();
    const now = audio.currentTime;
    voice.frequency.value = pitches[index] * (soft ? .5 : 1);
    volume.gain.setValueAtTime(.001, now);
    volume.gain.linearRampToValueAtTime(soft ? .055 : .14, now + .035);
    volume.gain.exponentialRampToValueAtTime(.0001, now + 1.25);
    voice.connect(volume).connect(audio.destination);
    voice.start(now);
    voice.stop(now + 1.3);
  }

  useEffect(() => {
    if (!playing) return;
    let i = 1;
    const timer = window.setInterval(() => {
      if (!document.hidden) note(melody[i++ % melody.length], true);
    }, 495);
    return () => window.clearInterval(timer);
  }, [playing]);
  useEffect(() => () => { void context.current?.close(); }, []);

  return { note, playing, toggle: () => {
    if (!playing) note(melody[0], true);
    setPlaying(!playing);
  }};
}
