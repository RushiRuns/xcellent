// ── Your contact details: fill these in, they update the whole page ──
const CONTACT = {
  email: '',    // e.g. 'hello@yourdomain.com'
  phone: '',    // e.g. '+91 00000 00000'
  whatsapp: '', // digits only, with country code, e.g. '910000000000'
  location: ''  // e.g. 'City, India'
};

const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (n) => Math.min(Math.max(n, 0), 1);

$('#year').textContent = new Date().getFullYear();

// Contact details
const links = {
  email: (v) => `mailto:${v}`,
  phone: (v) => `tel:${v.replace(/[^\d+]/g, '')}`,
  whatsapp: (v) => `https://wa.me/${v}`
};
$$('[data-contact]').forEach((el) => {
  const key = el.dataset.contact;
  const value = CONTACT[key];
  if (!value) return;
  el.textContent = key === 'whatsapp' ? 'Message us on WhatsApp' : value;
  if (links[key]) el.href = links[key](value);
});

// Mobile menu
const burger = $('.burger');
const nav = $('#nav');
const setMenu = (open) => {
  burger.setAttribute('aria-expanded', open);
  nav.classList.toggle('open', open);
};
burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

// Preselect the service in the form
$$('a[data-service]').forEach((a) => a.addEventListener('click', () => { $('#service').value = a.dataset.service; }));

// Contact form: opens the visitor's email app (or WhatsApp) with the message filled in
$('#form').addEventListener('submit', (e) => {
  e.preventDefault();
  const data = new FormData(e.target);
  const body = ['name', 'email', 'phone', 'service', 'message']
    .map((k) => `${k[0].toUpperCase()}${k.slice(1)}: ${data.get(k)}`)
    .join('\n');
  const status = $('#status');
  if (CONTACT.email) {
    location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent(`Enquiry: ${data.get('service')}`)}&body=${encodeURIComponent(body)}`;
    status.textContent = 'Your email app should open with the message ready to send.';
  } else if (CONTACT.whatsapp) {
    open(`https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(body)}`, '_blank', 'noopener');
    status.textContent = 'WhatsApp should open with the message ready to send.';
  } else {
    status.textContent = 'This form is not connected yet, so nothing was sent.';
  }
});

// Fade sections in as they arrive
if (!reduced && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (!entry.isIntersecting && entry.boundingClientRect.top > 0) return;
    entry.target.classList.remove('pre');
    io.unobserve(entry.target);
  }), { rootMargin: '0px 0px -6% 0px' });
  $$('.reveal').forEach((el) => {
    if (el.getBoundingClientRect().top < innerHeight) return;
    el.classList.add('pre');
    io.observe(el);
  });
}

// Scroll effects: statement lights up word by word, timeline fills, big heading fades
const statement = $('#statement');
statement.innerHTML = statement.textContent.trim().split(/\s+/).map((w) => `<span>${w}</span>`).join(' ');
const words = statement.querySelectorAll('span');
const timeline = $('#timeline');
const fill = $('#railFill');
const title = $('#processTitle');

if (reduced) {
  words.forEach((w) => w.classList.add('on'));
  fill.style.transform = 'none';
  title.style.position = 'static';
} else {
  let queued = false;
  const update = () => {
    queued = false;
    const vh = innerHeight;
    const s = statement.getBoundingClientRect();
    const t = timeline.getBoundingClientRect();

    const lit = Math.round(clamp((vh * 0.9 - s.top) / (s.height + vh * 0.3)) * words.length);
    words.forEach((w, i) => w.classList.toggle('on', i < lit));

    fill.style.transform = `scaleY(${clamp((vh * 0.65 - t.top) / t.height)})`;
    title.style.opacity = Math.max(0.07, clamp((t.top - vh * 0.45) / (vh * 0.35)));
  };
  const queue = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  update();
}
