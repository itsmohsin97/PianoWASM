// How many audio samples we store in memory (10 seconds at 44.1kHz)
const BUFFER_SIZE: i32 = 441000; // 44,100 samples/sec × 10 sec

// Reserve space in WASM memory for the audio buffer
const buffer = new StaticArray<f32>(BUFFER_SIZE);

// Returns where the buffer starts in memory
export function getBufferPointer(): i32 {
  return changetype<i32>(buffer);
}

// Generate a sine wave and write it into the buffer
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