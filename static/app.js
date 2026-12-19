import { setupWordmarkFire } from './wordmark-fire.js';

const motion = matchMedia('(prefers-reduced-motion: reduce)');

function setupMenu() {
  const toggle = document.querySelector('.menu-toggle');
  const menu = document.querySelector('.menu-dialog');
  const close = menu.querySelector('.menu-close');

  toggle.addEventListener('click', () => {
    menu.showModal();
    toggle.setAttribute('aria-expanded', 'true');
  });
  close.addEventListener('click', () => menu.close());
  menu.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (event.target.closest('a[href^="/"]')) menu.close();
  });
  menu.addEventListener('close', () => {
    toggle.setAttribute('aria-expanded', 'false');
    toggle.focus({preventScroll: true});
  });
}
setupMenu();

const socialLinks = document.querySelectorAll('[data-social-label]');
let pressedSocial = null;
let touchHint = null;

function dismissTouchHint() {
  touchHint?.removeAttribute('data-hint-open');
  touchHint = null;
}

for (const link of socialLinks) {
  const resetHint = () => link.removeAttribute('data-hint-dismissed');
  link.addEventListener('pointerenter', resetHint);
  link.addEventListener('focus', resetHint);
  link.addEventListener('pointerdown', event => {
    pressedSocial = event.pointerType === 'touch' ? link : null;
  });
  link.addEventListener('pointercancel', () => { pressedSocial = null; });
  link.addEventListener('click', event => {
    const isTouch = event.pointerType === 'touch' || (pressedSocial === link && event.detail > 0);
    pressedSocial = null;
    if (!isTouch || touchHint === link || link.protocol === 'tel:') return;
    event.preventDefault();
    dismissTouchHint();
    touchHint = link;
    link.setAttribute('data-hint-open', '');
  });
}
document.addEventListener('pointerdown', event => {
  if (touchHint && !touchHint.contains(event.target)) dismissTouchHint();
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  dismissTouchHint();
  for (const link of document.querySelectorAll('[data-social-label]:is(:hover, :focus-visible):not([data-hint-dismissed])')) {
    link.setAttribute('data-hint-dismissed', '');
  }
});
window.addEventListener('pageshow', dismissTouchHint);
document.querySelector('.menu-dialog').addEventListener('close', dismissTouchHint);

const backToTop = document.querySelector('[data-back-to-top]');
function syncBackToTop() {
  backToTop.hidden = scrollY < Math.min(650, innerHeight * .7);
}
if (backToTop) {
  addEventListener('scroll', syncBackToTop, {passive:true});
  addEventListener('resize', syncBackToTop);
  backToTop.addEventListener('click', () => {
    document.querySelector('.masthead-mark').focus({preventScroll:true});
  });
  syncBackToTop();
}

function setupNavigationSound() {
  const AudioEngine = window.AudioContext || window.webkitAudioContext;
  if (!AudioEngine) return;

  const chords = [[36, 43, 51], [38, 45, 53], [39, 46, 55]];
  let context;
  let latestRequest = 0;
  let lastChord = -1;
  let lastTime = -1;

  async function unlock() {
    if (!context) context = new AudioEngine();
    if (context.state !== 'running') await context.resume();
  }

  function playChord(index) {
    if (context?.state !== 'running') return;
    const now = context.currentTime;
    if (index === lastChord && now - lastTime < .16) return;
    lastChord = index;
    lastTime = now;

    chords[index].forEach((note, position) => {
      const voice = context.createOscillator();
      const envelope = context.createGain();
      voice.frequency.value = 440 * 2 ** ((note - 69) / 12);
      envelope.gain.setValueAtTime(.0001, now);
      envelope.gain.exponentialRampToValueAtTime(position === 0 ? .071 : .027, now + .008);
      envelope.gain.exponentialRampToValueAtTime(.0001, now + .14);
      voice.connect(envelope).connect(context.destination);
      voice.onended = () => { voice.disconnect(); envelope.disconnect(); };
      voice.start(now);
      voice.stop(now + .15);
    });
  }

  const canUnlock = () => !navigator.userActivation || navigator.userActivation.hasBeenActive;

  for (const event of ['pointerdown', 'pointerup', 'keydown']) {
    document.addEventListener(event, input => {
      if (input.isTrusted && canUnlock() && context?.state !== 'running') unlock().catch(() => {});
    }, {capture:true});
  }

  async function cue(index) {
    if (context?.state === 'running') {
      latestRequest++;
      playChord(index);
      return;
    }
    if (!canUnlock()) return;
    const request = ++latestRequest;
    try { await unlock(); } catch { return; }
    if (request === latestRequest) playChord(index);
  }

  document.querySelectorAll('[data-nav-chord]').forEach(link => {
    const index = Number(link.dataset.navChord);
    link.addEventListener('pointerenter', event => { if (event.pointerType !== 'touch') cue(index); });
    link.addEventListener('focus', () => { if (link.matches(':focus-visible')) cue(index); });
    link.addEventListener('pointerup', event => { if (event.pointerType === 'touch') cue(index); });
  });
}
setupNavigationSound();

