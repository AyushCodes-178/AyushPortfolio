const guideToggle = document.querySelector('#guide-toggle');
const guide = document.querySelector('#portfolio-guide');
const guideTitle = document.querySelector('#guide-title');
const guideResult = document.querySelector('.guide-result');
const guideOptions = [...document.querySelectorAll('[data-guide]')];

const recommendations = {
  environments: [
    ['#iraaya', 'Iraaya World', 'See the terrain I sculpted in Gaea and the architecture I designed in Unreal Engine.'],
    ['#ah-kin', 'AH-KIN Arena', 'Explore the ancient battleground I helped design, with my work on visuals and sound effects.'],
  ],
  vr: [
    ['#purgatory', 'Purgatory', 'See how the Meta Quest project stages conversations and moral choices in a VR space.'],
  ],
  gameplay: [
    ['#maze-runner', 'Maze Runner', 'Watch my Unreal Engine prototype for movement, collision, and level navigation.'],
    ['#ah-kin', 'AH-KIN Arena', 'See how hazards turn movement and positioning into survival decisions.'],
  ],
};

function showRecommendations(option) {
  for (const button of guideOptions) {
    button.setAttribute('aria-pressed', String(button === option));
  }
  const list = document.createElement('ul');
  for (const [id, title, description] of recommendations[option.dataset.guide]) {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = id;
    link.textContent = title;
    const detail = document.createElement('p');
    detail.textContent = description;
    item.append(link, detail);
    list.append(item);
  }
  guideResult.replaceChildren(list);
}

guideToggle.hidden = false;
guideToggle.addEventListener('click', () => {
  const opening = guide.hidden;
  guide.hidden = !opening;
  guideToggle.setAttribute('aria-expanded', String(opening));
  if (opening) {
    if (!guideResult.hasChildNodes()) showRecommendations(guideOptions[0]);
    guideTitle.focus();
  }
});

for (const option of guideOptions) {
  option.addEventListener('click', () => showRecommendations(option));
}

const videos = [...document.querySelectorAll('.project video')];
for (const video of videos) {
  video.addEventListener('play', () => {
    for (const otherVideo of videos) {
      if (otherVideo !== video && !otherVideo.paused) otherVideo.pause();
    }
  });
}

const terrain = document.querySelector('.terrain');
const terrainContext = terrain.getContext('2d');

if (terrainContext) {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const divisions = 30;
  const rowLength = divisions + 1;
  const points = [];

  for (let row = 0; row <= divisions; row++) {
    for (let column = 0; column <= divisions; column++) {
      const x = column / divisions * 2 - 1;
      const z = row / divisions * 2 - 1;
      const ridge = .83 * Math.exp(-9 * ((x + .36) ** 2 + (z + .12) ** 2));
      const peak = .59 * Math.exp(-11 * ((x - .43) ** 2 + (z - .36) ** 2));
      const relief = .08 * Math.sin(x * 13 + z * 4) * Math.cos(z * 10);
      points.push({ x, y: ridge + peak + relief, z });
    }
  }

  let frame = 0;

  function drawTerrain() {
    frame = 0;
    const bounds = terrain.getBoundingClientRect();
    if (bounds.bottom <= 0 || bounds.top >= innerHeight) return;

    const position = reducedMotion.matches ? .5 : (innerHeight - bounds.top) / (innerHeight + bounds.height);
    const angle = -.55 + position * .75;
    const sine = Math.sin(angle);
    const cosine = Math.cos(angle);
    const { width, height } = terrain;
    const scale = Math.min(width * .29, height * .58);
    const projected = points.map(({ x, y, z }) => {
      const depth = z * cosine - x * sine;
      const perspective = 3 / (3.6 - depth * .54);
      return [
        width / 2 + (x * cosine + z * sine) * scale * perspective,
        height * .59 + (depth * .53 - y) * scale * perspective,
      ];
    });

    terrainContext.clearRect(0, 0, width, height);
    terrainContext.beginPath();
    for (let row = 0; row <= divisions; row++) {
      for (let column = 0; column <= divisions; column++) {
        const index = row * rowLength + column;
        const [x, y] = projected[index];
        if (column < divisions) {
          terrainContext.moveTo(x, y);
          terrainContext.lineTo(...projected[index + 1]);
        }
        if (row < divisions) {
          terrainContext.moveTo(x, y);
          terrainContext.lineTo(...projected[index + rowLength]);
        }
      }
    }

    const ink = terrainContext.createLinearGradient(0, 0, width, height);
    ink.addColorStop(0, '#6b6fe3');
    ink.addColorStop(.54, '#c6b6ff');
    ink.addColorStop(1, '#78cbd7');
    terrainContext.strokeStyle = ink;
    terrainContext.lineWidth = 1;
    terrainContext.stroke();
  }

  function scheduleTerrainDraw() {
    if (!frame) frame = requestAnimationFrame(drawTerrain);
  }

  terrain.hidden = false;
  addEventListener('scroll', scheduleTerrainDraw, { passive: true });
  addEventListener('resize', scheduleTerrainDraw);
  reducedMotion.addEventListener('change', scheduleTerrainDraw);
  scheduleTerrainDraw();
}
