import {
  TRACK_HALF_WIDTH,
  findNearestTrackPoint,
  pointAtDistance,
  trackLength
} from './track.js';

const roster = [
  { name: 'YOU', color: '#fff4c8', accent: '#ff623e', player: true },
  { name: 'NOVA', color: '#28d9dd', accent: '#123e61' },
  { name: 'KAI', color: '#fb4c73', accent: '#731c42' },
  { name: 'MILO', color: '#ffd24c', accent: '#644115' },
  { name: 'RHEA', color: '#a583ff', accent: '#392766' },
  { name: 'ACE', color: '#75e56f', accent: '#1c5a45' }
];

export function createCarGrid() {
  return roster.map((driver, index) => {
    const row = Math.floor(index / 2);
    const lane = index % 2 === 0 ? -1 : 1;
    const progress = driver.player ? 8 : -row * 34 - 18;
    const point = pointAtDistance(progress);
    const sideOffset = lane * 25;
    const car = {
      ...driver,
      id: index,
      x: point.x - Math.sin(point.angle) * sideOffset,
      y: point.y + Math.cos(point.angle) * sideOffset,
      angle: point.angle,
      speed: 0,
      progressDistance: progress,
      progressOffset: progress,
      topSpeed: driver.player ? 410 : 335 + (index % 3) * 11,
      acceleration: driver.player ? 184 : 125 + (index % 2) * 8,
      lap: 0,
      finished: false,
      finishTime: null,
      skid: 0
    };
    return car;
  });
}

export function placeCarOnTrack(car, progress, sideOffset = 0) {
  const point = pointAtDistance(progress);
  car.x = point.x - Math.sin(point.angle) * sideOffset;
  car.y = point.y + Math.cos(point.angle) * sideOffset;
  car.angle = point.angle;
  car.progressDistance = progress;
}

export function updatePlayerCar(car, controls, deltaTime) {
  const nearest = findNearestTrackPoint(car.x, car.y);
  const offTrack = nearest.distance > TRACK_HALF_WIDTH * 0.78;
  const accelerationInput = controls.accelerate ? 1 : 0;
  const brakeInput = controls.brake ? 1 : 0;
  const handbrake = controls.handbrake ? 1 : 0;
  const maximumSpeed = car.topSpeed * (offTrack ? 0.42 : 1);

  car.speed += accelerationInput * car.acceleration * deltaTime;
  car.speed -= brakeInput * 270 * deltaTime;
  car.speed -= (handbrake ? 155 : 36) * deltaTime;
  car.speed = Math.max(0, Math.min(maximumSpeed, car.speed));

  const steering = (controls.right ? 1 : 0) - (controls.left ? 1 : 0);
  const speedFactor = 0.26 + Math.min(1, car.speed / 140) * 0.88;
  car.angle += steering * speedFactor * (handbrake ? 2.1 : 1.3) * deltaTime;

  const previousProgress = nearest.progress;
  car.x += Math.cos(car.angle) * car.speed * 0.39 * deltaTime;
  car.y += Math.sin(car.angle) * car.speed * 0.39 * deltaTime;
  const updatedNearest = findNearestTrackPoint(car.x, car.y);

  if (previousProgress > trackLength * 0.86 && updatedNearest.progress < trackLength * 0.14) {
    car.lap += 1;
  }

  car.progressDistance = car.lap * trackLength + updatedNearest.progress;
  car.skid = handbrake && car.speed > 90 ? 1 : 0;
  return { offTrack, nearest: updatedNearest };
}

export function updateAiCar(car, deltaTime, raceTime) {
  if (car.finished) return;

  const paceWave = Math.sin(raceTime * 0.8 + car.id * 1.9) * 10;
  const targetSpeed = car.topSpeed + paceWave;
  car.speed += Math.min(targetSpeed - car.speed, car.acceleration * deltaTime);
  car.speed = Math.max(0, car.speed);
  car.progressDistance += car.speed * 0.39 * deltaTime;
  car.lap = Math.floor(car.progressDistance / trackLength);

  const point = pointAtDistance(car.progressDistance + 8);
  const previous = pointAtDistance(car.progressDistance - 3);
  const laneOffset = Math.sin(raceTime * 0.6 + car.id * 2.6) * 7;
  car.x = point.x - Math.sin(point.angle) * laneOffset;
  car.y = point.y + Math.cos(point.angle) * laneOffset;
  car.angle = Math.atan2(point.y - previous.y, point.x - previous.x);
  car.skid = 0;
}

export function resolveCarCollisions(cars) {
  for (let firstIndex = 0; firstIndex < cars.length; firstIndex += 1) {
    const first = cars[firstIndex];
    for (let secondIndex = firstIndex + 1; secondIndex < cars.length; secondIndex += 1) {
      const second = cars[secondIndex];
      const deltaX = second.x - first.x;
      const deltaY = second.y - first.y;
      const distance = Math.hypot(deltaX, deltaY);
      const minimumDistance = first.player || second.player ? 27 : 23;
      if (distance >= minimumDistance || distance === 0) continue;

      const overlap = minimumDistance - distance;
      const normalX = deltaX / distance;
      const normalY = deltaY / distance;
      const firstWeight = first.player ? 0.68 : 0.5;
      const secondWeight = second.player ? 0.68 : 0.5;
      first.x -= normalX * overlap * firstWeight;
      first.y -= normalY * overlap * firstWeight;
      second.x += normalX * overlap * secondWeight;
      second.y += normalY * overlap * secondWeight;
      first.speed *= 0.91;
      second.speed *= 0.91;
      if (first.player) first.angle -= normalX * 0.035;
      if (second.player) second.angle += normalX * 0.035;
    }
  }
}

export function getRaceOrder(cars) {
  return [...cars].sort((first, second) => second.progressDistance - first.progressDistance);
}
