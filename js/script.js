// --- Product Data Array ---
const PRODUCTS = [
  { id: 1,  name: "Boat Headphone", category: "electronics", price: 1500, image: "images/headphone1.jpg", description: "Experience premium sound quality with these noise-cancelling headphones. Perfect for music, calls, and all-day comfort." },
  { id: 2,  name: "Smart Watch",    category: "electronics", price: 1250, image: "images/watch.jpg",       description: "A sleek and powerful smartwatch designed to track your daily activity and keep you connected throughout the day." },
  { id: 3,  name: "Samsung Phone",  category: "electronics", price: 20000,image: "images/phone.jpg",       description: "A next-gen phone with an ultra-clear camera system and fast performance. Enjoy a vivid display and long battery life." },
  { id: 4,  name: "Double Size Bed",category: "home",        price: 6500, image: "images/bed.jpg",         description: "A spacious and comfortable double bed designed to elevate your bedroom’s look. Durable build ensures restful sleep every night." },
  { id: 5,  name: "Grey Shirt",     category: "fashion",     price: 600,  image: "images/shirt.jpg",       description: "A soft and stylish grey shirt perfect for everyday wear. Versatile design pairs effortlessly with any outfit." },
  { id: 6,  name: "Sofa",           category: "home",        price: 7000, image: "images/sofa.jpg",        description: "A modern, comfortable sofa with premium cushioning. Perfect for living rooms, offering style and all-day relaxation." },
  { id: 7,  name: "Blue Jeans",     category: "fashion",     price: 999,  image: "images/bluejeans.jpg",   description: "Classic blue jeans made from durable, soft denim. Designed for comfort and a perfect everyday fit." },
  { id: 8,  name: "Leather Wallet", category: "accessories", price: 400,  image: "images/wallet.jpg",      description: "A genuine leather wallet with multiple card slots. Sleek, durable, and designed to keep your essentials organized." },
  { id: 9,  name: "Black Bag",      category: "accessories", price: 700,  image: "images/bag1.jpg",        description: "A stylish black bag with spacious compartments for daily essentials. Lightweight, durable, and perfect for everyday use." },
  { id: 10, name: "Black Pant",     category: "fashion",     price: 700,  image: "images/BlackPant.jpg",   description: "Classic black pant with a modern slim fit." },
  { id: 11, name: "Red Bag",        category: "accessories", price: 700,  image: "images/bag2.jpg",        description: "A stylish red bag with spacious compartments for daily essentials. Lightweight, durable, and perfect for everyday use." }
];

