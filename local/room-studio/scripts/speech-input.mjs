import { readFile } from 'node:fs/promises';

// Some isolated Chrome audio services return silence for file-backed devices.
// Feed the fixture to MediaRecorder in the test page without opening a real mic.
export async function installSpeechInput(context, filename) {
  const wav = await readFile(filename, 'base64');
  await context.addInitScript((data) => {
    if (location.origin !== 'http://127.0.0.1:4178') return;
    navigator.mediaDevices.getUserMedia = async (constraints) => {
      if (!constraints?.audio || constraints.video) throw new Error('Audio-only test input');
      const audio = new AudioContext();
      const source = audio.createBufferSource();
      const output = audio.createMediaStreamDestination();
      try {
        const bytes = Uint8Array.from(atob(data), char => char.charCodeAt(0));
        source.buffer = await audio.decodeAudioData(bytes.buffer);
        source.connect(output);
        await audio.resume();
        source.start();
        return output.stream;
      } catch (error) {
        await audio.close();
        throw error;
      }
    };
  }, wav);
}
