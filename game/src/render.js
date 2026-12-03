import { trackSamples, trackLength, TRACK_WIDTH, pointAtDistance } from './track.js';

export const VIEW_WIDTH = 1600;
export const VIEW_HEIGHT = 1000;

const palette = {
  ink: '#192238',
  cream: '#fff6df',
  coral: '#ff694a',
  gold: '#ffd36a',
  teal: '#53ded5'
};

function traceCircuit(context) {
  context.beginPath();
  context.moveTo(trackSamples[0].x, trackSamples[0].y);
  for (let index = 1; index < trackSamples.length; index += 1) {
    context.lineTo(trackSamples[index].x, trackSamples[index].y);
  }
  context.closePath();
}

function drawGrass(context) {
  context.fillStyle = '#4b9e62';
  context.fillRect(0, 0, 1600, 1000);
  const glow = context.createRadialGradient(770, 460, 80, 770, 460, 900);
  glow.addColorStop(0, 'rgba(174, 213, 102, 0.26)');
  glow.addColorStop(1, 'rgba(21, 67, 54, 0.2)');
  context.fillStyle = glow;
  context.fillRect(0, 0, 1600, 1000);

  context.save();
  context.globalAlpha = 0.12;
  context.strokeStyle = '#d7e599';
  context.lineWidth = 2;
  for (let x = 24; x < 1600; x += 42) {
    context.beginPath();
    context.moveTo(x, 155);
    context.lineTo(x + 150, 1000);
    context.stroke();
  }
  context.restore();
}

function drawTree(context, x, y, scale = 1) {
  context.save();
  context.translate(x, y);
  context.scale(scale, scale);
  context.fillStyle = 'rgba(18, 48, 42, 0.35)';
  context.beginPath();
  context.ellipse(5, 10, 19, 9, 0, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = '#74563d';
  context.fillRect(-3, -1, 7, 17);
  context.fillStyle = '#1d674f';
  context.beginPath();
  context.arc(-4, -7, 14, 0, Math.PI * 2);
  context.arc(8, -4, 13, 0, Math.PI * 2);
  context.arc(2, -14, 13, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = '#5eaa63';
  context.beginPath();
  context.arc(-4, -10, 7, 0, Math.PI * 2);
  context.arc(7, -8, 6, 0, Math.PI * 2);
  context.fill();
  context.restore();
}

function drawScenery(context) {
  const treeRows = [
    [82, 180, 1.1], [145, 145, 0.9], [1100, 142, 0.9], [1200, 170, 1.05],
    [1375, 240, 1], [1415, 355, 0.86], [1400, 480, 1.1], [1355, 850, 0.95],
    [1190, 864, 1.1], [1050, 878, 0.85], [665, 844, 1], [545, 854, 0.85],
    [125, 808, 1], [115, 670, 0.85], [130, 500, 1.05], [130, 360, 0.85],
    [460, 124, 0.8], [755, 122, 1], [875, 130, 0.85]
  ];
  treeRows.forEach(([x, y, scale]) => drawTree(context, x, y, scale));

  context.save();
  context.translate(390, 118);
  context.fillStyle = '#6e3d3e';
  context.fillRect(0, 0, 355, 52);
  context.fillStyle = '#f2bd83';
  context.fillRect(8, 7, 339, 5);
  context.fillStyle = '#243247';
  for (let row = 0; row < 2; row += 1) {
    for (let seat = 0; seat < 21; seat += 1) {
      context.fillRect(13 + seat * 15, 17 + row * 13, 9, 8);
    }
  }
  context.fillStyle = '#ffe0a7';
  context.font = '700 12px system-ui, sans-serif';
  context.fillText('SUNSET GRANDSTAND', 97, 48);
  context.restore();

  context.save();
  context.translate(1325, 400);
  context.rotate(Math.PI / 2);
  context.fillStyle = '#e7dfc9';
  context.fillRect(-105, -12, 210, 26);
  context.fillStyle = '#e95953';
  for (let block = 0; block < 10; block += 1) {
    context.fillRect(-95 + block * 21, -12, 10, 26);
  }
  context.restore();
}

function drawCircuit(context) {
  context.save();
  traceCircuit(context);
  context.lineJoin = 'round';
  context.lineCap = 'round';
  context.strokeStyle = 'rgba(28, 46, 39, 0.34)';
  context.lineWidth = TRACK_WIDTH + 42;
  context.stroke();
  context.strokeStyle = '#e9dfcc';
  context.lineWidth = TRACK_WIDTH + 22;
  context.stroke();
  context.strokeStyle = '#ed5c50';
  context.lineWidth = TRACK_WIDTH + 17;
  context.setLineDash([28, 28]);
  context.stroke();
  context.setLineDash([]);
  context.strokeStyle = '#343b48';
  context.lineWidth = TRACK_WIDTH;
  context.stroke();

  const road = context.createLinearGradient(0, 170, 0, 810);
  road.addColorStop(0, '#555c66');
  road.addColorStop(0.48, '#414954');
  road.addColorStop(1, '#353d48');
  context.strokeStyle = road;
  context.lineWidth = TRACK_WIDTH - 14;
  context.stroke();
  context.setLineDash([15, 20]);
  context.strokeStyle = 'rgba(255, 229, 176, 0.45)';
  context.lineWidth = 3;
  context.stroke();
  context.restore();

  drawStartLine(context);
  drawTrackSigns(context);
}

function drawStartLine(context) {
  const point = pointAtDistance(0);
  context.save();
  context.translate(point.x, point.y);
  context.rotate(point.angle);
  const square = 10;
  const rows = Math.ceil(TRACK_WIDTH / square);
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < 2; column += 1) {
      context.fillStyle = (row + column) % 2 === 0 ? '#fff8e9' : '#202638';
      context.fillRect(-square + column * square, -TRACK_WIDTH / 2 + row * square, square, square);
    }
  }
  context.restore();
}

