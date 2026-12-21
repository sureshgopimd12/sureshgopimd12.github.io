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

const consentBanner = document.getElementById('consent');
let consent = null;
try { consent = localStorage.getItem('consent'); } catch {}

const loadAnalytics = () => {
  gtag('consent', 'update', { analytics_storage: 'granted' });
  dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-MLWBRM6C';
  document.head.append(script);
};

const removeAnalyticsCookies = () => {
  for (const cookie of document.cookie.split('; ')) {
    const name = cookie.split('=')[0];
    if (!name.startsWith('_ga')) continue;
    for (const domain of ['', `; domain=${location.hostname}`]) {
      document.cookie = `${name}=; path=/; max-age=0${domain}`;
    }
  }
};

if (consent === 'granted') loadAnalytics();
consentBanner.hidden = consent === 'granted' || consent === 'denied';

document.addEventListener('DOMContentLoaded', () => {
  const settings = document.getElementById('consent-settings');
  let returnTo = document.getElementById('main');
  settings.hidden = false;

  settings.addEventListener('click', () => {
    returnTo = settings;
    consentBanner.hidden = false;
    consentBanner.querySelector('button').focus();
  });

  consentBanner.addEventListener('click', (event) => {
    const choice = event.target.dataset.consent;
    if (!choice) return;
    const previous = consent;
    consent = choice;
    try { localStorage.setItem('consent', choice); } catch {}
    consentBanner.hidden = true;
    returnTo.focus({ preventScroll: true });
    if (choice === 'granted' && previous !== 'granted') loadAnalytics();
    if (choice === 'denied' && previous === 'granted') {
      gtag('consent', 'update', { analytics_storage: 'denied' });
      removeAnalyticsCookies();
      location.reload();
    }
  });

  const links = [...document.querySelectorAll('.nav a')];
  const track = document.querySelector('.track');
  const nameOf = (id) => id.replace('at-', '');
  const isSideways = () => getComputedStyle(document.querySelector('.stops')).display !== 'none';

  const showSection = (name, options) => {
    document.getElementById(isSideways() ? `at-${name}` : name).scrollIntoView(options);
  };

  for (const link of document.querySelectorAll('.nav a, .home__actions a[href^="#"]')) {
    link.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const name = nameOf(link.hash.slice(1));
      history.pushState(null, '', `#${name}`);
      showSection(name);
      const heading = document.getElementById(name).querySelector('h1, h2');
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    });
  }

  addEventListener('load', () => {
    const name = nameOf(location.hash.slice(1));
    const isNewVisit = performance.getEntriesByType('navigation')[0]?.type === 'navigate';
    if (isNewVisit && document.getElementById(`at-${name}`)) showSection(name, { behavior: 'instant' });
  });

  addEventListener('wheel', (event) => {
    if (!isSideways() || event.ctrlKey || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
    scrollBy({ top: event.deltaX, behavior: 'instant' });
  }, { passive: true });

  addEventListener('keydown', (event) => {
    const direction = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!direction || !isSideways() || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const step = document.getElementById('at-home').offsetHeight;
    const position = scrollY / step;
    const next = direction > 0 ? Math.floor(position + 0.05) + 1 : Math.ceil(position - 0.05) - 1;
    scrollTo({ top: next * step });
  });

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
