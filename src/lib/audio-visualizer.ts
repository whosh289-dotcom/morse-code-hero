/**
 * Audio visualizer helper for real-time waveform and pulse rendering
 */
export function drawWaveform(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  isActive: boolean,
  color = "#3b82f6",
  speed = 0.05
) {
  ctx.clearRect(0, 0, width, height);

  // Background grid
  ctx.strokeStyle = "rgba(255, 255, 255, 0.05)";
  ctx.lineWidth = 1;
  const gridSize = 20;
  for (let x = 0; x < width; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y < height; y += gridSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Baseline
  const midY = height / 2;
  ctx.strokeStyle = "rgba(255, 255, 255, 0.15)";
  ctx.beginPath();
  ctx.moveTo(0, midY);
  ctx.lineTo(width, midY);
  ctx.stroke();

  // Active Wave
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = color;
  ctx.beginPath();

  const amplitude = isActive ? height * 0.38 : 2;
  const frequency = isActive ? 0.08 : 0.02;
  const time = performance.now() * speed;

  for (let x = 0; x < width; x++) {
    const y =
      midY +
      Math.sin(x * frequency + time) * amplitude * (isActive ? Math.sin((x / width) * Math.PI) : 1);
    if (x === 0) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
  }

  ctx.stroke();

  // Glow effect when active
  if (isActive) {
    ctx.shadowBlur = 10;
    ctx.shadowColor = color;
    ctx.stroke();
    ctx.shadowBlur = 0;
  }
}