function drawTrackSigns(context) {
  const signs = [
    { x: 505, y: 139, text: 'PIT LANE  →', color: '#f3d89c' },
    { x: 1026, y: 465, text: 'SUNSET S', color: '#fff0d3' },
    { x: 688, y: 616, text: 'APEX 02', color: '#c5e6ab' }
  ];
  signs.forEach(({ x, y, text, color }) => {
    context.save();
    context.translate(x, y);
    context.rotate(-0.035);
    context.fillStyle = 'rgba(25, 34, 56, 0.66)';
    context.fillRect(-47, -12, 94, 24);
    context.strokeStyle = 'rgba(255, 246, 223, 0.56)';
    context.strokeRect(-47, -12, 94, 24);
    context.fillStyle = color;
    context.font = '800 10px system-ui, sans-serif';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(text, 0, 0);
    context.restore();
  });
}

function drawSpeedStreaks(context, car, raceTime) {
  if (!car.player || car.speed < 235) return;
  context.save();
  context.translate(car.x, car.y);
  context.rotate(car.angle);
  context.globalAlpha = 0.18 + Math.sin(raceTime * 20) * 0.04;
  context.strokeStyle = '#fff0bc';
  context.lineWidth = 3;
  for (let streak = 0; streak < 7; streak += 1) {
    const side = (streak - 3) * 13;
    context.beginPath();
    context.moveTo(-28 - (streak % 3) * 10, side);
    context.lineTo(-62 - (streak % 4) * 13, side);
    context.stroke();
  }
  context.restore();
}

