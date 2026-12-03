export const TRACK_WIDTH = 104;
export const TRACK_HALF_WIDTH = TRACK_WIDTH / 2;

const controlPoints = [
  [300, 246], [420, 190], [610, 174], [790, 184], [910, 210],
  [986, 260], [1004, 326], [976, 382], [918, 412], [862, 396],
  [814, 354], [750, 338], [699, 370], [686, 426], [724, 474],
  [810, 510], [938, 527], [1082, 565], [1204, 620], [1270, 690],
  [1260, 752], [1200, 790], [1118, 786], [1018, 752], [916, 709],
  [790, 684], [664, 688], [534, 724], [416, 758], [314, 758],
  [236, 722], [202, 658], [208, 578], [238, 502], [284, 432],
  [326, 360], [338, 294]
];

function interpolatePoint(previous, start, end, next, amount) {
  const amountSquared = amount * amount;
  const amountCubed = amountSquared * amount;
  return {
    x: 0.5 * ((2 * start[0]) + (-previous[0] + end[0]) * amount
      + (2 * previous[0] - 5 * start[0] + 4 * end[0] - next[0]) * amountSquared
      + (-previous[0] + 3 * start[0] - 3 * end[0] + next[0]) * amountCubed),
    y: 0.5 * ((2 * start[1]) + (-previous[1] + end[1]) * amount
      + (2 * previous[1] - 5 * start[1] + 4 * end[1] - next[1]) * amountSquared
      + (-previous[1] + 3 * start[1] - 3 * end[1] + next[1]) * amountCubed)
  };
}

function createTrackSamples() {
  const samples = [];
  const stepsPerSection = 8;

  for (let section = 0; section < controlPoints.length; section += 1) {
    const previous = controlPoints[(section - 1 + controlPoints.length) % controlPoints.length];
    const start = controlPoints[section];
    const end = controlPoints[(section + 1) % controlPoints.length];
    const next = controlPoints[(section + 2) % controlPoints.length];

    for (let step = 0; step < stepsPerSection; step += 1) {
      samples.push(interpolatePoint(previous, start, end, next, step / stepsPerSection));
    }
  }

  let totalDistance = 0;
  samples.forEach((point, index) => {
    const next = samples[(index + 1) % samples.length];
    point.distance = totalDistance;
    point.segmentLength = Math.hypot(next.x - point.x, next.y - point.y);
    totalDistance += point.segmentLength;
  });
  return { samples, length: totalDistance };
}

const circuit = createTrackSamples();
export const trackSamples = circuit.samples;
export const trackLength = circuit.length;

export function pointAtDistance(distance) {
  const wrappedDistance = ((distance % trackLength) + trackLength) % trackLength;
  let low = 0;
  let high = trackSamples.length;

  while (low + 1 < high) {
    const middle = Math.floor((low + high) / 2);
    if (trackSamples[middle].distance <= wrappedDistance) low = middle;
    else high = middle;
  }

  const start = trackSamples[low];
  const end = trackSamples[(low + 1) % trackSamples.length];
  const amount = Math.min(1, (wrappedDistance - start.distance) / Math.max(1, start.segmentLength));
  const x = start.x + (end.x - start.x) * amount;
  const y = start.y + (end.y - start.y) * amount;
  const angle = Math.atan2(end.y - start.y, end.x - start.x);
  return { x, y, angle, distance: wrappedDistance };
}

export function findNearestTrackPoint(x, y) {
  let nearest = null;
  let nearestDistanceSquared = Infinity;

  for (let index = 0; index < trackSamples.length; index += 1) {
    const start = trackSamples[index];
    const end = trackSamples[(index + 1) % trackSamples.length];
    const deltaX = end.x - start.x;
    const deltaY = end.y - start.y;
    const segmentLengthSquared = deltaX * deltaX + deltaY * deltaY;
    const projection = Math.max(0, Math.min(1,
      ((x - start.x) * deltaX + (y - start.y) * deltaY) / segmentLengthSquared));
    const nearestX = start.x + deltaX * projection;
    const nearestY = start.y + deltaY * projection;
    const offsetX = x - nearestX;
    const offsetY = y - nearestY;
    const distanceSquared = offsetX * offsetX + offsetY * offsetY;

    if (distanceSquared < nearestDistanceSquared) {
      nearestDistanceSquared = distanceSquared;
      nearest = {
        x: nearestX,
        y: nearestY,
        distance: Math.sqrt(distanceSquared),
        angle: Math.atan2(deltaY, deltaX),
        progress: start.distance + start.segmentLength * projection
      };
    }
  }

  return nearest;
}
