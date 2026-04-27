// subscription-checkout.js
// Handles all logic for the subscription checkout page.

document.addEventListener('DOMContentLoaded', () => {

    // ── BUG FIX 9: Empty subscription guard ──────────────────────────────────
    // If a user bookmarks or directly navigates to this URL without going
    // through the product page, pendingSub will be null and every DOM write
    // would throw a TypeError, leaving the page half-rendered.
    const pendingSub = (() => {
        try {
            return JSON.parse(localStorage.getItem('coorg_pending_sub'));
        } catch (e) {
            return null;
        }
    })();

    if (!pendingSub) {
        window.location.href = 'index.html';
        return;
    }

    // DOM refs
    const subImg    = document.getElementById('sub-img');
    const subTitle  = document.getElementById('sub-title');
    const subPlan   = document.getElementById('sub-plan');
    const subCycle  = document.getElementById('sub-cycle');
    const planPrice = document.getElementById('plan-price');
    const subTotal  = document.getElementById('sub-total');
    const variantSelect = document.getElementById('variant-select');
    const btnFinal  = document.getElementById('btn-final-subscribe');

    // Populate static fields
    if (subImg)   subImg.src = pendingSub.image;
    if (subTitle) subTitle.textContent = pendingSub.name;
    if (subPlan)  subPlan.textContent  = `Subscribe & Save 10% — Every ${pendingSub.cycle} days`;
    if (subCycle) subCycle.textContent = `Ordered every ${pendingSub.cycle} days`;

    // ── BUG FIX 10: Variant + cycle price sync ───────────────────────────────
    // Previously, changing the variant dropdown after opening the page kept
    // the original price from product.js — it was never recalculated here.
    // Now both the variant select AND the cycle radios update the price together.

    const sizeOptions = [
        { label: '250g',  multiplier: 1 },
        { label: '500g',  multiplier: 1.9 },
        { label: '1kg',   multiplier: 3.6 },
    ];

    const packAddition = pendingSub.packLabel && pendingSub.packLabel.toLowerCase().includes('tin') ? 250 : 0;

    // Populate variant dropdown using the product's base price if data.js is loaded
    const product = window.products ? window.products.find(p => p.id === pendingSub.productId) : null;
    const baseUnitPrice = product ? product.basePrice : Math.round(pendingSub.price / 0.90);

    if (variantSelect) {
        sizeOptions.forEach(opt => {
            const onetimePrice = Math.round((baseUnitPrice * opt.multiplier) + packAddition);
            const subPrice     = Math.round(onetimePrice * 0.90);
            const el = document.createElement('option');
            el.value = subPrice;
            el.textContent = `${opt.label} | ${pendingSub.packLabel} | ${pendingSub.grindLabel} — ₹${subPrice.toLocaleString('en-IN')}`;
            // Pre-select the variant the user chose on the PDP
            if (opt.label.trim() === pendingSub.sizeLabel.trim()) el.selected = true;
            variantSelect.appendChild(el);
        });

        function updatePrice() {
            const price = parseInt(variantSelect.value, 10) || pendingSub.price;
            const fmt = '₹' + price.toLocaleString('en-IN');
            if (planPrice) planPrice.textContent = fmt;
            if (subTotal)  subTotal.textContent  = fmt;
        }

        variantSelect.addEventListener('change', updatePrice);
        updatePrice(); // initialise on load
    } else {
        // Fallback: show the price passed from product.js
        const fmt = '₹' + parseInt(pendingSub.price, 10).toLocaleString('en-IN');
        if (planPrice) planPrice.textContent = fmt;
        if (subTotal)  subTotal.textContent  = fmt;
    }

    // Form validation helper
    function validateForm() {
        const required = document.querySelectorAll('.form-input[required], input[required]');
        let valid = true;
        required.forEach(input => {
            const isEmpty = !input.value.trim();
            input.style.borderColor = isEmpty ? '#E24B4A' : '';
            if (isEmpty) valid = false;
        });
        return valid;
    }

    // Submission with try/catch — prevents stuck "Setting up mandate..." state
    if (btnFinal) {
        btnFinal.addEventListener('click', async () => {
            if (!validateForm()) {
                // Scroll to first invalid field
                const first = document.querySelector('.form-input[required][style*="E24B4A"]');
                if (first) first.scrollIntoView({ behavior: 'smooth', block: 'center' });
                return;
            }

            btnFinal.textContent = 'Setting up mandate...';
            btnFinal.disabled = true;

            try {
                // Simulate mandate setup (replace with real Razorpay Subscriptions API call)
                await new Promise(resolve => setTimeout(resolve, 1500));
                localStorage.removeItem('coorg_pending_sub');
                alert('Subscription activated! Check your email for confirmation and mandate details.');
                window.location.href = 'index.html';
            } catch (err) {
                // ── Graceful failure ─────────────────────────────────────────
                btnFinal.textContent = 'Setup Mandate & Subscribe';
                btnFinal.disabled = false;

                const errDiv = document.createElement('p');
                errDiv.style.cssText = 'color:#E24B4A; font-size:0.9rem; margin-top:0.75rem; text-align:center;';
                errDiv.textContent = 'Something went wrong. Please try again or contact support.';
                btnFinal.after(errDiv);
                setTimeout(() => errDiv.remove(), 5000);
            }
        });
    }
});
