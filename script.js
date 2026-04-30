const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreText = document.getElementById("scoreText");
const bestText = document.getElementById("bestText");
const stateText = document.getElementById("stateText");
const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlayTitle");
const overlayText = document.getElementById("overlayText");
const startBtn = document.getElementById("startBtn");
const resetBtn = document.getElementById("resetBtn");

const W = canvas.width;
const H = canvas.height;

let bestScore = Number(localStorage.getItem("olfxFlappyBest") || 0);
bestText.textContent = bestScore;

const game = {
  running: false,
  over: false,
  started: false,
  frame: 0,
  score: 0,
  speed: 2.55,
  gravity: 0.36,
  jump: -7.1,
  pipes: [],
  particles: [],
};

const bird = {
  x: 105,
  y: H / 2,
  r: 17,
  velocity: 0,
  rotation: 0,
};

function resetGame() {
  game.running = true;
  game.over = false;
  game.started = true;
  game.frame = 0;
  game.score = 0;
  game.speed = 2.55;
  game.pipes = [];
  game.particles = [];
  bird.y = H / 2;
  bird.velocity = 0;
  bird.rotation = 0;
  scoreText.textContent = "0";
  stateText.textContent = "Jugando";
  overlay.classList.remove("active");
  spawnPipe();
}

function flap() {
  if (!game.started || game.over) {
    resetGame();
    return;
  }

  if (game.running) {
    bird.velocity = game.jump;
    addParticles(bird.x - 10, bird.y + 6, 6);
  }
}

function endGame() {
  game.running = false;
  game.over = true;
  stateText.textContent = "Perdiste";

  if (game.score > bestScore) {
    bestScore = game.score;
    localStorage.setItem("olfxFlappyBest", String(bestScore));
    bestText.textContent = bestScore;
    overlayTitle.textContent = "Nuevo récord 🏆";
    overlayText.textContent = `Hiciste ${game.score} puntos. ¡Duro!`;
  } else {
    overlayTitle.textContent = "Juego terminado";
    overlayText.textContent = `Puntuación: ${game.score}. Récord: ${bestScore}.`;
  }

  startBtn.textContent = "Jugar otra vez";
  overlay.classList.add("active");
}

function spawnPipe() {
  const gap = 158;
  const minTop = 88;
  const maxTop = H - gap - 128;
  const top = Math.floor(minTop + Math.random() * (maxTop - minTop));
  game.pipes.push({
    x: W + 28,
    width: 72,
    top,
    bottom: top + gap,
    passed: false,
  });
}

function addParticles(x, y, count) {
  for (let i = 0; i < count; i++) {
    game.particles.push({
      x,
      y,
      vx: -Math.random() * 2 - 0.5,
      vy: (Math.random() - 0.5) * 2,
      life: 24 + Math.random() * 12,
      size: 2 + Math.random() * 3,
    });
  }
}

