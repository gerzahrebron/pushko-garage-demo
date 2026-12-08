const menuButton = document.querySelector('.menu-toggle');
const mobileNav = document.querySelector('#mobile-nav');
menuButton.addEventListener('click', () => {
  const isExpanded = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!isExpanded));
  menuButton.setAttribute('aria-label', isExpanded ? 'Открыть меню' : 'Закрыть меню');
  mobileNav.hidden = isExpanded;
});
mobileNav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  mobileNav.hidden = true;
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Открыть меню');
}));

const serviceInfo = {
  sandblast: {
    title: 'Пескоструйная чистка',
    description: 'Очистка металлических поверхностей абразивом перед нанесением нового покрытия. Подходит для удаления ржавчины и остатков старого покрытия.',
    items: ['Обсудим материал и состояние детали.', 'Определим необходимую подготовку.', 'Подскажем, какая защита нужна после очистки.'],
    formValue: 'Пескоструйная чистка'
  },
  underbody: {
    title: 'Антикор днища',
    description: 'Антикоррозийная обработка помогает защитить днище от влаги, соли и дорожных реагентов. Объём подготовки зависит от текущего состояния автомобиля.',
    items: ['Оценим состояние днища и участки коррозии.', 'Согласуем подготовку и защитную обработку.', 'Уточним условия гарантии 5 лет.'],
    formValue: 'Антикор днища'
  },
  wheels: {
    title: 'Порошковая покраска дисков',
    description: 'Обновление покрытия автомобильных дисков с предварительной подготовкой поверхности. Цвет и детали обработки обсуждаются под конкретный комплект.',
    items: ['Покажите фото дисков и старого покрытия.', 'Обсудим желаемый цвет и подготовку.', 'Уточним стоимость и сроки для вашего комплекта.'],
    formValue: 'Порошковая покраска дисков'
  }
};
const serviceDialog = document.querySelector('#service-dialog');
const previewDialog = document.querySelector('#preview-dialog');
let activeService;
document.querySelectorAll('[data-service]').forEach(button => button.addEventListener('click', () => {
  activeService = serviceInfo[button.dataset.service];
  document.querySelector('#dialog-title').textContent = activeService.title;
  document.querySelector('#dialog-description').textContent = activeService.description;
  document.querySelector('#dialog-items').replaceChildren(...activeService.items.map(text => {
    const item = document.createElement('li'); item.textContent = text; return item;
  }));
  serviceDialog.setAttribute('aria-labelledby', 'dialog-title');
  serviceDialog.showModal();
}));
document.querySelector('#dialog-cta').addEventListener('click', () => {
  document.querySelector('#service-select').value = activeService.formValue;
  serviceDialog.close();
  document.querySelector('#estimate').scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  document.querySelector('[name=name]').focus({preventScroll:true});
});
document.querySelectorAll('dialog').forEach(dialog => {
  dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) { const rect = dialog.getBoundingClientRect(); if(event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close(); } });
});

const photoInput = document.querySelector('#photos');
const filesList = document.querySelector('#file-list');
const formError = document.querySelector('#form-error');
let selectedFiles = [];
const showError = message => { formError.textContent = message; formError.hidden = !message; };
const renderFiles = () => {
  filesList.replaceChildren(...selectedFiles.map((file, index) => {
    const row = document.createElement('li');
    const name = document.createElement('span'); name.textContent = file.name;
    const remove = document.createElement('button'); remove.type = 'button'; remove.setAttribute('aria-label', `Удалить ${file.name}`);
    remove.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#i-close"/></svg>';
    remove.addEventListener('click', () => { selectedFiles.splice(index, 1); renderFiles(); });
    row.append(name, remove); return row;
  }));
};
photoInput.addEventListener('change', () => {
  showError('');
  const incoming = Array.from(photoInput.files);
  const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);
  if (selectedFiles.length + incoming.length > 5) { showError('Можно добавить до 5 фотографий. Удалите лишние и попробуйте ещё раз.'); photoInput.value = ''; return; }
  const invalid = incoming.find(file => !allowedTypes.has(file.type) || file.size > 10 * 1024 * 1024);
  if (invalid) { showError('Добавьте фотографии JPG, PNG или WebP размером до 10 МБ каждая.'); photoInput.value = ''; return; }
  selectedFiles.push(...incoming); photoInput.value = ''; renderFiles();
});
document.querySelector('[data-focus-photo]').addEventListener('click', () => { photoInput.focus({preventScroll:true}); });
const estimateForm = document.querySelector('#estimate-form');
estimateForm.addEventListener('input', event => { event.target.removeAttribute('aria-invalid'); showError(''); });
estimateForm.addEventListener('submit', event => {
  event.preventDefault(); showError('');
  const formData = new FormData(estimateForm);
  const name = String(formData.get('name')).trim();
  const phone = String(formData.get('phone')).trim();
  const digits = phone.replace(/\D/g, '');
  if (!name) { showError('Укажите, как к вам обращаться.'); estimateForm.elements.name.setAttribute('aria-invalid','true'); estimateForm.elements.name.focus(); return; }
  if (digits.length < 9 || digits.length > 15) { showError('Укажите номер телефона с кодом оператора — от 9 до 15 цифр.'); estimateForm.elements.phone.setAttribute('aria-invalid','true'); estimateForm.elements.phone.focus(); return; }
  const values = [['Имя', name], ['Телефон', phone], ['Услуга', String(formData.get('service'))], ['Автомобиль', String(formData.get('car')).trim() || 'Не указан'], ['Фотографии', selectedFiles.length ? `${selectedFiles.length} шт.: ${selectedFiles.map(file => file.name).join(', ')}` : 'Не добавлены']];
  document.querySelector('#request-preview').replaceChildren(...values.map(([label, value]) => {
    const row = document.createElement('div'); const term = document.createElement('dt'); const description = document.createElement('dd'); term.textContent = label; description.textContent = value; row.append(term, description); return row;
  }));
  previewDialog.setAttribute('aria-label', 'Предпросмотр заявки — демо');
  previewDialog.showModal();
});

const mobileCall = document.querySelector('.mobile-call');
let heroVisible = true;
let estimateVisible = false;
const callObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.target.matches('.hero')) heroVisible = entry.isIntersecting;
    else estimateVisible = entry.isIntersecting;
  });
  const visible = !heroVisible && !estimateVisible;
  mobileCall.classList.toggle('visible', visible);
  mobileCall.inert = !visible;
}, {threshold:0});
callObserver.observe(document.querySelector('.hero'));
callObserver.observe(document.querySelector('#estimate'));
document.querySelector('#year').textContent = new Date().getFullYear();
