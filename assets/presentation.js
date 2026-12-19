(() => {
  'use strict';

  const slides = Array.from(document.querySelectorAll('.slide'));
  const previousButton = document.querySelector('[data-previous]');
  const nextButton = document.querySelector('[data-next]');
  const counter = document.querySelector('[data-counter]');
  const progress = document.querySelector('[data-progress]');
  let current = 0;
  let touchStartX = 0;

  if (slides.length === 0) {
    return;
  }

  function showSlide(index) {
    current = Math.max(0, Math.min(index, slides.length - 1));
    slides.forEach((slide, slideIndex) => {
      slide.classList.toggle('active', slideIndex === current);
      slide.querySelectorAll('.reveal').forEach((element, revealIndex) => {
        element.style.setProperty('--reveal-index', revealIndex);
      });
    });
    if (counter) {
      counter.textContent = `${current + 1} / ${slides.length}`;
    }
    if (progress) {
      progress.style.width = `${((current + 1) / slides.length) * 100}%`;
    }
    if (previousButton) {
      previousButton.disabled = current === 0;
    }
    if (nextButton) {
      nextButton.disabled = current === slides.length - 1;
    }
    document.title = `${slides[current].dataset.title || 'Präsentation'} – Sicherheit im Internet`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  previousButton?.addEventListener('click', () => showSlide(current - 1));
  nextButton?.addEventListener('click', () => showSlide(current + 1));
  document.addEventListener('keydown', (event) => {
    if (event.target.matches('input, textarea, select')) {
      return;
    }
    if (event.key === 'ArrowLeft') {
      showSlide(current - 1);
    }
    if (event.key === 'ArrowRight' || event.key === ' ') {
      event.preventDefault();
      showSlide(current + 1);
    }
    if (event.key === 'Home') {
      showSlide(0);
    }
    if (event.key === 'End') {
      showSlide(slides.length - 1);
    }
  });
  document.addEventListener('touchstart', (event) => {
    touchStartX = event.changedTouches[0].clientX;
  }, { passive: true });
  document.addEventListener('touchend', (event) => {
    const distance = event.changedTouches[0].clientX - touchStartX;
    if (Math.abs(distance) < 60) return;
    showSlide(current + (distance < 0 ? 1 : -1));
  }, { passive: true });

  showSlide(0);
})();
