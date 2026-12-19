(() => {
  'use strict';

  const slides = Array.from(document.querySelectorAll('.slide'));
  const previousButton = document.querySelector('[data-previous]');
  const nextButton = document.querySelector('[data-next]');
  const counter = document.querySelector('[data-counter]');
  let current = 0;

  if (slides.length === 0) {
    return;
  }

  function showSlide(index) {
    current = Math.max(0, Math.min(index, slides.length - 1));
    slides.forEach((slide, slideIndex) => {
      slide.classList.toggle('active', slideIndex === current);
    });
    if (counter) {
      counter.textContent = `${current + 1} / ${slides.length}`;
    }
    if (previousButton) {
      previousButton.disabled = current === 0;
    }
    if (nextButton) {
      nextButton.disabled = current === slides.length - 1;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  previousButton?.addEventListener('click', () => showSlide(current - 1));
  nextButton?.addEventListener('click', () => showSlide(current + 1));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') {
      showSlide(current - 1);
    }
    if (event.key === 'ArrowRight' || event.key === ' ') {
      event.preventDefault();
      showSlide(current + 1);
    }
  });

  showSlide(0);
})();
