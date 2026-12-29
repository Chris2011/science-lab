import { onScopeDispose, ref } from 'vue';

export interface Tone {
  /** Hz of each tone that sounds together with the others. */
  readonly frequencies: readonly number[];
  /** Strength of the 1st, 2nd, 3rd … partial. */
  readonly partials: readonly number[];
}

/** Quiet on purpose: nobody knows how loud the device is set. */
const VOLUME = 0.12;
/** Seconds; without it the start and end would click. */
const FADE = 0.04;

/** Plays tones through the loudspeaker until `stop`, or until the page is left. */
export function useTone() {
  const playing = ref(false);
  let context: AudioContext | undefined;
  let volume: GainNode | undefined;
  let voices: OscillatorNode[] = [];

  function stop() {
    if (context && volume) {
      volume.gain.setTargetAtTime(0, context.currentTime, FADE / 3);
      for (const voice of voices) {
        voice.stop(context.currentTime + FADE * 2);
      }
    }
    voices = [];
    playing.value = false;
  }

  function play({ frequencies, partials }: Tone) {
    stop();
    context ??= new AudioContext();
    void context.resume();
    const { currentTime } = context;
    volume = context.createGain();
    volume.gain.setValueAtTime(0, currentTime);
    volume.gain.linearRampToValueAtTime(VOLUME / frequencies.length, currentTime + FADE);
    volume.connect(context.destination);
    const wave = context.createPeriodicWave(new Float32Array(partials.length + 1), new Float32Array([0, ...partials]));
    voices = frequencies.map((frequency) => {
      const voice = context!.createOscillator();
      voice.setPeriodicWave(wave);
      voice.frequency.value = frequency;
      voice.connect(volume!);
      voice.start();
      return voice;
    });
    playing.value = true;
  }

  /** Changes the pitch without starting again. */
  function tune(frequencies: readonly number[]) {
    for (const [i, voice] of voices.entries()) {
      voice.frequency.setTargetAtTime(frequencies[i]!, context!.currentTime, 0.01);
    }
  }

  /** Plays one tone whose pitch follows `curve` (Hz, evenly spread over `seconds`). */
  function glide(curve: readonly number[], partials: readonly number[], seconds: number) {
    play({ frequencies: [curve[0]!], partials });
    const [voice] = voices;
    voice!.frequency.cancelScheduledValues(0);
    voice!.frequency.setValueCurveAtTime(new Float32Array(curve), context!.currentTime, seconds);
    voice!.stop(context!.currentTime + seconds);
    voice!.addEventListener('ended', () => {
      if (voices[0] === voice) {
        voices = [];
        playing.value = false;
      }
    });
  }

  onScopeDispose(() => {
    stop();
    // after the tone has faded
    setTimeout(() => void context?.close(), 200);
  });
  return { playing, play, stop, tune, glide };
}
