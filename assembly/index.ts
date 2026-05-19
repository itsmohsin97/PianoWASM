// How many audio samples we store in memory
const BUFFER_SIZE: i32 = 4096;

// Reserve space in WASM memory for the audio buffer
const buffer = new StaticArray<f32>(BUFFER_SIZE);

// Returns where the buffer starts in memory
// JavaScript needs this to read our samples
export function getBufferPointer(): i32 {
  return changetype<i32>(buffer);
}

// Generate a sine wave and write it into the buffer
// frequency: pitch in Hz (440 = A note)
// sampleRate: usually 44100 (CD quality)
// volume: 0.0 (silent) to 1.0 (full)
export function generateSineWave(
  frequency: f32,
  sampleRate: f32,
  volume: f32
): void {
  const step: f32 = frequency / sampleRate;

  for (let i: i32 = 0; i < BUFFER_SIZE; i++) {
    // Sine wave formula: sin(2π × frequency × time)
    buffer[i] = Mathf.sin(2.0 * Mathf.PI * step * f32(i)) * volume;
  }
}