const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('#nav');

menuButton?.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!open));
  nav?.classList.toggle('open', !open);
});

nav?.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
  nav.classList.remove('open');
  menuButton?.setAttribute('aria-expanded', 'false');
}));

document.querySelectorAll('[data-service]').forEach((link) => link.addEventListener('click', () => {
  const select = document.querySelector('#service');
  if (select) select.value = link.dataset.service;
}));

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach((element) => revealObserver.observe(element));

const form = document.querySelector('#quote-form');
const dialog = document.querySelector('#success-dialog');
const resultLink = document.querySelector('#whatsapp-result');

function validateField(field) {
  const wrapper = field.closest('.field');
  const error = wrapper?.querySelector('.error');
  let message = '';
  if (!field.value.trim()) message = 'Este campo es obligatorio.';
  if (field.name === 'phone' && field.value.trim() && field.value.replace(/\D/g, '').length < 9) message = 'Introduce un teléfono válido.';
  wrapper?.classList.toggle('has-error', Boolean(message));
  if (error) error.textContent = message;
  return !message;
}

form?.addEventListener('submit', (event) => {
  event.preventDefault();
  const requiredFields = [...form.querySelectorAll('input[required]:not([type="checkbox"]), select[required], textarea[required]')];
  const fieldsAreValid = requiredFields.map(validateField).every(Boolean);
  const privacy = form.querySelector('#privacy');
  if (!fieldsAreValid || !privacy.checked) {
    if (!privacy.checked) privacy.focus();
    else form.querySelector('.has-error input, .has-error select, .has-error textarea')?.focus();
    return;
  }

  const data = new FormData(form);
  const plate = data.get('plate')?.toString().trim();
  const message = [
    'Hola, quisiera solicitar presupuesto para mi vehículo:',
    '',
    `Nombre: ${data.get('name')}`,
    `Teléfono: ${data.get('phone')}`,
    `Vehículo: ${data.get('brand')} ${data.get('model')}`,
    plate ? `Matrícula: ${plate}` : null,
    `Servicio: ${data.get('service')}`,
    '',
    `Descripción: ${data.get('problem')}`,
  ].filter(Boolean).join('\n');
  resultLink.href = `https://wa.me/34695839624?text=${encodeURIComponent(message)}`;
  if (typeof dialog.showModal === 'function') dialog.showModal();
  else window.open(resultLink.href, '_blank', 'noopener');
});

form?.querySelectorAll('input, select, textarea').forEach((field) => field.addEventListener('blur', () => {
  if (field.required && field.type !== 'checkbox') validateField(field);
}));

dialog?.querySelector('.dialog-close')?.addEventListener('click', () => dialog.close());
dialog?.addEventListener('click', (event) => {
  const box = dialog.getBoundingClientRect();
  const outside = event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom;
  if (outside) dialog.close();
});

document.querySelector('#year').textContent = new Date().getFullYear();