function drawBackground() {
  const gradient = ctx.createLinearGradient(0, 0, 0, H);
  gradient.addColorStop(0, "#0b2447");
  gradient.addColorStop(0.55, "#0d1117");
  gradient.addColorStop(1, "#010409");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, W, H);

  ctx.save();
  ctx.globalAlpha = 0.2;
  ctx.fillStyle = "#58a6ff";
  for (let i = 0; i < 42; i++) {
    const x = (i * 79 + game.frame * 0.25) % (W + 80) - 40;
    const y = 40 + ((i * 47) % 360);
    ctx.beginPath();
    ctx.arc(x, y, 1.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = 0.55;
  drawCloud(70 - (game.frame * 0.35) % 520, 95, 1);
  drawCloud(310 - (game.frame * 0.22) % 560, 170, 0.75);
  drawCloud(510 - (game.frame * 0.28) % 650, 65, 0.9);
  ctx.restore();
}

function drawCloud(x, y, s) {
  ctx.fillStyle = "rgba(240, 246, 252, 0.28)";
  ctx.beginPath();
  ctx.arc(x, y, 22 * s, 0, Math.PI * 2);
  ctx.arc(x + 23 * s, y - 12 * s, 26 * s, 0, Math.PI * 2);
  ctx.arc(x + 52 * s, y, 20 * s, 0, Math.PI * 2);
  ctx.fillRect(x - 4 * s, y, 60 * s, 20 * s);
  ctx.fill();
}

function drawGround() {
  const groundY = H - 64;
  ctx.fillStyle = "#161b22";
  ctx.fillRect(0, groundY, W, 64);

  ctx.fillStyle = "#238636";
  ctx.fillRect(0, groundY, W, 8);

  ctx.save();
  ctx.strokeStyle = "rgba(139, 148, 158, 0.2)";
  ctx.lineWidth = 2;
  const offset = (game.frame * game.speed) % 34;
  for (let x = -40 - offset; x < W + 40; x += 34) {
    ctx.beginPath();
    ctx.moveTo(x, groundY + 24);
    ctx.lineTo(x + 22, groundY + 10);
    ctx.stroke();
  }
  ctx.restore();
}

function drawPipes() {
  for (const pipe of game.pipes) {
    const grd = ctx.createLinearGradient(pipe.x, 0, pipe.x + pipe.width, 0);
    grd.addColorStop(0, "#238636");
    grd.addColorStop(0.5, "#3fb950");
    grd.addColorStop(1, "#1a7f37");
    ctx.fillStyle = grd;

    roundRect(pipe.x, -20, pipe.width, pipe.top + 20, 14);
    ctx.fill();
    roundRect(pipe.x - 8, pipe.top - 18, pipe.width + 16, 28, 12);
    ctx.fill();

    roundRect(pipe.x, pipe.bottom, pipe.width, H - pipe.bottom - 64, 14);
    ctx.fill();
    roundRect(pipe.x - 8, pipe.bottom - 10, pipe.width + 16, 28, 12);
    ctx.fill();

    ctx.save();
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(pipe.x + 14, 0, 8, pipe.top - 20);
    ctx.fillRect(pipe.x + 14, pipe.bottom + 18, 8, H - pipe.bottom - 88);
    ctx.restore();
  }
}

function roundRect(x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawBird() {
  ctx.save();
  ctx.translate(bird.x, bird.y);
  ctx.rotate(bird.rotation);

  ctx.fillStyle = "rgba(242, 204, 96, 0.25)";
  ctx.beginPath();
  ctx.arc(0, 0, bird.r + 7, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#f2cc60";
  ctx.beginPath();
  ctx.ellipse(0, 0, 22, 17, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#ff7b72";
  ctx.beginPath();
  ctx.moveTo(18, -2);
  ctx.lineTo(34, 4);
  ctx.lineTo(18, 10);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#58a6ff";
  ctx.beginPath();
  ctx.ellipse(-8, 6, 10, 6, -0.45, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#f0f6fc";
  ctx.beginPath();
  ctx.arc(9, -7, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#010409";
  ctx.beginPath();
  ctx.arc(11, -7, 2.4, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawParticles() {
  for (const p of game.particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(p.life / 36, 0);
    ctx.fillStyle = "#58a6ff";
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawScoreInCanvas() {
  ctx.save();
  ctx.font = "900 48px Inter, system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.lineWidth = 7;
  ctx.strokeStyle = "rgba(1, 4, 9, 0.75)";
  ctx.strokeText(game.score, W / 2, 82);
  ctx.fillStyle = "#f0f6fc";
  ctx.fillText(game.score, W / 2, 82);
  ctx.restore();
}

function update() {
  if (game.running) {
    game.frame++;
    bird.velocity += game.gravity;
    bird.y += bird.velocity;
    bird.rotation = Math.max(-0.45, Math.min(0.75, bird.velocity * 0.065));

    if (game.frame % 96 === 0) spawnPipe();

    for (const pipe of game.pipes) {
      pipe.x -= game.speed;

      if (!pipe.passed && pipe.x + pipe.width < bird.x) {
        pipe.passed = true;
        game.score++;
        scoreText.textContent = game.score;
        if (game.score % 5 === 0) game.speed += 0.14;
      }
    }

    game.pipes = game.pipes.filter(pipe => pipe.x + pipe.width > -50);

    for (const p of game.particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.life--;
    }
    game.particles = game.particles.filter(p => p.life > 0);

    if (bird.y - bird.r < 0 || bird.y + bird.r > H - 64) {
      endGame();
    }

    for (const pipe of game.pipes) {
      const inX = bird.x + bird.r > pipe.x && bird.x - bird.r < pipe.x + pipe.width;
      const hitTop = bird.y - bird.r < pipe.top;
      const hitBottom = bird.y + bird.r > pipe.bottom;
      if (inX && (hitTop || hitBottom)) {
        endGame();
        break;
      }
    }
  }
}

function draw() {
  drawBackground();
  drawPipes();
  drawParticles();
  drawBird();
  drawGround();
  drawScoreInCanvas();
}

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

startBtn.addEventListener("click", resetGame);
resetBtn.addEventListener("click", () => {
  bestScore = 0;
  localStorage.setItem("olfxFlappyBest", "0");
  bestText.textContent = "0";
});

window.addEventListener("keydown", event => {
  if (event.code === "Space" || event.code === "ArrowUp") {
    event.preventDefault();
    flap();
  }
});

canvas.addEventListener("pointerdown", flap);
overlay.addEventListener("pointerdown", event => {
  if (event.target === overlay) flap();
});

draw();
loop();