function setupReleases(index) {
  const rows = [...index.querySelectorAll('[data-release]')];
  const filters = [...index.querySelectorAll('[data-filter]')];
  const count = index.querySelector('.filter-count');
  const preview = index.querySelector('.release-preview');
  const image = preview.querySelector('img');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 900px)');
  let requestedImage;
  const requestedFilter = new URLSearchParams(location.search).get('type');
  function hide() {
    requestedImage = undefined;
    preview.classList.remove('is-visible');
  }
  filters.forEach(button => button.addEventListener('click', () => {
    filters.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    let filtered = 0;
    rows.forEach(row => {
      row.hidden = button.dataset.filter !== 'All' && button.dataset.filter !== row.dataset.release;
      if (!row.hidden) filtered++;
    });
    count.textContent = filtered + (filtered === 1 ? ' release' : ' releases');
    hide();
  }));
  if (requestedFilter) {
    const initialFilter = filters.find(button => button.dataset.filter.toLowerCase() === requestedFilter.toLowerCase());
    initialFilter?.click();
  }
  rows.forEach(row => {
    const link = row.firstElementChild;
    function place(event) {
      const bounds = index.getBoundingClientRect();
      const rowRect = row.getBoundingClientRect();
      const width = preview.offsetWidth;
      const pointerRatio = event?.type.startsWith('pointer') ? (event.clientX - bounds.x) / bounds.width : .5;
      const center = Math.min(bounds.width - width / 2 - 30, bounds.width * (.72 + (pointerRatio - .5) * .12));
      preview.style.setProperty('--preview-x', center - width / 2 + 'px');
      preview.style.setProperty('--preview-y', rowRect.top - bounds.top + rowRect.height / 2 - preview.offsetHeight / 2 + 'px');
    }
    function show(event) {
      if (!finePointer.matches || motion.matches) return;
      const src = link.dataset.cover;
      place(event);
      requestedImage = src;
      preview.classList.remove('is-visible');
      image.src = src;
      image.decode().then(() => {
        if (requestedImage === src) preview.classList.add('is-visible');
      }).catch(() => {});
    }
    link.addEventListener('pointerenter', show);
    link.addEventListener('pointermove', event => {
      if (requestedImage === link.dataset.cover) place(event);
    });
    link.addEventListener('pointerleave', hide);
    link.addEventListener('focusin', show);
    link.addEventListener('focusout', hide);
  });
  finePointer.addEventListener('change', hide);
  motion.addEventListener('change', hide);
}
document.querySelectorAll('.release-index').forEach(setupReleases);

const productionPlayer = document.querySelector('[data-original-player]');
if (productionPlayer) {
  import('./productions-player.js')
    .then(({setupOriginalPlayer}) => setupOriginalPlayer(productionPlayer));
}

