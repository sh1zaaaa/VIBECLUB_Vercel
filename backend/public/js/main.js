const dialog = document.querySelector('#bookingDialog');
document.querySelectorAll('.js-book').forEach(button => {
    button.addEventListener('click', () => {
        if (typeof dialog.showModal === 'function')
            dialog.showModal();
    });
});
dialog?.addEventListener('click', event => {
    if (event.target === dialog)
        dialog.close();
});
const periodTabs = document.querySelectorAll('.price-tab');
const prices = document.querySelectorAll('.price-value');
periodTabs.forEach(tab => {
    tab.addEventListener('click', () => {
        const period = tab.dataset.period;
        periodTabs.forEach(item => {
            const active = item === tab;
            item.classList.toggle('is-active', active);
            item.setAttribute('aria-selected', String(active));
        });
        prices.forEach(price => {
            price.innerHTML = `${price.dataset[period]} <small>₽</small>`;
        });
    });
});
document.querySelector('#bookingForm')?.addEventListener('submit', event => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get('name')).trim();
    const zone = data.get('zone');
    const message = document.querySelector('.form-message');
    message.textContent = `Спасибо, ${name}! Заявка на зону ${zone} подготовлена. Backend подключим на следующем этапе.`;
    form.reset();
});
document.querySelector('#year').textContent = new Date().getFullYear();

const revealTargets = document.querySelectorAll('.zone-card,.price-card,.event-row,.spec-item');
if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });
    revealTargets.forEach(target => {
        target.classList.add('will-reveal');
        observer.observe(target);
    });
}
(async () => {
    const gates = [...document.querySelectorAll('.js-auth-gate')];
    if (!gates.length)
        return;
    gates.forEach(button => button.addEventListener('click', async (event) => {
        event.preventDefault();
        const next = button.dataset.next || '/booking.html';
        const params = new URLSearchParams();
        if (button.dataset.zone)
            params.set('zone', button.dataset.zone);
        if (button.dataset.hours)
            params.set('hours', button.dataset.hours);
        const query = params.toString();
        const target = query ? `${next}?${query}` : next;
        const user = await Vibe.me().catch(() => null);
        if (user)
            location.assign(target);
        else
            Vibe.requestLogin(target);
    }));
})();
