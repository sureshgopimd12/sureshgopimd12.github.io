document.documentElement.classList.add('js');

for (const id of ['theme', 'motion']) {
  const input = document.getElementById(id);
  try {
    const saved = localStorage.getItem(id);
    if (saved !== null) input.checked = saved === 'on';
    input.addEventListener('change', () => {
      try { localStorage.setItem(id, input.checked ? 'on' : 'off'); } catch {}
    });
  } catch {}
}

document.addEventListener('DOMContentLoaded', () => {
  const links = [...document.querySelectorAll('.nav a')];
  const track = document.querySelector('.track');
  const nameOf = (id) => id.replace('at-', '');
  const isSideways = () => getComputedStyle(document.querySelector('.stops')).display !== 'none';

  for (const link of links) {
    link.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      history.pushState(null, '', link.hash);
      document.querySelector(link.hash).scrollIntoView();
      const heading = document.getElementById(nameOf(link.hash.slice(1))).querySelector('h1, h2');
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    });
  }

  track.addEventListener('focusin', (event) => {
    if (event.target.matches('h1, h2') || !isSideways()) return;
    const panel = event.target.closest('.panel');
    const progress = panel.offsetLeft / (track.offsetWidth - innerWidth);
    scrollTo({ top: progress * (document.documentElement.scrollHeight - innerHeight) });
  });

  const observer = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting || target.matches('.stop') !== isSideways()) continue;
      for (const link of links) {
        if (nameOf(link.hash.slice(1)) === nameOf(target.id)) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      }
    }
  }, { rootMargin: '-50% 0px -50% 0px' });
  for (const link of links) observer.observe(document.querySelector(link.hash));
});
