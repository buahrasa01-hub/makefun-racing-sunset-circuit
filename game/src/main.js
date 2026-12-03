import { createCarGrid, getRaceOrder, placeCarOnTrack, resolveCarCollisions, updateAiCar, updatePlayerCar } from './car.js';
import { createInputController } from './input.js';
import { renderGame, VIEW_HEIGHT, VIEW_WIDTH } from './render.js';
import { pointAtDistance, trackLength } from './track.js';

const canvas = document.querySelector('#race-canvas');
const context = canvas.getContext('2d', { alpha: false });
const input = createInputController(canvas);
const shotMode = new URLSearchParams(window.location.search).get('shot');
const isStaticShot = ['cover', 'race', 'finish'].includes(shotMode);

canvas.width = VIEW_WIDTH;
canvas.height = VIEW_HEIGHT;

function createRaceState() {
  const cars = createCarGrid();
  return {
    cars,
    player: cars[0],
    screen: 'menu',
    paused: false,
    countdown: null,
    raceTime: 0,
    bestLap: 0,
    lapStartedAt: 0,
    position: 6,
    order: getRaceOrder(cars),
    lastLap: 0,
    finished: false
  };
}

function resetRace() {
  state = createRaceState();
  state.screen = 'race';
  state.countdown = 3;
}

function createScreenshotScene(mode) {
  const shotState = createRaceState();
  shotState.screen = mode === 'finish' ? 'finish' : 'race';
  shotState.countdown = mode === 'cover' ? -0.22 : null;

  if (mode === 'cover') {
    shotState.player.speed = 0;
    shotState.raceTime = 0.04;
    return shotState;
  }

  if (mode === 'race') {
    const playerDistance = trackLength * 1.48;
    shotState.player.lap = 1;
    shotState.player.speed = 286;
    shotState.player.progressDistance = playerDistance;
    placeCarOnTrack(shotState.player, playerDistance, 4);
    const offsets = [0, 164, -92, 272, -218, 68];
    shotState.cars.forEach((car, index) => {
      if (car.player) return;
      const distance = playerDistance + offsets[index];
      car.progressDistance = distance;
      car.lap = Math.floor(distance / trackLength);
      car.speed = 252 + (index % 3) * 14;
      placeCarOnTrack(car, distance, (index % 2 ? 1 : -1) * (13 + (index % 3) * 3));
    });
    shotState.raceTime = 71.638;
    shotState.bestLap = 36.422;
    shotState.position = getRaceOrder(shotState.cars).findIndex((car) => car.player) + 1;
    shotState.order = getRaceOrder(shotState.cars);
    return shotState;
  }

  const finishDistance = trackLength * 3 + 22;
  shotState.player.lap = 3;
  shotState.player.speed = 242;
  shotState.player.progressDistance = finishDistance;
  shotState.player.finished = true;
  shotState.player.finishTime = 112.476;
  placeCarOnTrack(shotState.player, finishDistance, 4);
  shotState.cars.slice(1).forEach((car, index) => {
    const distance = trackLength * 3 - (index + 1) * 74;
    car.progressDistance = distance;
    car.lap = 2;
    car.speed = 215 - index * 9;
    car.finishTime = [111.992, 113.016, 114.204, 115.628, 117.114][index];
    car.finished = true;
    placeCarOnTrack(car, distance, index % 2 ? 16 : -14);
  });
  shotState.raceTime = 112.476;
  shotState.bestLap = 36.422;
  shotState.position = 2;
  shotState.order = [shotState.cars[1], shotState.player, ...shotState.cars.slice(2)];
  return shotState;
}

let state = isStaticShot ? createScreenshotScene(shotMode) : createRaceState();

function startRace() {
  if (state.screen === 'finish') {
    resetRace();
    return;
  }
  if (state.screen === 'menu') {
    state.screen = 'race';
    state.countdown = 3;
    state.paused = false;
  }
}

function handleRaceActions() {
  const actions = input.consumeActions();
  if (actions.restart) {
    resetRace();
    return;
  }
  if (actions.start) startRace();
  if (actions.togglePause && state.screen === 'race' && state.countdown === null) {
    state.paused = !state.paused;
  }
}

function updateRace(deltaTime) {
  handleRaceActions();
  if (state.screen !== 'race' || state.paused) return;

  if (state.countdown !== null) {
    state.countdown -= deltaTime;
    if (state.countdown < -0.7) state.countdown = null;
  }

  const racing = state.countdown === null || state.countdown < 0;
  if (!racing) return;
  state.raceTime += deltaTime;

  const controls = input.readControls();
  const previousLap = state.player.lap;
  const playerTrackState = updatePlayerCar(state.player, controls, deltaTime);
  if (playerTrackState.offTrack && state.player.speed > 45) state.player.speed -= 65 * deltaTime;

  if (state.player.lap > previousLap) {
    const lapTime = state.raceTime - state.lapStartedAt;
    state.bestLap = state.bestLap === 0 ? lapTime : Math.min(state.bestLap, lapTime);
    state.lapStartedAt = state.raceTime;
  }

  state.cars.slice(1).forEach((car) => updateAiCar(car, deltaTime, state.raceTime));
  resolveCarCollisions(state.cars);
  state.order = getRaceOrder(state.cars);
  state.position = state.order.findIndex((car) => car.player) + 1;

  if (state.player.lap >= 3 && !state.finished) {
    state.finished = true;
    state.player.finished = true;
    state.player.finishTime = state.raceTime;
    state.screen = 'finish';
    state.order.forEach((car, index) => {
      if (car.finishTime === null) car.finishTime = state.raceTime + index * 0.42;
    });
  }

  const now = pointAtDistance(state.player.progressDistance);
  state.player.direction = now.angle;
}

function frame(timestamp) {
  if (frame.previousTimestamp === undefined) frame.previousTimestamp = timestamp;
  const deltaTime = Math.min(0.034, Math.max(0, (timestamp - frame.previousTimestamp) / 1000));
  frame.previousTimestamp = timestamp;

  if (!isStaticShot) updateRace(deltaTime);
  renderGame(context, state);
  window.requestAnimationFrame(frame);
}

window.requestAnimationFrame(frame);
