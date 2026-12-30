/*=============== ENTOTO CRISP - BUYING PAGE JS ===============*/
(() => {
   'use strict';

   /*=============== MENU & HEADER ===============*/
   const toggle = document.getElementById('nav-toggle');
   const navMenu = document.getElementById('nav-menu');
   const navClose = document.getElementById('nav-close');
   const header = document.getElementById('header');

   if (toggle && navMenu) {
      toggle.addEventListener('click', () => navMenu.classList.add('show-menu'));
   }
   if (navClose && navMenu) {
      navClose.addEventListener('click', () => navMenu.classList.remove('show-menu'));
   }
   document.querySelectorAll('.nav__link').forEach(link => {
      link.addEventListener('click', () => navMenu && navMenu.classList.remove('show-menu'));
   });

   const shadowHeader = () => {
      if (header) {
         header.classList.toggle('shadow-header', window.scrollY > 10);
      }
   };
   shadowHeader();
   window.addEventListener('scroll', shadowHeader);

   /*=============== CATALOG & CART ===============*/
   const CATALOG = {
      mini1: { name: '1 Mini Bucket', price: 750 },
      mini2: { name: '2 Mini Bucket', price: 1250 },
      combo: { name: 'Supreme Combo', price: 1950 }
   };
   const DELIVERY_FEE = 150;
   const FREE_DELIVERY_AT = 2000;
   const STORAGE_KEY = 'entoto-crisp-cart';

   const itemsEl = document.getElementById('buy-summary-items');
   const emptyEl = document.getElementById('buy-summary-empty');
   const subtotalEl = document.getElementById('buy-subtotal');
   const deliveryEl = document.getElementById('buy-delivery');
   const totalEl = document.getElementById('buy-total');
   const submitBtn = document.getElementById('buy-submit');
   const errorEl = document.getElementById('buy-error');
   const form = document.getElementById('buy-form');
   const checkoutGrid = document.getElementById('buy-checkout-grid');
   const confirmEl = document.getElementById('buy-confirm');
   const confirmText = document.getElementById('buy-confirm-text');
   const againBtn = document.getElementById('buy-again');

   if (!itemsEl || !form) return;

   const loadCart = () => {
      try {
         const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
         const clean = {};
         Object.keys(CATALOG).forEach(key => {
            const qty = Number(saved[key]);
            if (Number.isInteger(qty) && qty > 0) clean[key] = Math.min(qty, 99);
         });
         return clean;
      } catch (e) {
         return {};
      }
   };

   let cart = loadCart();

   const saveCart = () => {
      try {
         localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
      } catch (e) {
         /* Storage unavailable — cart still works for this session */
      }
   };

   const format = amount => amount + ' ETB';

   const render = () => {
      itemsEl.replaceChildren();
      const keys = Object.keys(CATALOG).filter(key => cart[key] > 0);

      emptyEl.hidden = keys.length > 0;
      submitBtn.disabled = keys.length === 0;
      if (errorEl) errorEl.hidden = true;

      let subtotal = 0;

      keys.forEach(key => {
         const item = CATALOG[key];
         const qty = cart[key];
         subtotal += item.price * qty;

         const row = document.createElement('div');
         row.className = 'buy-summary__item';

         const name = document.createElement('span');
         name.className = 'buy-summary__item-name';
         name.textContent = item.name;

         const price = document.createElement('span');
         price.className = 'buy-summary__item-price';
         price.textContent = format(item.price * qty);

         const qtyWrap = document.createElement('div');
         qtyWrap.className = 'buy-summary__qty';

         const minus = document.createElement('button');
         minus.type = 'button';
         minus.setAttribute('aria-label', 'Decrease ' + item.name + ' quantity');
         minus.textContent = '−';
         minus.addEventListener('click', () => changeQty(key, -1));

         const count = document.createElement('span');
         count.className = 'buy-summary__qty-count';
         count.textContent = String(qty);

         const plus = document.createElement('button');
         plus.type = 'button';
         plus.setAttribute('aria-label', 'Increase ' + item.name + ' quantity');
         plus.textContent = '+';
         plus.addEventListener('click', () => changeQty(key, 1));

         qtyWrap.append(minus, count, plus);

         const remove = document.createElement('button');
         remove.type = 'button';
         remove.className = 'buy-summary__remove';
         remove.textContent = 'Remove';
         remove.addEventListener('click', () => {
            delete cart[key];
            saveCart();
            render();
         });

         row.append(name, price, qtyWrap, remove);
         itemsEl.appendChild(row);
      });

      const delivery = keys.length === 0 || subtotal >= FREE_DELIVERY_AT ? 0 : DELIVERY_FEE;
      subtotalEl.textContent = format(subtotal);
      deliveryEl.textContent = delivery === 0 ? 'Free' : format(delivery);
      totalEl.textContent = format(subtotal + delivery);
   };

   const changeQty = (key, delta) => {
      if (!CATALOG[key]) return;
      const next = (cart[key] || 0) + delta;
      if (next <= 0) {
         delete cart[key];
      } else {
         cart[key] = Math.min(next, 99);
      }
      saveCart();
      render();
   };

   document.querySelectorAll('[data-add]').forEach(btn => {
      btn.addEventListener('click', () => {
         const key = btn.getAttribute('data-add');
         if (!CATALOG[key]) return;
         changeQty(key, 1);
         btn.classList.add('added');
         const original = btn.dataset.label || btn.textContent;
         btn.dataset.label = original;
         btn.textContent = 'Added ✓';
         clearTimeout(btn._resetTimer);
         btn._resetTimer = setTimeout(() => {
            btn.classList.remove('added');
            btn.textContent = original;
         }, 1200);
      });
   });

   /*=============== ORDER SUBMISSION ===============*/
   const showError = message => {
      if (!errorEl) return;
      errorEl.textContent = message;
      errorEl.hidden = false;
   };

   form.addEventListener('submit', event => {
      event.preventDefault();
      const keys = Object.keys(CATALOG).filter(key => cart[key] > 0);
      if (keys.length === 0) {
         showError('Please add a bucket to your basket first.');
         return;
      }

      const name = form.elements.name.value.trim();
      const phone = form.elements.phone.value.trim();
      const address = form.elements.address.value.trim();
      const area = form.elements.area.value;
      const payment = form.querySelector('input[name="payment"]:checked');
      const notes = form.elements.notes.value.trim();

      if (name.length < 2) {
         showError('Please enter your full name.');
         form.elements.name.focus();
         return;
      }
      if (!/^(?:\+251|0)?9\d{8}$/.test(phone.replace(/[\s-]/g, ''))) {
         showError('Please enter a valid Ethiopian phone number (e.g. 0912345678).');
         form.elements.phone.focus();
         return;
      }
      if (address.length < 4) {
         showError('Please enter your delivery address or landmark.');
         form.elements.address.focus();
         return;
      }

      const orderId = 'EC-' + String(Date.now()).slice(-6);
      const total = totalEl.textContent;
      const itemsSummary = keys.map(key => cart[key] + ' × ' + CATALOG[key].name).join(', ');

      if (errorEl) errorEl.hidden = true;
      confirmText.textContent =
         'Order ' + orderId + ' for ' + name + ' (' + itemsSummary + ') is confirmed. ' +
         'We will deliver to ' + area + ', ' + address + ' — total ' + total +
         ' via ' + (payment ? payment.value : 'Cash on Delivery') + '.' +
         (notes ? ' Note: ' + notes : '');

      cart = {};
      saveCart();
      form.reset();
      render();
      checkoutGrid.hidden = true;
      if (confirmEl) {
         confirmEl.hidden = false;
         confirmEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
   });

   if (againBtn) {
      againBtn.addEventListener('click', () => {
         if (confirmEl) confirmEl.hidden = true;
         checkoutGrid.hidden = false;
         checkoutGrid.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
   }

   render();
})();
