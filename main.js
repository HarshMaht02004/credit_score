// Animate hero score counter
function animateCounter(el, target, duration = 1500) {
  const start = 300;
  const startTime = performance.now();
  function tick(now) {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(start + (target - start) * eased);
    if (progress < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

window.addEventListener('DOMContentLoaded', () => {
  const heroScore = document.getElementById('heroScore');
  if (heroScore) {
    setTimeout(() => animateCounter(heroScore, 752), 600);
  }

  // Animate range input fill
  document.querySelectorAll('input[type=range]').forEach(r => {
    r.style.setProperty('--pct', (r.value / r.max * 100) + '%');
    r.addEventListener('input', () => {
      r.style.setProperty('--pct', (r.value / r.max * 100) + '%');
    });
  });

  // Animate pillars on scroll
  const pillars = document.querySelectorAll('.pillar');
  const obs = new IntersectionObserver((entries) => {
    entries.forEach((e, i) => {
      if (e.isIntersecting) {
        e.target.style.animationDelay = (i * 0.05) + 's';
        e.target.style.animation = 'fadeUp 0.5s ease both';
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.1 });
  pillars.forEach(p => obs.observe(p));
});
