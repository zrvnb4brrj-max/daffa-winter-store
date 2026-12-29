(() => {
  const arabic = value => String(value).replace(/[0-9]/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
  const products = {
    'coat-women': { name: 'معطف ندى', detail: 'صوف ممزوج · بني كاكاو', price: 590, image: 'assets/editorial-02.jpg' },
    'coat-men': { name: 'معطف السهل', detail: 'صوف ناعم · فحمي', price: 640, image: 'assets/editorial-03.jpg' },
    knit: { name: 'معطف غيمة', detail: 'قصّة طويلة · أسود', price: 380, image: 'assets/editorial-04.jpg' },
    scarf: { name: 'وشاح سكون', detail: 'صوف فاخر · عاجي', price: 190, image: 'assets/editorial-01.jpg' }
  };
  const cart = new Map();
  const filterButtons = [...document.querySelectorAll('.filter-tab')];
  const cards = [...document.querySelectorAll('.product-card')];
  const resultLabel = document.getElementById('resultLabel');
  const cartDrawer = document.getElementById('cartDrawer');
  const backdrop = document.getElementById('drawerBackdrop');
  const cartItems = document.getElementById('cartItems');
  const cartCount = document.getElementById('cartCount');
  const drawerCount = document.getElementById('drawerCount');
  const subtotal = document.getElementById('subtotal');
  const toast = document.getElementById('toast');
  let selectedFilter = 'all';
  let toastTimer;
  let previousFocus;

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2400);
  }

  function updateProducts() {
    const query = document.getElementById('searchInput').value.trim().toLocaleLowerCase('ar');
    let visible = 0;
    cards.forEach(card => {
      const categoryMatches = selectedFilter === 'all' || card.dataset.category === selectedFilter;
      const textMatches = !query || card.dataset.name.toLocaleLowerCase('ar').includes(query) || card.textContent.toLocaleLowerCase('ar').includes(query);
      const show = categoryMatches && textMatches;
      card.classList.toggle('is-hidden', !show);
      card.setAttribute('aria-hidden', String(!show));
      if (show) visible += 1;
    });
    resultLabel.textContent = visible ? `${arabic(visible)} ${visible === 1 ? 'قطعة مختارة' : 'قطع مختارة'}` : 'لا توجد نتائج';
  }

  filterButtons.forEach(button => button.addEventListener('click', () => {
    selectedFilter = button.dataset.filter;
    filterButtons.forEach(item => {
      const active = item === button;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-pressed', String(active));
    });
    updateProducts();
  }));
  filterButtons.forEach(button => button.setAttribute('aria-pressed', String(button.classList.contains('is-active'))));
  document.querySelectorAll('.desktop-link, .mobile-view-all a').forEach(link => link.addEventListener('click', () => {
    document.getElementById('searchInput').value = '';
    filterButtons.find(button => button.dataset.filter === 'all').click();
  }));

  document.querySelectorAll('[data-collection]').forEach(link => link.addEventListener('click', () => {
    const filter = link.dataset.collection;
    const target = filterButtons.find(button => button.dataset.filter === filter);
    if (target) target.click();
  }));

  const searchBar = document.getElementById('searchBar');
  const searchInput = document.getElementById('searchInput');
  document.getElementById('searchToggle').addEventListener('click', () => {
    const open = !searchBar.classList.contains('is-open');
    searchBar.classList.toggle('is-open', open);
    searchBar.setAttribute('aria-hidden', String(!open));
    if (open) searchInput.focus();
    else { searchInput.value = ''; updateProducts(); }
  });
  document.getElementById('searchClose').addEventListener('click', () => {
    searchBar.classList.remove('is-open');
    searchBar.setAttribute('aria-hidden', 'true');
    searchInput.value = '';
    updateProducts();
    document.getElementById('searchToggle').focus();
  });
  searchInput.addEventListener('input', updateProducts);
  searchInput.addEventListener('keydown', event => {
    if (event.key === 'Escape') document.getElementById('searchClose').click();
  });

  function renderCart() {
    const count = [...cart.values()].reduce((sum, quantity) => sum + quantity, 0);
    const total = [...cart.entries()].reduce((sum, [id, quantity]) => sum + products[id].price * quantity, 0);
    cartCount.textContent = arabic(count);
    drawerCount.textContent = `(${arabic(count)})`;
    subtotal.textContent = `${arabic(total.toLocaleString('en-US'))} ر.س`;
    if (!count) {
      cartItems.innerHTML = '<div class="empty-cart"><span>د</span><p>حقيبتك تنتظر أول قطعة دافئة.</p><a href="#products" id="continueShopping">استكشف المجموعة ←</a></div>';
      document.getElementById('continueShopping').addEventListener('click', closeCart);
      return;
    }
    cartItems.innerHTML = [...cart.entries()].map(([id, quantity]) => {
      const item = products[id];
      return `<div class="cart-line"><img class="cart-thumb" src="${item.image}" alt=""><div><h3>${item.name}</h3><p>${item.detail} · الكمية ${arabic(quantity)}</p><button class="remove-item" data-remove="${id}">إزالة</button></div><strong>${arabic((item.price * quantity).toLocaleString('en-US'))} ر.س</strong></div>`;
    }).join('');
    cartItems.querySelectorAll('[data-remove]').forEach(button => button.addEventListener('click', () => {
      cart.delete(button.dataset.remove);
      renderCart();
      showToast('تمت إزالة القطعة من حقيبتك');
    }));
  }

  document.querySelectorAll('.quick-add').forEach(button => button.addEventListener('click', () => {
    const id = button.dataset.product;
    cart.set(id, (cart.get(id) || 0) + 1);
    renderCart();
    showToast(`أضيف ${products[id].name} إلى الحقيبة`);
  }));
  document.querySelectorAll('.favorite-button').forEach(button => button.addEventListener('click', () => {
    const active = button.getAttribute('aria-pressed') !== 'true';
    button.setAttribute('aria-pressed', String(active));
    showToast(active ? 'أُضيفت القطعة إلى المفضلة' : 'أُزيلت القطعة من المفضلة');
  }));

  function openCart() {
    previousFocus = document.activeElement;
    backdrop.hidden = false;
    requestAnimationFrame(() => backdrop.classList.add('is-open'));
    cartDrawer.classList.add('is-open');
    cartDrawer.setAttribute('aria-hidden', 'false');
    cartDrawer.inert = false;
    document.body.classList.add('drawer-open');
    document.getElementById('cartClose').focus();
  }
  function closeCart() {
    cartDrawer.classList.remove('is-open');
    backdrop.classList.remove('is-open');
    cartDrawer.setAttribute('aria-hidden', 'true');
    cartDrawer.inert = true;
    document.body.classList.remove('drawer-open');
    window.setTimeout(() => { backdrop.hidden = true; }, 270);
    if (previousFocus && previousFocus.focus) previousFocus.focus();
  }
  document.getElementById('cartOpen').addEventListener('click', openCart);
  document.getElementById('cartClose').addEventListener('click', closeCart);
  backdrop.addEventListener('click', closeCart);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      if (cartDrawer.classList.contains('is-open')) closeCart();
      else if (searchBar.classList.contains('is-open')) document.getElementById('searchClose').click();
      document.getElementById('mainNav').classList.remove('is-open');
      document.getElementById('menuToggle').setAttribute('aria-expanded', 'false');
    }
    if (event.key === 'Tab' && cartDrawer.classList.contains('is-open')) {
      const focusables = [...cartDrawer.querySelectorAll('button:not([disabled]),a[href],input')];
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });
  document.getElementById('checkoutButton').addEventListener('click', () => showToast('واجهة عرض تجريبية — لا تتم معالجة أي دفعات'));

  const menuToggle = document.getElementById('menuToggle');
  const mainNav = document.getElementById('mainNav');
  menuToggle.addEventListener('click', () => {
    const open = !mainNav.classList.contains('is-open');
    mainNav.classList.toggle('is-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
  });
  mainNav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    mainNav.classList.remove('is-open');
    menuToggle.setAttribute('aria-expanded', 'false');
  }));

  document.getElementById('newsletterForm').addEventListener('submit', event => {
    event.preventDefault();
    if (!event.currentTarget.reportValidity()) return;
    showToast('نموذج تجريبي؛ لم يتم تسجيل البريد بعد');
    event.currentTarget.reset();
  });

  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  if (finePointer.matches) {
    document.querySelectorAll('[data-tilt], .product-image').forEach(element => {
      let frame = 0;
      const move = event => {
        if (frame) cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          const rect = element.getBoundingClientRect();
          const x = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
          const y = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
          const rx = ((.5 - y) * 4).toFixed(2) + 'deg';
          const ry = ((x - .5) * 4).toFixed(2) + 'deg';
          if (element.classList.contains('product-image')) {
            element.style.setProperty('--tiltX', ry);
            element.style.setProperty('--tiltY', rx);
          } else {
            element.style.setProperty('--mx', ry);
            element.style.setProperty('--my', rx);
          }
        });
      };
      const leave = () => {
        if (frame) cancelAnimationFrame(frame);
        if (element.classList.contains('product-image')) {
          element.style.setProperty('--tiltX', '0deg');
          element.style.setProperty('--tiltY', '0deg');
        } else {
          element.style.setProperty('--mx', '0deg');
          element.style.setProperty('--my', '0deg');
        }
      };
      element.addEventListener('pointermove', move, { passive: true });
      element.addEventListener('pointerleave', leave, { passive: true });
    });
  }
  renderCart();
})();
