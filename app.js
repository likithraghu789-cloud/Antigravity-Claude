document.addEventListener('DOMContentLoaded', () => {
    // Inject Products from shared data.js
    const productGrid = document.getElementById('product-grid');
    if (productGrid && window.products) {
        window.products.forEach(product => {
            const productHTML = `
                <div class="product-card reveal ${product.delay}">
                    <div class="product-image-wrapper">
                        <img src="${product.image}" alt="${product.name}" class="product-img">
                        <a href="product.html?id=${product.id}" class="product-add-btn" style="text-decoration:none; text-align:center; display:flex; justify-content:center; align-items:center;">View Product</a>
                    </div>
                    <div class="product-info">
                        <span class="product-category">${product.category}</span>
                        <h3 class="product-name">${product.name}</h3>
                        <span class="product-price">From ₹${product.basePrice.toLocaleString('en-IN')}</span>
                    </div>
                </div>
            `;
            productGrid.innerHTML += productHTML;
        });
    }

    // Build-A-Box Subscription Logic
    let subSize = 0;
    let subPrice = 0;
    let selectedSubProducts = [];

    window.selectBundleSize = function(size, price, el) {
        subSize = size;
        subPrice = price;
        selectedSubProducts = [];

        const cards = document.querySelectorAll('.bundle-card');
        cards.forEach(card => card.classList.remove('selected'));
        // ── BUG FIX 5: replaced implicit global `event` with passed element ref ──
        // `event.currentTarget` is deprecated and breaks in strict mode / Firefox.
        if (el) el.classList.add('selected');

        document.getElementById('step-2').classList.remove('disabled');
        document.getElementById('required-count').textContent = subSize;
        updateSubUI();
        
        document.getElementById('step-2').scrollIntoView({ behavior: 'smooth', block: 'center' });
    };

    window.toggleSubProduct = function(productId) {
        if (subSize === 0) return;

        const index = selectedSubProducts.indexOf(productId);
        if (index > -1) {
            selectedSubProducts.splice(index, 1);
        } else {
            if (selectedSubProducts.length < subSize) {
                selectedSubProducts.push(productId);
            }
        }
        updateSubUI();
    };

    function updateSubUI() {
        const selectedCountEl = document.getElementById('selected-count');
        const miniGrid = document.getElementById('subscription-product-grid');
        if (!selectedCountEl || !miniGrid) return;

        selectedCountEl.textContent = selectedSubProducts.length;
        miniGrid.innerHTML = '';

        window.products.forEach(product => {
            const isSelected = selectedSubProducts.includes(product.id);
            miniGrid.innerHTML += `
                <div class="mini-product ${isSelected ? 'selected' : ''}" onclick="toggleSubProduct(${product.id})">
                    <img src="${product.image}" alt="${product.name}">
                    <h5>${product.name}</h5>
                </div>
            `;
        });

        const step3 = document.getElementById('step-3');
        if (selectedSubProducts.length === subSize && subSize > 0) {
            step3.classList.remove('disabled');
        } else {
            step3.classList.add('disabled');
        }
    }

    if (document.getElementById('subscription-product-grid')) {
        updateSubUI();
    }

    window.addSubscriptionToCart = function() {
        if (selectedSubProducts.length !== subSize) return;

        const selectedNames = selectedSubProducts.map(id => {
            return window.products.find(p => p.id === id).name;
        });

        const subItemName = `${subSize}-Pack Coffee Subscription`;
        const subItemDetails = `Includes: ${selectedNames.join(', ')}`;

        const existingSub = window.cart.find(item => item.isSubscription);
        if (existingSub) {
            existingSub.price = subPrice;
            existingSub.name = subItemName;
            existingSub.details = subItemDetails;
        } else {
            window.cart.push({
                id: 'sub-' + Date.now(),
                name: subItemName,
                details: subItemDetails,
                price: subPrice,
                image: "assets/subscription_box_1777210796328.png",
                quantity: 1,
                isSubscription: true
            });
        }

        if(window.saveCart) window.saveCart();
        if(window.openCart) window.openCart();
        if(window.showToast) window.showToast(`Subscription added to cart!`);
        
        // Reset
        subSize = 0;
        selectedSubProducts = [];
        document.querySelectorAll('.bundle-card').forEach(c => c.classList.remove('selected'));
        document.getElementById('step-2').classList.add('disabled');
        document.getElementById('step-3').classList.add('disabled');
        updateSubUI();
    };

    // Navbar Scroll Effect
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // Mobile Menu Toggle
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    const mobileLinks = document.querySelectorAll('.mobile-link');
    let isMenuOpen = false;

    function toggleMenu() {
        isMenuOpen = !isMenuOpen;
        if (isMenuOpen) {
            mobileMenu.classList.add('active');
            mobileMenuBtn.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
        } else {
            mobileMenu.classList.remove('active');
            mobileMenuBtn.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>';
        }
    }

    if(mobileMenuBtn) mobileMenuBtn.addEventListener('click', toggleMenu);
    mobileLinks.forEach(link => link.addEventListener('click', toggleMenu));

    // ── BUG FIX 6: IntersectionObserver replaces the scroll listener loop ────
    // Old approach kept every revealed element in a `querySelectorAll` loop on
    // every scroll event. IntersectionObserver fires once per element and
    // `unobserve` stops tracking it after reveal, preventing memory leaks.
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                revealObserver.unobserve(entry.target); // stop watching once revealed
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));
});