// Encapsulate to avoid global leaks
(() => {
  'use strict';

  // --- State ---
  const cart = {}; // { [id]: qty }

  // --- DOM references (defensive) ---
  const productGrid = document.getElementById('product-grid');
  const searchBar = document.getElementById('search-bar');
  const categoryButtons = document.querySelectorAll('.filter-btn');
  const themeToggle = document.getElementById('theme-toggle');
  const cartCountElement = document.getElementById('cart-count');
  const modal = document.getElementById('product-modal');
  const closeModalBtn = document.querySelector('.close-btn');
  const noResultsEl = document.getElementById('no-results');

  // Currency formatter (INR)
  const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 });

  // --- Small UI utilities ---
  function showToast(message, type = 'error', timeout = 3500) {
    try {
      let toast = document.createElement('div');
      toast.className = `app-toast app-toast--${type}`;
      toast.textContent = message;
      toast.setAttribute('role', 'status');
      toast.style.position = 'fixed';
      toast.style.right = '20px';
      toast.style.bottom = '20px';
      toast.style.zIndex = 9999;
      toast.style.padding = '10px 14px';
      toast.style.background = type === 'error' ? '#ff4d4f' : '#4caf50';
      toast.style.color = 'white';
      toast.style.borderRadius = '6px';
      toast.style.boxShadow = '0 6px 18px rgba(0,0,0,0.12)';
      document.body.appendChild(toast);
      setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 300);
      }, timeout);
    } catch (err) {
      // If toast creation fails, at least log
      console.error('showToast failed', err);
    }
  }

  function formatPrice(value) {
    try {
      return currency.format(Number(value || 0));
    } catch (err) {
      console.warn('formatPrice error, returning raw value', err);
      return `₹${Number(value || 0).toFixed(2)}`;
    }
  }

  // --- Defensive assertion for required DOM nodes ---
  function assertDomNodes() {
    if (!productGrid) throw new Error('Missing required element: #product-grid');
    // optional nodes produce warnings instead of throwing
    if (!cartCountElement) console.warn('Missing optional element: #cart-count (cart counter will not display)');
    if (!modal) console.warn('Missing optional element: #product-modal (modal will not function)');
  }

  // --- Button markup generator (single source) ---
  function getActionMarkup(id) {
    const qty = cart[id] || 0;
    if (qty <= 0) {
      return `<button class="btn add-to-cart" data-action="add" data-id="${id}" aria-label="Add product ${id} to cart">Add to Cart</button>`;
    }
    return `
      <div class="qty-control" aria-live="polite" data-id="${id}">
        <button class="btn qty-btn decrease" data-action="decrease" data-id="${id}" aria-label="Decrease quantity">−</button>
        <span class="qty-val" data-id="${id}">${qty}</span>
        <button class="btn qty-btn increase" data-action="increase" data-id="${id}" aria-label="Increase quantity">+</button>
      </div>
    `;
  }

  // --- Render products safely ---
  function displayProducts(productArray = []) {
    try {
      if (!productGrid) return;

      // Clear grid
      productGrid.innerHTML = '';

      if (!productArray || productArray.length === 0) {
        if (noResultsEl) noResultsEl.classList.remove('hidden');
        return;
      } else {
        if (noResultsEl) noResultsEl.classList.add('hidden');
      }

      const frag = document.createDocumentFragment();

      for (const p of productArray) {
        try {
          const card = document.createElement('div');
          card.className = 'card';

          const imgSrc = p.image || 'images/placeholder.png';
          const alt = p.name || 'Product';
          const price = formatPrice(p.price);

          card.innerHTML = `
            <img loading="lazy" src="${imgSrc}" alt="${alt}" class="card-img" onerror="this.src='images/placeholder.png'">
            <div class="card-content">
              <div class="card-header">
                <h3 class="card-title">${p.name}</h3>
                <span class="card-price">${price}</span>
              </div>
              <p class="card-desc">${p.description ?? ''}</p>
              <div class="card-actions">
                <button class="btn view-btn" data-action="view" data-id="${p.id}" aria-label="View ${p.name}">View Details</button>
                <div class="dynamic-btn-wrapper" id="btn-container-${p.id}">
                  ${getActionMarkup(p.id)}
                </div>
              </div>
            </div>
          `;
          frag.appendChild(card);
        } catch (innerErr) {
          console.error('Failed to render product', p, innerErr);
          // continue rendering other products
        }
      }

      productGrid.appendChild(frag);
      // ensure counters are in sync
      updateCartCounter();
    } catch (err) {
      console.error('displayProducts error', err);
      showToast('Failed to display products. See console for details.', 'error');
    }
  }

  // --- Cart operations with validation & error handling ---
  function validateId(id) {
    const n = Number(id);
    if (!Number.isInteger(n) || n <= 0) throw new Error(`Invalid product id: ${id}`);
    return n;
  }

  function addToCart(id) {
    try {
      id = validateId(id);
      if (!cart[id]) cart[id] = 0;
      cart[id] += 1;
      updateGlobalState(id);
    } catch (err) {
      console.error('addToCart error', err);
      showToast('Could not add item to cart.', 'error');
    }
  }

  function increaseQty(id) {
    try {
      id = validateId(id);
      if (!cart[id]) cart[id] = 0;
      cart[id] += 1;
      updateGlobalState(id);
    } catch (err) {
      console.error('increaseQty error', err);
      showToast('Could not increase quantity.', 'error');
    }
  }

  function decreaseQty(id) {
    try {
      id = validateId(id);
      if (!cart[id]) return; // nothing to do
      cart[id] -= 1;
      if (cart[id] <= 0) delete cart[id];
      updateGlobalState(id);
    } catch (err) {
      console.error('decreaseQty error', err);
      showToast('Could not decrease quantity.', 'error');
    }
  }

  function updateGlobalState(id) {
    try {
      updateCartCounter();
      updateProductButtonUI(id);
      updateModalButtonUI(id);
    } catch (err) {
      console.error('updateGlobalState error', err);
    }
  }

  function updateCartCounter() {
    try {
      if (!cartCountElement) return;
      const total = Object.values(cart).reduce((s, q) => s + q, 0);
      cartCountElement.textContent = total;
    } catch (err) {
      console.error('updateCartCounter error', err);
    }
  }

  // --- UI updates for buttons ---
  function updateProductButtonUI(id) {
    try {
      const container = document.getElementById(`btn-container-${id}`);
      if (container) container.innerHTML = getActionMarkup(id);
    } catch (err) {
      console.error('updateProductButtonUI error for id', id, err);
    }
  }

  function updateModalButtonUI(id) {
    try {
      if (!modal) return;
      const modalAction = modal.querySelector('#modal-action-container');
      if (modalAction && Number(modalAction.dataset.id) === Number(id)) {
        modalAction.innerHTML = getActionMarkup(id);
      }
    } catch (err) {
      console.error('updateModalButtonUI error', err);
    }
  }

  // --- Modal logic with defensive programming ---
  function openModal(id) {
    try {
      id = validateId(id);
      const product = PRODUCTS.find(p => p.id === id);
      if (!product) throw new Error(`Product not found: ${id}`);
      if (!modal) {
        showToast('Modal not available in this layout', 'error');
        return;
      }

      const modalBody = modal.querySelector('.modal-body');
      if (!modalBody) throw new Error('Modal body element missing');

      modalBody.innerHTML = `
        <div class="modal-image">
          <img src="${product.image || 'images/placeholder.png'}" alt="${product.name}" loading="lazy" onerror="this.src='images/placeholder.png'">
        </div>
        <div class="modal-info">
          <h2>${product.name}</h2>
          <span class="badge">${product.category}</span>
          <p>${product.description ?? ''}</p>
          <h3 style="margin:10px 0; font-size:1.5rem;">${formatPrice(product.price)}</h3>
          <div id="modal-action-container" class="modal-actions" data-id="${id}">
            ${getActionMarkup(id)}
          </div>
        </div>
      `;

      modal.style.display = 'flex';
      // requestAnimationFrame for smooth add class next tick
      window.requestAnimationFrame(() => modal.classList.add('show'));
    } catch (err) {
      console.error('openModal error', err);
      showToast('Unable to open product details.', 'error');
    }
  }

  function closeModal() {
    try {
      if (!modal) return;
      modal.classList.remove('show');
      setTimeout(() => { if (modal) modal.style.display = 'none'; }, 300);
    } catch (err) {
      console.error('closeModal error', err);
    }
  }

  // --- Centralized event delegation ---
  function onProductGridClick(e) {
    try {
      const target = e.target;
      const actionable = target.closest('[data-action]');
      if (!actionable) return;

      const action = actionable.dataset.action;
      const id = actionable.dataset.id;

      if (!action || !id) return;

      switch (action) {
        case 'view':
          openModal(id);
          break;
        case 'add':
          addToCart(id);
          break;
        case 'increase':
          increaseQty(id);
          break;
        case 'decrease':
          decreaseQty(id);
          break;
        default:
          console.warn('Unknown productGrid action:', action);
      }
    } catch (err) {
      console.error('onProductGridClick error', err);
      showToast('An unexpected error occurred.', 'error');
    }
  }

  function onModalClick(e) {
    try {
      const actionable = e.target.closest('[data-action]');
      if (!actionable) return;
      const action = actionable.dataset.action;
      const id = actionable.dataset.id;
      if (!action || !id) return;

      switch (action) {
        case 'add':
          addToCart(id);
          break;
        case 'increase':
          increaseQty(id);
          break;
        case 'decrease':
          decreaseQty(id);
          break;
        default:
          console.warn('Unknown modal action:', action);
      }
    } catch (err) {
      console.error('onModalClick error', err);
      showToast('An error occurred in the modal.', 'error');
    }
  }

  // --- Setup UI controls: search, categories, theme, modal closes ---
  function setupUI() {
    try {
      // Search
      if (searchBar) {
        searchBar.addEventListener('input', (e) => {
          try {
            const term = (e.target.value || '').trim().toLowerCase();
            const filtered = PRODUCTS.filter(p => {
              return (p.name || '').toLowerCase().includes(term)
                  || (p.category || '').toLowerCase().includes(term)
                  || (p.description || '').toLowerCase().includes(term);
            });
            displayProducts(filtered);
          } catch (err) {
            console.error('Search handler error', err);
            showToast('Search failed.', 'error');
          }
        });
      }

      // Category filters
      if (categoryButtons && categoryButtons.length) {
        categoryButtons.forEach(btn => {
          btn.addEventListener('click', (ev) => {
            try {
              categoryButtons.forEach(b => b.classList.remove('active'));
              btn.classList.add('active');
              const category = btn.dataset.category;
              if (!category || category === 'all') {
                displayProducts(PRODUCTS);
                return;
              }
              const filtered = PRODUCTS.filter(p => p.category === category);
              displayProducts(filtered);
            } catch (err) {
              console.error('Category filter error', err);
              showToast('Filter failed.', 'error');
            }
          });
        });
      }

      // Theme toggle
      if (themeToggle) {
        themeToggle.addEventListener('click', () => {
          try {
            document.body.classList.toggle('dark-mode');
            const icon = themeToggle.querySelector('i');
            if (!icon) return;
            if (document.body.classList.contains('dark-mode')) {
              icon.classList.remove('fa-moon');
              icon.classList.add('fa-sun');
            } else {
              icon.classList.remove('fa-sun');
              icon.classList.add('fa-moon');
            }
          } catch (err) {
            console.error('themeToggle error', err);
          }
        });
      }

      // Modal close button
      if (closeModalBtn) closeModalBtn.addEventListener('click', closeModal);

      // Close modal by clicking outside
      window.addEventListener('click', (e) => {
        if (modal && e.target === modal) closeModal();
      });

      // Esc to close
      window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal && modal.classList.contains('show')) closeModal();
      });

    } catch (err) {
      console.error('setupUI error', err);
      showToast('Failed to setup UI handlers.', 'error');
    }
  }

  // --- Hook up delegated listeners ---
  function attachDelegation() {
    try {
      if (productGrid) productGrid.addEventListener('click', onProductGridClick);
      if (modal) modal.addEventListener('click', onModalClick);
    } catch (err) {
      console.error('attachDelegation error', err);
    }
  }

  // --- Initialize app ---
  function init() {
    try {
      assertDomNodes();
      displayProducts(PRODUCTS);
      setupUI();
      attachDelegation();
      updateCartCounter();
      // expose for debugging/testing if needed
      window._SHOP = { openModal }; 
    } catch (err) {
      console.error('App init failed', err);
      showToast('Failed to initialize app. See console for details.', 'error');
    }
  }

  // Run
  init();

})();
