window.Vibe = { api: async (url, options = {}) => {
        const r = await fetch(url, { credentials: 'same-origin', headers: { 'Content-Type': 'application/json', ...(options.headers || {}) }, ...options });
        const data = await r.json().catch(() => ({}));
        if (!r.ok)
            throw new Error(data.message || 'Ошибка запроса');
        return data;
    }, me: async () => {
        const d = await Vibe.api('/api/auth/me');
        return d.user;
    }, money: v => new Intl.NumberFormat('ru-RU').format(Number(v || 0)) + ' ₽', date: v => new Date(v).toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' }), status: s => ({ pending: 'Ожидает подтверждения', confirmed: 'Подтверждена', cancelled: 'Отменена', completed: 'Завершена', no_show: 'Неявка', open: 'Регистрация открыта', closed: 'Регистрация закрыта', finished: 'Завершён' })[s] || s, escape: s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])) };

const mainNav = document.querySelector('#main-nav');
const menuToggle = document.querySelector('.menu-toggle');
const authDialog = document.querySelector('#authDialog');
const adminNav = document.querySelector('#adminNav');

function setMenuOpen(open) {
    mainNav.classList.toggle('is-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
}

menuToggle.addEventListener('click', () => {
    setMenuOpen(menuToggle.getAttribute('aria-expanded') === 'false');
});
mainNav.addEventListener('click', event => {
    if (event.target.closest('a'))
        setMenuOpen(false);
});
document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
        menuToggle.focus();
    }
});
window.matchMedia('(max-width: 850px)').addEventListener('change', () => setMenuOpen(false));

Vibe.updateAdminNav = user => {
    if (adminNav)
        adminNav.hidden = user?.role !== 'admin';
};

Vibe.requestLogin = target => {
    if (authDialog) {
        sessionStorage.setItem('vibeclub_after_auth', target);
        authDialog.querySelector('[data-auth-mode="login"]').click();
        authDialog.showModal();
        return;
    }
    const params = new URLSearchParams({ auth: 'login', next: target });
    location.assign('/?' + params);
};

const header = document.querySelector('.site-header');
header.querySelectorAll('a').forEach(link => {
    if (!link.hash && link.pathname === location.pathname)
        link.setAttribute('aria-current', 'page');
});

header.querySelectorAll('[data-requires-auth]').forEach(link => {
    link.addEventListener('click', async event => {
        if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
            return;
        event.preventDefault();
        setMenuOpen(false);
        const user = await Vibe.me().catch(() => null);
        const target = link.pathname;
        if (user)
            location.assign(target);
        else
            Vibe.requestLogin(target);
    });
});

if (!authDialog)
    Vibe.me().then(Vibe.updateAdminNav).catch(() => {});

const glow = document.querySelector('.cursor-glow');
if (window.matchMedia('(pointer: fine)').matches) {
    window.addEventListener('pointermove', event => {
        glow.style.setProperty('--glow-x', `${event.clientX}px`);
        glow.style.setProperty('--glow-y', `${event.clientY}px`);
    }, { passive: true });
}
else {
    glow.remove();
}