function drawCar(context, car, raceTime) {
  drawSpeedStreaks(context, car, raceTime);
  context.save();
  context.translate(car.x, car.y);
  context.rotate(car.angle);
  context.fillStyle = 'rgba(13, 23, 34, 0.4)';
  context.beginPath();
  context.ellipse(2, 5, 23, 14, 0, 0, Math.PI * 2);
  context.fill();

  if (car.skid > 0) {
    context.strokeStyle = 'rgba(31, 30, 37, 0.38)';
    context.lineWidth = 5;
    for (const side of [-8, 8]) {
      context.beginPath();
      context.moveTo(-18, side);
      context.lineTo(-37, side + 2);
      context.stroke();
    }
  }

  context.fillStyle = '#171d28';
  [[-10, -11], [10, -11], [-10, 11], [10, 11]].forEach(([x, y]) => {
    context.beginPath();
    context.roundRect(x - 5, y - 3, 11, 7, 2);
    context.fill();
  });

  context.fillStyle = car.color;
  context.beginPath();
  context.moveTo(22, 0);
  context.lineTo(14, -9);
  context.lineTo(5, -12);
  context.lineTo(-12, -11);
  context.lineTo(-20, -7);
  context.lineTo(-22, 0);
  context.lineTo(-20, 7);
  context.lineTo(-12, 11);
  context.lineTo(5, 12);
  context.lineTo(14, 9);
  context.closePath();
  context.fill();
  context.strokeStyle = 'rgba(255,255,255,0.75)';
  context.lineWidth = 1.5;
  context.stroke();

  context.fillStyle = car.accent;
  context.beginPath();
  context.moveTo(12, -7);
  context.lineTo(5, -8);
  context.lineTo(-5, -7);
  context.lineTo(-5, 7);
  context.lineTo(5, 8);
  context.lineTo(12, 7);
  context.closePath();
  context.fill();
  context.fillStyle = '#b7dce0';
  context.beginPath();
  context.moveTo(8, -6);
  context.lineTo(3, -6);
  context.lineTo(0, -4);
  context.lineTo(0, 4);
  context.lineTo(3, 6);
  context.lineTo(8, 6);
  context.closePath();
  context.fill();
  context.fillStyle = '#fff3d0';
  context.fillRect(18, -5, 3, 3);
  context.fillRect(18, 2, 3, 3);
  context.fillStyle = '#ff454d';
  context.fillRect(-21, -5, 3, 3);
  context.fillRect(-21, 2, 3, 3);
  context.restore();

  context.save();
  context.font = car.player ? '900 13px system-ui, sans-serif' : '800 12px system-ui, sans-serif';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  const labelWidth = car.name.length * 8 + 18;
  context.fillStyle = car.player ? '#fff1be' : 'rgba(20, 30, 46, 0.8)';
  context.beginPath();
  context.roundRect(car.x - labelWidth / 2, car.y - 34, labelWidth, 19, 8);
  context.fill();
  context.fillStyle = car.player ? '#3b2d30' : '#fff9e8';
  context.fillText(car.name, car.x, car.y - 24);
  context.restore();
}

function drawPanel(context, x, y, width, height, alpha = 0.9) {
  context.save();
  context.fillStyle = `rgba(25, 34, 56, ${alpha})`;
  context.beginPath();
  context.roundRect(x, y, width, height, 18);
  context.fill();
  context.strokeStyle = 'rgba(255, 240, 203, 0.18)';
  context.lineWidth = 1.5;
  context.stroke();
  context.restore();
}

function drawTopHud(context, state) {
  const gradient = context.createLinearGradient(0, 0, 1600, 0);
  gradient.addColorStop(0, '#ee7858');
  gradient.addColorStop(0.46, '#b76058');
  gradient.addColorStop(1, '#435466');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 1600, 156);
  context.fillStyle = 'rgba(255, 216, 157, 0.23)';
  context.fillRect(0, 150, 1600, 6);

  context.fillStyle = '#fff1d3';
  context.font = '900 21px system-ui, sans-serif';
  context.textAlign = 'left';
  context.fillText('SUNSET CIRCUIT', 44, 39);
  context.fillStyle = '#ffd46f';
  context.font = '1000 39px system-ui, sans-serif';
  context.fillText('GP', 42, 84);
  context.fillStyle = 'rgba(255, 245, 221, 0.78)';
  context.font = '700 13px system-ui, sans-serif';
  context.fillText('GOLDEN HOUR  •  3 LAPS  •  GRAND PRIX', 44, 112);

  drawStatCard(context, 254, 24, 176, 'LAP', `${Math.min(state.player.lap + 1, 3)} / 3`, '#ffd36a');
  drawStatCard(context, 444, 24, 176, 'POS', `${String(state.position).padStart(2, '0')} / 06`, '#63e2d7');
  drawStatCard(context, 634, 24, 212, 'SPEED', `${Math.round(state.player.speed)} km/h`, '#ff9277');

  context.fillStyle = 'rgba(255, 246, 223, 0.7)';
  context.font = '800 11px system-ui, sans-serif';
  context.textAlign = 'right';
  context.fillText('RACE TIME', 1538, 42);
  context.fillStyle = '#fff3d6';
  context.font = '900 29px ui-monospace, SFMono-Regular, monospace';
  context.fillText(formatTime(state.raceTime), 1538, 74);
  context.fillStyle = 'rgba(255, 246, 223, 0.68)';
  context.font = '700 12px system-ui, sans-serif';
  context.fillText(`BEST  ${state.bestLap ? formatTime(state.bestLap) : '--:--.---'}`, 1538, 105);
  context.fillText('P  PAUSE     R  RESTART', 1538, 132);
}

