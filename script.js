const coffeeList = [
    { id: 1, cat: 'filter', name: 'Ефіопія Їргачефф', notes: 'Бергамот, жасмин, білий персик', weight: '250 г', price: 390, roast: 'Світла обсмажка' },
    { id: 2, cat: 'espresso', name: 'Бразилія Моджіана', notes: 'Фундук, молочний шоколад, карамель', weight: '250 г', price: 320, roast: 'Середня обсмажка' },
    { id: 3, cat: 'filter', name: 'Колумбія Уїла', notes: 'Червоне яблуко, тростинний цукор, слива', weight: '250 г', price: 410, roast: 'Світла обсмажка' },
    { id: 4, cat: 'espresso', name: 'KavaCraft Blend №1', notes: 'Темний шоколад, мигдаль, щільне тіло', weight: '1 кг', price: 980, roast: 'Середня обсмажка' },
    { id: 5, cat: 'drip', name: 'Набір дріп-кави (10 шт)', notes: 'Мікс Ефіопії, Кенії та Колумбії', weight: '10 × 12 г', price: 360, roast: 'Для подорожей' },
    { id: 6, cat: 'drip', name: 'Декаф Колумбія (Дріпи)', notes: 'Какао, печене яблуко, без кофеїну', weight: '10 × 12 г', price: 380, roast: 'Sugar Cane Decaf' }
];

const CART_KEY = 'kavacraft_cart';

// Дістаємо збережений кошик з localStorage
function loadCart() {
    try {
        const raw = localStorage.getItem(CART_KEY);
        return raw ? JSON.parse(raw) : {};
    } catch {
        return {};
    }
}

function saveCart() {
    try {
        localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
        // ігноруємо, якщо сховище заблоковане
    }
}

let cart = loadCart();
let promoDiscount = 0;

const gridEl = document.getElementById('productGrid');
const cartItemsEl = document.getElementById('cartItems');
const cartCountEl = document.getElementById('cartCount');
const cartTotalEl = document.getElementById('cartTotal');
const cartOverlay = document.getElementById('cartOverlay');
const cartMsgEl = document.getElementById('cartMsg');

// Мобільне меню
document.getElementById('navToggle').addEventListener('click', () => {
    document.getElementById('mobileNav').classList.toggle('is-hidden');
});

// Створення картки товару через DOM
function buildCard(item) {
    const card = document.createElement('article');
    card.className = 'coffee-card';
    card.innerHTML = `
        <div>
            <div class="coffee-meta">
                <span class="coffee-roast">${item.roast}</span>
                <span class="coffee-weight">${item.weight}</span>
            </div>
            <h3 class="coffee-name">${item.name}</h3>
            <p class="coffee-notes">${item.notes}</p>
        </div>
        <div class="coffee-bottom">
            <span class="coffee-price">${item.price} &#8372;</span>
            <button type="button" data-add="${item.id}" class="add-btn">Додати в кошик</button>
        </div>
    `;
    return card;
}

function showCatalog(category) {
    gridEl.innerHTML = '';
    const items = category === 'all'
        ? coffeeList
        : coffeeList.filter(p => p.cat === category);

    items.forEach(item => {
        gridEl.appendChild(buildCard(item));
    });
}

// Делегування кліку для додавання в кошик
gridEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-add]');
    if (!btn) return;

    const id = Number(btn.dataset.add);
    cart[id] = (cart[id] || 0) + 1;
    saveCart();
    updateCart();

    btn.textContent = 'Додано!';
    setTimeout(() => {
        btn.textContent = 'Додати в кошик';
    }, 800);
});

// Фільтри категорій
document.getElementById('catFilters').addEventListener('click', (e) => {
    const btn = e.target.closest('.filter-btn');
    if (!btn) return;

    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('is-active'));
    btn.classList.add('is-active');
    showCatalog(btn.dataset.cat);
});

