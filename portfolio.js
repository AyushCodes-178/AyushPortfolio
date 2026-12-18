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

const scene = document.querySelector('[data-tilt]');
const tiltEnabled = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');

function resetTilt() {
  scene.style.removeProperty('--tilt-x');
  scene.style.removeProperty('--tilt-y');
}

scene.addEventListener('pointermove', (event) => {
  if (!tiltEnabled.matches || event.pointerType !== 'mouse') return;
  const bounds = scene.getBoundingClientRect();
  const horizontal = (event.clientX - bounds.left) / bounds.width - 0.5;
  const vertical = (event.clientY - bounds.top) / bounds.height - 0.5;
  scene.style.setProperty('--tilt-x', `${-vertical * 10}deg`);
  scene.style.setProperty('--tilt-y', `${horizontal * 12}deg`);
});
scene.addEventListener('pointerleave', resetTilt);
tiltEnabled.addEventListener('change', resetTilt);
