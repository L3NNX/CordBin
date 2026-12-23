// The browser measures only the first leg. Pace the meter using the full
// round trip, including the server's encryption and Discord acknowledgement.
export function createUploadTracker(fileSize, report) {
  let averageMs;
  let highWaterMark = 0;
  return async function trackChunk(confirmedBytes, chunkSize, send) {
    const started = performance.now();
    const span = 100 * chunkSize / fileSize;
    const pace = span / Math.max(1, averageMs ?? 2400);
    const update = (fraction) => {
      const bytes = confirmedBytes + chunkSize * fraction;
      highWaterMark = Math.max(highWaterMark, bytes);
      report({
        progress: Math.min(99.99, 100 * highWaterMark / fileSize),
        pace,
        finalizing: fraction === 1 && confirmedBytes + chunkSize === fileSize,
        retrying: false,
      });
    };

    update(0);
    try {
      await send(({ loaded, total }) => {
        if (total) update(Math.min(1, loaded / total));
      });
    } catch (error) {
      report({ retrying: true, finalizing: false });
      throw error;
    }
    const duration = performance.now() - started;
    averageMs = averageMs === undefined ? duration : 0.6 * averageMs + 0.4 * duration;
    update(1);
  };
}
