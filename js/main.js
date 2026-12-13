// Keep all sections and project descriptions accessible without JavaScript.
const header = document.querySelector('.header');
const menu = document.querySelector('.menu-button');
const nav = document.querySelector('.nav');
const mobile = matchMedia('(max-width: 800px)');

function setMenu(open) {
  nav.classList.toggle('is-open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
}

menu.hidden = false;
header.classList.add('has-menu');
menu.addEventListener('click', () => {
  const opening = !nav.classList.contains('is-open');
  setMenu(opening);
  if (opening) nav.querySelector('a').focus({ preventScroll: true });
});
mobile.addEventListener('change', () => setMenu(false));
document.addEventListener('click', event => {
  if (nav.classList.contains('is-open') && !menu.contains(event.target)) setMenu(false);
});
document.addEventListener('focusin', event => {
  if (!header.contains(event.target) && nav.classList.contains('is-open')) setMenu(false);
});
header.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('is-open')) {
    setMenu(false);
    menu.focus();
  }
});

const links = [...nav.querySelectorAll('a')];
const sections = [...links.map(link => document.querySelector(link.hash)), document.querySelector('#contact')];
function markSection() {
  const point = header.offsetHeight + window.innerHeight * .23;
  const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  const current = atEnd ? null : sections.filter(section => section.getBoundingClientRect().top <= point).pop();
  links.forEach(link => {
    if (link.hash === '#' + current?.id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', markSection, { passive: true });
window.addEventListener('resize', markSection);
markSection();

// The native dialog handles focus containment, Escape and focus restoration.
const reader = document.querySelector('.case');
if (reader.showModal) {
  document.querySelectorAll('.project summary').forEach(summary => {
    summary.setAttribute('aria-haspopup', 'dialog');
    summary.addEventListener('click', event => {
      event.preventDefault();
      reader.querySelector('h2').textContent = summary.querySelector('.project__name').textContent;
      reader.querySelector('.case__visual').replaceChildren(summary.querySelector('img').cloneNode());
      reader.querySelector('.case__content').replaceChildren(summary.nextElementSibling.cloneNode(true));
      reader.showModal();
      reader.scrollTop = 0;
      reader.querySelector('.case__body').scrollTop = 0;
    });
  });
  reader.querySelector('button').addEventListener('click', () => reader.close());
  reader.addEventListener('click', event => {
    if (event.target === reader) reader.close();
  });
}

const copy = document.querySelector('.copy');
const feedback = document.querySelector('.feedback');
let feedbackTimer;
if (navigator.clipboard?.writeText) {
  copy.hidden = false;
  copy.addEventListener('click', async () => {
    const address = document.querySelector('.contact__email a');
    try {
      await navigator.clipboard.writeText(address.textContent);
      feedback.textContent = 'Email copied';
    } catch {
      window.getSelection().selectAllChildren(address);
      feedback.textContent = 'Email selected. Copy it from the selection.';
    }
    clearTimeout(feedbackTimer);
    feedbackTimer = setTimeout(() => { feedback.textContent = ''; }, 3000);
  });
}

const time = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit'
});
function updateClock() {
  document.querySelector('#clock').textContent = time.format(new Date()) + ' WIB';
}
updateClock();
setInterval(updateClock, 30000);
document.querySelector('#year').textContent = new Date().getFullYear();