function drawStatCard(context, x, y, width, label, value, accent) {
  drawPanel(context, x, y, width, 108, 0.57);
  context.fillStyle = accent;
  context.font = '900 12px system-ui, sans-serif';
  context.textAlign = 'left';
  context.fillText(label, x + 17, y + 24);
  context.fillStyle = '#fff6df';
  context.font = label === 'SPEED' ? '1000 30px system-ui, sans-serif' : '1000 38px system-ui, sans-serif';
  context.fillText(value, x + 16, y + 72);
}

function mapPoint(point, x, y, width, height) {
  return {
    x: x + 13 + ((point.x - 150) / 1200) * (width - 26),
    y: y + 12 + ((point.y - 145) / 680) * (height - 24)
  };
}

function drawMinimap(context, cars) {
  const x = 36;
  const y = 816;
  const width = 265;
  const height = 146;
  drawPanel(context, x, y, width, height, 0.88);
  context.fillStyle = '#ffd36a';
  context.font = '900 12px system-ui, sans-serif';
  context.textAlign = 'left';
  context.fillText('CIRCUIT MAP', x + 16, y + 23);

  context.beginPath();
  trackSamples.forEach((sample, index) => {
    const mapped = mapPoint(sample, x, y + 8, width, height - 16);
    if (index === 0) context.moveTo(mapped.x, mapped.y);
    else context.lineTo(mapped.x, mapped.y);
  });
  context.closePath();
  context.lineJoin = 'round';
  context.strokeStyle = 'rgba(229, 224, 209, 0.28)';
  context.lineWidth = 12;
  context.stroke();
  context.strokeStyle = '#79838c';
  context.lineWidth = 7;
  context.stroke();
  context.strokeStyle = '#f1ca81';
  context.lineWidth = 1.5;
  context.stroke();

  cars.forEach((car) => {
    const mapped = mapPoint(car, x, y + 8, width, height - 16);
    context.fillStyle = car.player ? '#fff6df' : car.color;
    context.beginPath();
    context.arc(mapped.x, mapped.y, car.player ? 5 : 3.6, 0, Math.PI * 2);
    context.fill();
    if (car.player) {
      context.strokeStyle = '#ff7859';
      context.lineWidth = 2;
      context.stroke();
    }
  });
}

function drawButton(context, x, y, width, height, label, sublabel = '') {
  drawPanel(context, x, y, width, height, 0.8);
  context.fillStyle = '#fff1d3';
  context.font = '900 15px system-ui, sans-serif';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText(label, x + width / 2, y + (sublabel ? 21 : height / 2));
  if (sublabel) {
    context.fillStyle = 'rgba(255, 242, 218, 0.58)';
    context.font = '700 9px system-ui, sans-serif';
    context.fillText(sublabel, x + width / 2, y + 39);
  }
}

function drawControlButtons(context) {
  drawButton(context, 1242, 876, 62, 62, '←');
  drawButton(context, 1312, 876, 62, 62, '↓', 'BRAKE');
  drawButton(context, 1382, 876, 62, 62, '→');
  drawButton(context, 1452, 876, 104, 62, '▲ GAS', 'ACCELERATE');
  drawButton(context, 1312, 944, 132, 38, 'HANDBRAKE');
  context.fillStyle = 'rgba(255, 246, 223, 0.72)';
  context.font = '700 11px system-ui, sans-serif';
  context.textAlign = 'right';
  context.fillText('WASD / ARROWS  •  SPACE  DRIFT', 1555, 966);
}

function drawRaceBanner(context, state) {
  if (state.countdown === null || state.countdown < -0.7 || state.countdown > 3) return;
  const value = state.countdown <= 0 ? 'GO!' : String(Math.ceil(state.countdown));
  context.save();
  context.translate(800, 445);
  context.rotate(-0.045);
  context.fillStyle = 'rgba(25, 34, 56, 0.88)';
  context.beginPath();
  context.roundRect(-154, -88, 308, 176, 28);
  context.fill();
  context.strokeStyle = '#ffd36a';
  context.lineWidth = 4;
  context.stroke();
  context.fillStyle = '#ffd36a';
  context.textAlign = 'center';
  context.font = '1000 20px system-ui, sans-serif';
  context.fillText(value === 'GO!' ? 'LIGHTS OUT' : 'GET READY', 0, -37);
  context.fillStyle = value === 'GO!' ? '#6ff1b3' : '#fff4d8';
  context.font = '1000 82px system-ui, sans-serif';
  context.fillText(value, 0, 52);
  context.restore();
}

