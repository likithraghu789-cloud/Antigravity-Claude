// Initialize cart from localStorage or empty array
window.cart = JSON.parse(localStorage.getItem('coorg_cart')) || [];

// ── BUG FIX 1: Cross-tab cart sync ──────────────────────────────────────────
// Without this, two open tabs would silently overwrite each other's cart state.
window.addEventListener('storage', (e) => {
    if (e.key === 'coorg_cart') {
        window.cart = JSON.parse(e.newValue) || [];
        if (typeof window.updateCartUI === 'function') window.updateCartUI();
    }
});

// ── BUG FIX 2: XSS sanitizer ─────────────────────────────────────────────────
// Prevents injected script tags in product names/details from executing.
function sanitizeText(str) {
    const div = document.createElement('div');
    div.textContent = String(str);
    return div.innerHTML;
}

document.addEventListener('DOMContentLoaded', () => {
    // UI Elements
    const cartCountElement = document.getElementById('cart-count');
    const cartSidebar = document.getElementById('cart-sidebar');
    const cartOverlay = document.getElementById('cart-overlay');
    const cartItemsContainer = document.getElementById('cart-items-container');
    const cartTotalPrice = document.getElementById('cart-total-price');
    const cartBtn = document.getElementById('cart-btn');
    const closeCartBtn = document.getElementById('close-cart-btn');
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toast-message');

    // Login Elements
    const loginBtn = document.getElementById('login-btn');
    const loginModal = document.querySelector('.login-modal');
    const loginOverlay = document.getElementById('login-overlay');
    const closeLoginBtn = document.getElementById('close-login-btn');

    // Toggle Functions
    window.openCart = function() {
        if(cartSidebar) cartSidebar.classList.add('active');
        if(cartOverlay) cartOverlay.classList.add('active');
    };
    
    window.closeCart = function() {
        if(cartSidebar) cartSidebar.classList.remove('active');
        if(cartOverlay) cartOverlay.classList.remove('active');
    };

    function openLogin() {
        if(loginModal) loginModal.classList.add('active');
        if(loginOverlay) loginOverlay.classList.add('active');
    }

    function closeLogin() {
        if(loginModal) loginModal.classList.remove('active');
        if(loginOverlay) loginOverlay.classList.remove('active');
    }

    // Event Listeners
    if(cartBtn) cartBtn.addEventListener('click', openCart);
    if(closeCartBtn) closeCartBtn.addEventListener('click', closeCart);
    if(cartOverlay) cartOverlay.addEventListener('click', closeCart);

    if(loginBtn) loginBtn.addEventListener('click', openLogin);
    if(closeLoginBtn) closeLoginBtn.addEventListener('click', closeLogin);
    if(loginOverlay) loginOverlay.addEventListener('click', (e) => {
        if(e.target === loginOverlay) closeLogin();
    });

    // ── BUG FIX 3: Escape key closes modals ──────────────────────────────────
    // Standard modal behaviour — users expect Escape to dismiss overlays.
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeLogin();
            closeCart();
        }
    });

    // Cart Core Functions
    window.saveCart = function() {
        localStorage.setItem('coorg_cart', JSON.stringify(cart));
        updateCartUI();
    };

    window.updateCartUI = function() {
        const headerCount = document.getElementById('cart-header-count');
        const cartBtnTotal = document.getElementById('cart-btn-total');
        
        if(!cartCountElement || !cartItemsContainer) return;

        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCountElement.textContent = totalItems;
        if(headerCount) headerCount.textContent = totalItems === 1 ? '1 item' : totalItems + ' items';
        
        cartItemsContainer.innerHTML = '';
        let total = 0;

        if (cart.length === 0) {
            cartItemsContainer.innerHTML = `
                <div style="text-align:center; padding: 3rem 1rem;">
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--clr-gray-300)" stroke-width="1.5" style="margin-bottom:1rem;"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
                    <p style="color:var(--clr-gray-500); font-weight:500;">Your cart is empty</p>
                    <a href="#products" onclick="window.closeCart()" style="color:var(--clr-gray-700); font-size:0.9rem; text-decoration:underline; margin-top:0.5rem; display:inline-block;">Browse our coffees</a>
                </div>`;
            if(cartBtnTotal) cartBtnTotal.textContent = '₹0.00';
            return;
        }

        cart.forEach(item => {
            const priceVal = parseFloat(item.price.toString().replace('₹', '').replace(/,/g, ''));
            total += priceVal * item.quantity;

            // ── BUG FIX 4: sanitize all dynamic strings before innerHTML injection ──
            const safeName    = sanitizeText(item.name);
            const safeImage   = sanitizeText(item.image);
            const safeDetails = item.details ? sanitizeText(item.details) : '';
            const safeId      = sanitizeText(item.id);

            const detailsStr = safeDetails
                ? `<div style="font-size: 0.85rem; color: var(--clr-gray-500); margin: 0.25rem 0 1rem 0;">${safeDetails}</div>`
                : '<div style="margin-bottom: 1rem;"></div>';

            cartItemsContainer.innerHTML += `
                <div class="cart-item" style="display: flex; gap: 1rem; padding: 1.5rem 0; border-bottom: 1px solid var(--clr-gray-200);">
                    <img src="${safeImage}" alt="${safeName}" style="width: 80px; height: 80px; object-fit: contain; background: #f9fafb; border-radius: 4px;">
                    <div style="flex-grow: 1; display: flex; flex-direction: column; justify-content: space-between;">
                        <div>
                            <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                                <div style="font-family: var(--font-primary); font-weight: 500; color: var(--clr-gray-900);">${safeName}</div>
                                <div style="font-weight: 500; color: var(--clr-gray-900);">₹${priceVal.toLocaleString('en-IN')}.00</div>
                            </div>
                            ${detailsStr}
                        </div>
                        <div style="display: flex; align-items: center; gap: 1rem;">
                            <div style="display: flex; align-items: center; border: 1px solid var(--clr-gray-300); border-radius: 4px; overflow: hidden;">
                                <button onclick="updateQuantity('${safeId}', -1)" style="background: none; border: none; width: 30px; height: 30px; cursor: pointer; color: var(--clr-gray-600);">-</button>
                                <span style="width: 30px; text-align: center; font-size: 0.9rem;">${item.quantity}</span>
                                <button onclick="updateQuantity('${safeId}', 1)" style="background: none; border: none; width: 30px; height: 30px; cursor: pointer; color: var(--clr-gray-600);">+</button>
                            </div>
                            <button onclick="removeItem('${safeId}')" style="background: none; border: none; font-size: 0.85rem; text-decoration: underline; color: var(--clr-gray-500); cursor: pointer;">Remove</button>
                        </div>
                    </div>
                </div>
            `;
        });

        if(cartBtnTotal) cartBtnTotal.textContent = '₹' + total.toLocaleString('en-IN') + '.00';
    };

    window.updateQuantity = function(id, change) {
        const item = cart.find(item => item.id == id);
        if (item) {
            item.quantity += change;
            if (item.quantity <= 0) {
                cart = cart.filter(i => i.id != id);
            }
            saveCart();
        }
    };

    window.removeItem = function(id) {
        cart = cart.filter(i => i.id != id);
        saveCart();
    };

    window.showToast = function(message) {
        if(!toast || !toastMessage) return;
        toastMessage.textContent = message;
        toast.classList.add('show');
        if(cartCountElement) {
            cartCountElement.style.transform = 'scale(1.2)';
            setTimeout(() => { cartCountElement.style.transform = 'scale(1)'; }, 200);
        }
        setTimeout(() => { toast.classList.remove('show'); }, 3000);
    };

    // Init UI
    updateCartUI();
});
