import { encodeWav, renderSound } from './synth.js';

/** Generates sounds off the main thread, so the game never stutters for them. */
self.onmessage = ({ data: names }) => {
  for (const name of names) {
    const file = encodeWav(renderSound(name));
    self.postMessage({ name, file }, [file]);
  }
};
