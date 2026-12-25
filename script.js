(() => {
  const canvas = document.getElementById('snow');
  const context = canvas.getContext('2d');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let width = 0;
  let height = 0;
  let flakes = [];

  function resizeSnow() {
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    const amount = Math.min(90, Math.max(34, Math.round(width / 15)));
    flakes = Array.from({ length: amount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 2.1 + 0.6,
      speed: Math.random() * 0.55 + 0.2,
      drift: Math.random() * 0.35 - 0.17,
      opacity: Math.random() * 0.55 + 0.2
    }));
    drawSnow(false);
  }

  function drawSnow(animate) {
    context.clearRect(0, 0, width, height);
    for (const flake of flakes) {
      context.beginPath();
      context.fillStyle = `rgba(255, 250, 235, ${flake.opacity})`;
      context.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
      context.fill();
      if (animate) {
        flake.y += flake.speed;
        flake.x += flake.drift + Math.sin(flake.y / 54) * 0.12;
        if (flake.y > height + 4) { flake.y = -4; flake.x = Math.random() * width; }
        if (flake.x < -4) flake.x = width + 4;
        if (flake.x > width + 4) flake.x = -4;
      }
    }
    if (!reducedMotion) window.requestAnimationFrame(() => drawSnow(true));
  }

  window.addEventListener('resize', resizeSnow, { passive: true });
  resizeSnow();

  const button = document.getElementById('wishButton');
  const extraWish = document.getElementById('extraWish');
  button.addEventListener('click', () => {
    const isOpening = extraWish.hidden;
    extraWish.hidden = !isOpening;
    button.setAttribute('aria-expanded', String(isOpening));
    button.querySelector('span:first-child').textContent = isOpening ? 'Букетіңіз дайын!' : 'Букетті ашу';
    if (isOpening) {
      extraWish.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'nearest' });
    }
  });

  const greetingAudio = document.getElementById('greetingAudio');
  let completedPlays = 0;

  function startAudio() {
    greetingAudio.play().then(() => {
      document.removeEventListener('pointerdown', startAudio);
      document.removeEventListener('keydown', startAudio);
    }).catch((error) => {
      if (error.name === 'NotAllowedError') {
        console.info('Audio playback is waiting for a user interaction.');
      } else {
        console.error('Audio playback failed.', error);
      }
    });
  }

  document.addEventListener('pointerdown', startAudio, { passive: true });
  document.addEventListener('keydown', startAudio);
  greetingAudio.addEventListener('ended', () => {
    completedPlays += 1;
    if (completedPlays < 15) startAudio();
  });
  startAudio();
})();
