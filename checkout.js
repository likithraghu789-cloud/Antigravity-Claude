document.addEventListener('DOMContentLoaded', () => {
    // 1. Load Cart & Render Summary
    const cart = JSON.parse(localStorage.getItem('coorg_cart')) || [];
    const container = document.getElementById('checkout-items-container');
    const subtotalEl = document.getElementById('checkout-subtotal');
    const totalEl = document.getElementById('checkout-total');

    if (cart.length === 0) {
        container.innerHTML = '<p style="text-align:center; padding: 2rem 0; color: #666;">Your cart is empty.</p>';
        subtotalEl.textContent = '₹0.00';
        totalEl.textContent = '₹0.00';
    } else {
        let total = 0;
        container.innerHTML = '';

        cart.forEach(item => {
            const priceVal = parseFloat(item.price.toString().replace('₹', '').replace(/,/g, ''));
            total += priceVal * item.quantity;
            
            const detailsStr = item.details ? `<div class="item-variant">${item.details}</div>` : '';

            container.innerHTML += `
                <div class="summary-item">
                    <div class="item-image-wrapper">
                        <img src="${item.image}" alt="${item.name}">
                        <div class="item-badge">${item.quantity}</div>
                    </div>
                    <div class="item-info">
                        <div class="item-title">${item.name}</div>
                        ${detailsStr}
                    </div>
                    <div class="item-price">₹${priceVal.toLocaleString('en-IN')}.00</div>
                </div>
            `;
        });

        const totalStr = '₹' + total.toLocaleString('en-IN') + '.00';
        subtotalEl.textContent = totalStr;
        totalEl.textContent = totalStr;
    }

    // 2. Handle Payment Method Radio Toggles
    const paymentRadios = document.querySelectorAll('input[name="payment_method"]');
    paymentRadios.forEach(radio => {
        radio.addEventListener('change', (e) => {
            // Remove active class from all
            document.querySelectorAll('input[name="payment_method"]').forEach(r => {
                r.closest('.payment-box').classList.remove('active');
            });
            // Add active class to checked
            if (e.target.checked) {
                e.target.closest('.payment-box').classList.add('active');
            }
        });
    });

    // 3. Handle Billing Address Radio Toggles
    const billingRadios = document.querySelectorAll('input[name="billing_address"]');
    billingRadios.forEach(radio => {
        radio.addEventListener('change', (e) => {
            document.querySelectorAll('input[name="billing_address"]').forEach(r => {
                r.closest('.payment-box').classList.remove('active');
            });
            if (e.target.checked) {
                e.target.closest('.payment-box').classList.add('active');
            }
        });
    });

    // 4. Handle Form Submission (Mock Payment)
    const form = document.getElementById('checkout-form');
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Change button state
        const btn = document.querySelector('.btn-pay');
        const originalText = btn.textContent;
        btn.textContent = 'Processing...';
        btn.style.opacity = '0.7';
        btn.disabled = true;

        // Simulate network request
        setTimeout(() => {
            alert('Payment Successful! Thank you for your order.');
            // Clear cart
            localStorage.removeItem('coorg_cart');
            // Redirect to home
            window.location.href = 'index.html';
        }, 1500);
    });
});