function setupContact(form) {
  const type = form.elements.type;
  const draft = form.querySelector('.draft');
  const copy = form.querySelector('[data-copy]');
  const output = form.querySelector('#draft-copy');
  const status = draft.querySelector('[role=status]');
  const whatsappLink = draft.querySelector('[data-draft-whatsapp]');
  const emailLink = draft.querySelector('[data-draft-email]');
  const preset = new URLSearchParams(location.search).get('type');
  if ([...type.options].some(option => option.value === preset)) type.value = preset;
  form.addEventListener('input', event => {
    event.target.setCustomValidity('');
    draft.hidden = true;
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(form);
    const blank = ['name','message'].find(field => !data.get(field).trim());
    if (blank) {
      const field = form.elements[blank];
      field.setCustomValidity('Please enter ' + (blank === 'name' ? 'your name.' : 'some project details.'));
      field.reportValidity();
      return;
    }
    output.value = [
      'Hey Timi, I’m messaging you from your website.',
      'Enquiry: ' + type.selectedOptions[0].text,
      data.get('message').trim(),
      'From ' + data.get('name').trim() + ' (' + data.get('email').trim() + ')'
    ].join('\n\n');
    whatsappLink.href = form.dataset.whatsapp + '?' + new URLSearchParams({text: output.value});
    emailLink.href = 'mailto:' + form.dataset.email + '?subject=' + encodeURIComponent(type.selectedOptions[0].text) + '&body=' + encodeURIComponent(output.value);
    status.textContent = '';
    draft.hidden = false;
    output.focus();
    output.select();
  });
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(output.value);
      status.textContent = 'Message copied.';
    } catch {
      output.focus();
      output.select();
      status.textContent = 'Message selected. Use your device’s copy command.';
    }
  });
}
document.querySelectorAll('.contact-form').forEach(setupContact);


function setupPhotoHero(hero) {
  const masthead = document.querySelector('.site-masthead');
  let boundary;
  const updateMasthead = () => {
    boundary?.disconnect();
    boundary = new IntersectionObserver(([entry]) => {
      document.body.toggleAttribute('data-past-hero', !entry.isIntersecting);
    }, {rootMargin: `-${masthead.offsetHeight}px 0px 0px`});
    boundary.observe(hero);
  };
  new ResizeObserver(updateMasthead).observe(masthead);
}
document.querySelectorAll('[data-photo-hero]').forEach(setupPhotoHero);

function setupIntroTransition(track) {
  const hero = track.querySelector('.photo-hero');
  let frame = 0;

  function update() {
    frame = 0;
    if (motion.matches) return;
    const bounds = track.getBoundingClientRect();
    const distance = Math.max(1, bounds.height - hero.offsetHeight);
    const progress = Math.max(0, Math.min(1, -bounds.top / distance));
    const shape = progress * progress * (3 - 2 * progress);
    track.style.setProperty('--intro-progress', shape.toFixed(4));
    document.body.toggleAttribute('data-intro-light', shape > .26);
  }

  function schedule() {
    if (!frame && !motion.matches) frame = requestAnimationFrame(update);
  }

  function applyPreference() {
    const enabled = !motion.matches;
    track.classList.toggle('is-scroll-sequence', enabled);
    if (enabled) update();
    else {
      track.style.removeProperty('--intro-progress');
      document.body.removeAttribute('data-intro-light');
    }
  }

  track.querySelector('.hero-scroll').addEventListener('click', event => {
    if (!track.classList.contains('is-scroll-sequence') || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const bounds = track.getBoundingClientRect();
    window.scrollTo({top:scrollY + bounds.bottom - hero.offsetHeight,behavior:'smooth'});
  });

  addEventListener('scroll', schedule, {passive:true});
  addEventListener('resize', schedule);
  motion.addEventListener('change', applyPreference);
  applyPreference();
}

document.querySelectorAll('[data-intro-track]').forEach(setupIntroTransition);
document.querySelectorAll('[data-wordmark-fire]').forEach(canvas => setupWordmarkFire(canvas, motion));

if (!motion.matches) {
  const reveal = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-revealed');
      reveal.unobserve(entry.target);
    });
  },{threshold:.12});
  document.querySelectorAll('[data-reveal]').forEach(item => {
    if (item.getBoundingClientRect().top > innerHeight) {
      item.classList.add('reveal-ready');
      reveal.observe(item);
    }
  });
}

const freeBeats = document.querySelector('#free-beats');
if (freeBeats) {
  const formObserver = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    formObserver.disconnect();
    const script = document.createElement('script');
    script.src = 'https://tally.so/widgets/embed.js';
    script.async = true;
    document.head.append(script);
  }, {rootMargin: '300px'});
  formObserver.observe(freeBeats);
}
