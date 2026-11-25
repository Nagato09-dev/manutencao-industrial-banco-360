(() => {
  const slides = [...document.querySelectorAll('.slide')];
  const dots = document.getElementById('dotNav');
  const overview = document.getElementById('overview');
  const grid = document.getElementById('overviewGrid');
  const currentLabel = document.getElementById('currentSlide');
  const progress = document.getElementById('progressBar');
  let index = 0;
  const pad = n => String(n).padStart(2, '0');
  slides.forEach((slide, i) => {
    const title = slide.dataset.title || `Slide ${i + 1}`;
    const dot = document.createElement('button');
    dot.type = 'button'; dot.setAttribute('aria-label', `Ir para slide ${i + 1}: ${title}`);
    dot.addEventListener('click', () => go(i)); dots.appendChild(dot);
    const item = document.createElement('button');
    item.type = 'button'; item.className = 'overview-item';
    item.innerHTML = `<span class="item-num">${pad(i + 1)} / 21</span><span class="item-title"></span>`;
    item.querySelector('.item-title').textContent = title;
    item.addEventListener('click', () => { go(i); closeOverview(); }); grid.appendChild(item);
  });
  const dotButtons = [...dots.children];
  const items = [...grid.children];
  function go(next, updateHash = true) {
    index = Math.max(0, Math.min(slides.length - 1, next));
    slides.forEach((slide, i) => {
      const active = i === index;
      slide.classList.toggle('active', active);
      slide.setAttribute('aria-hidden', String(!active));
      if (active) slide.scrollTop = 0;
      dotButtons[i].setAttribute('aria-current', String(active));
      items[i].classList.toggle('current', active);
    });
    currentLabel.textContent = pad(index + 1);
    progress.style.width = `${((index + 1) / slides.length) * 100}%`;
    document.getElementById('prevButton').disabled = index === 0;
    document.getElementById('nextButton').disabled = index === slides.length - 1;
    if (updateHash) history.replaceState(null, '', index === 0 ? location.pathname + location.search : `#slide-${index + 1}`);
    document.title = `${slides[index].dataset.title} · Manutenção Industrial | SENAI`;
  }
  function openOverview() { overview.classList.add('open'); overview.setAttribute('aria-hidden', 'false'); document.getElementById('closeOverview').focus(); }
  function closeOverview() { overview.classList.remove('open'); overview.setAttribute('aria-hidden', 'true'); document.getElementById('overviewButton').focus(); }
  document.getElementById('prevButton').addEventListener('click', () => go(index - 1));
  document.getElementById('nextButton').addEventListener('click', () => go(index + 1));
  document.getElementById('overviewButton').addEventListener('click', openOverview);
  document.getElementById('closeOverview').addEventListener('click', closeOverview);
  document.getElementById('fullscreenButton').addEventListener('click', async () => {
    if (!document.fullscreenElement) await document.documentElement.requestFullscreen?.();
    else await document.exitFullscreen?.();
  });
  document.addEventListener('keydown', e => {
    if (overview.classList.contains('open')) {
      if (e.key === 'Escape' || e.key.toLowerCase() === 'o') { e.preventDefault(); closeOverview(); }
      return;
    }
    if (['ArrowRight', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); go(index + 1); }
    if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); go(index - 1); }
    if (e.key === 'Home') { e.preventDefault(); go(0); }
    if (e.key === 'End') { e.preventDefault(); go(slides.length - 1); }
    if (e.key.toLowerCase() === 'o') openOverview();
    if (e.key.toLowerCase() === 'f') document.getElementById('fullscreenButton').click();
  });
  let touchX = 0, touchY = 0;
  document.addEventListener('touchstart', e => { touchX = e.changedTouches[0].clientX; touchY = e.changedTouches[0].clientY; }, { passive: true });
  document.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - touchX, dy = e.changedTouches[0].clientY - touchY;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.2) go(index + (dx < 0 ? 1 : -1));
  }, { passive: true });
  const restartLink = document.getElementById('restartLink');
  if (restartLink) restartLink.addEventListener('click', e => { e.preventDefault(); go(0); });
  const match = location.hash.match(/^#slide-(\d+)$/);
  go(match ? Number(match[1]) - 1 : 0, false);
})();