// Оновлення списку в кошику
function updateCart() {
    const entries = Object.entries(cart).filter(([, qty]) => qty > 0);
    const totalCount = entries.reduce((sum, [, qty]) => sum + qty, 0);
    cartCountEl.textContent = totalCount;

    if (!entries.length) {
        cartItemsEl.innerHTML = '<p class="cart-empty">Кошик порожній. Додайте улюблене зерно з каталогу.</p>';
        cartTotalEl.textContent = '0 ₴';
        return;
    }

    let sum = 0;
    cartItemsEl.innerHTML = entries.map(([id, qty]) => {
        const product = coffeeList.find(p => p.id === Number(id));
        if (!product) return '';
        sum += product.price * qty;

        return `
            <div class="cart-item">
                <div>
                    <div class="cart-item-title">${product.name}</div>
                    <div class="cart-item-price">${product.price} ₴ &times; ${qty}</div>
                </div>
                <div class="qty-controls">
                    <button type="button" data-dec="${product.id}" class="qty-btn">-</button>
                    <span class="qty-val">${qty}</span>
                    <button type="button" data-inc="${product.id}" class="qty-btn">+</button>
                </div>
            </div>
        `;
    }).join('');

    const finalSum = Math.round(sum * (1 - promoDiscount));
    cartTotalEl.textContent = `${finalSum.toLocaleString('uk-UA')} ₴`;
}

// Зміна кількості прямо в кошику
cartItemsEl.addEventListener('click', (e) => {
    const incBtn = e.target.closest('[data-inc]');
    const decBtn = e.target.closest('[data-dec]');

    if (incBtn) {
        const id = Number(incBtn.dataset.inc);
        cart[id] = (cart[id] || 0) + 1;
        saveCart();
        updateCart();
    } else if (decBtn) {
        const id = Number(decBtn.dataset.dec);
        cart[id] = Math.max(0, (cart[id] || 0) - 1);
        if (cart[id] === 0) delete cart[id];
        saveCart();
        updateCart();
    }
});

// Відкриття / закриття кошика
document.getElementById('openCartBtn').addEventListener('click', () => cartOverlay.classList.remove('is-hidden'));
document.getElementById('closeCartBtn').addEventListener('click', () => cartOverlay.classList.add('is-hidden'));
cartOverlay.addEventListener('click', (e) => {
    if (e.target === cartOverlay) cartOverlay.classList.add('is-hidden');
});

function showCartNote(text, isOk) {
    cartMsgEl.textContent = text;
    cartMsgEl.className = `cart-msg ${isOk ? 'is-ok' : 'is-warn'}`;
}

// Промокод
document.getElementById('applyPromoBtn').addEventListener('click', () => {
    const code = document.getElementById('promoInput').value.trim().toUpperCase();
    if (code === 'KAVA10') {
        promoDiscount = 0.1;
        showCartNote('Промокод KAVA10 активовано (-10%)!', true);
    } else {
        promoDiscount = 0;
        showCartNote('Промокод не знайдено. Спробуйте KAVA10.', false);
    }
    updateCart();
});

// Оформлення замовлення
document.getElementById('checkoutBtn').addEventListener('click', () => {
    if (!Object.keys(cart).length) {
        showCartNote('Спочатку додайте хоча б один товар у кошик.', false);
        return;
    }
    cart = {};
    promoDiscount = 0;
    saveCart();
    updateCart();
    showCartNote('Замовлення прийнято! Менеджер зв’яжеться, щоб уточнити помел.', true);
});

// Бронювання столика
document.getElementById('bookingForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('bookName').value.trim();
    const guests = document.getElementById('bookGuests').value;
    const status = document.getElementById('bookStatus');

    status.textContent = `${name}, столик на ${guests} осіб заброньовано! Чекаємо на вас.`;
    status.classList.remove('is-hidden');
    e.target.reset();
});

// Старт
showCatalog('all');
updateCart();