function drawStateOverlay(context, state) {
  if (state.screen === 'race' && !state.paused) return;

  context.fillStyle = 'rgba(17, 25, 42, 0.58)';
  context.fillRect(0, 156, VIEW_WIDTH, VIEW_HEIGHT - 156);
  const isFinished = state.screen === 'finish';
  const panelWidth = isFinished ? 580 : 540;
  const panelHeight = isFinished ? 520 : 430;
  const panelX = (VIEW_WIDTH - panelWidth) / 2;
  const panelY = 220;
  drawPanel(context, panelX, panelY, panelWidth, panelHeight, 0.96);

  context.textAlign = 'center';
  context.fillStyle = '#ffd36a';
  context.font = '900 15px system-ui, sans-serif';
  context.fillText(isFinished ? 'CHEQUERED FLAG' : 'GOLDEN HOUR GRAND PRIX', 800, panelY + 49);
  context.fillStyle = '#fff5dc';
  context.font = '1000 44px system-ui, sans-serif';
  context.fillText(isFinished ? 'FINISH!' : state.paused ? 'RACE PAUSED' : 'SUNSET CIRCUIT GP', 800, panelY + 105);

  if (isFinished) {
    context.fillStyle = '#63e2d7';
    context.font = '900 28px system-ui, sans-serif';
    context.fillText(`P${state.position}  •  ${formatTime(state.raceTime)}`, 800, panelY + 154);
    context.fillStyle = 'rgba(255, 246, 223, 0.62)';
    context.font = '800 11px system-ui, sans-serif';
    context.fillText('FINAL CLASSIFICATION', 800, panelY + 194);
    state.order.forEach((car, index) => {
      const rowY = panelY + 218 + index * 31;
      context.fillStyle = index === 0 ? '#ffd36a' : '#fff5dc';
      context.font = '800 17px system-ui, sans-serif';
      context.textAlign = 'left';
      context.fillText(`${String(index + 1).padStart(2, '0')}   ${car.name}`, 555, rowY);
      context.textAlign = 'right';
      context.fillText(car.finishTime ? formatTime(car.finishTime) : formatTime(state.raceTime), 1045, rowY);
    });
  } else {
    context.fillStyle = 'rgba(255, 246, 223, 0.77)';
    context.font = '700 17px system-ui, sans-serif';
    context.fillText('A fast, flowing lap beneath the last light.', 800, panelY + 145);
    context.fillText('Find the racing line. Own the final corner.', 800, panelY + 174);
    const buttonText = state.paused ? 'RESUME RACE' : 'START YOUR ENGINE';
    drawButton(context, 650, panelY + 223, 300, 68, buttonText);
    context.fillStyle = 'rgba(255, 246, 223, 0.68)';
    context.font = '700 12px system-ui, sans-serif';
    context.fillText('DRIVE  WASD / ARROWS       DRIFT  SPACE       PAUSE  P', 800, panelY + 329);
    context.fillText('CLICK THE PEDALS OR USE YOUR KEYBOARD', 800, panelY + 356);
  }

  if (isFinished) drawButton(context, 650, panelY + 446, 300, 55, 'RACE AGAIN');
}

export function formatTime(time) {
  const safeTime = Math.max(0, time || 0);
  const minutes = Math.floor(safeTime / 60);
  const seconds = Math.floor(safeTime % 60);
  const milliseconds = Math.floor((safeTime % 1) * 1000);
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}.${String(milliseconds).padStart(3, '0')}`;
}

export function renderGame(context, state) {
  context.clearRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  const sky = context.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
  sky.addColorStop(0, '#ed9b73');
  sky.addColorStop(0.17, '#d78a6a');
  sky.addColorStop(1, '#392f49');
  context.fillStyle = sky;
  context.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);

  context.save();
  context.beginPath();
  context.rect(0, 156, VIEW_WIDTH, VIEW_HEIGHT - 156);
  context.clip();
  drawGrass(context);
  drawScenery(context);
  drawCircuit(context);
  state.cars.forEach((car) => drawCar(context, car, state.raceTime));
  context.restore();

  drawTopHud(context, state);
  drawMinimap(context, state.cars);
  drawControlButtons(context);
  drawRaceBanner(context, state);
  drawStateOverlay(context, state);
}
