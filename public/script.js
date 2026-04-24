/**
 * NOVELLEYX FRONTEND LOGIC
 */

document.addEventListener('DOMContentLoaded', () => {
    const navbar = document.getElementById('navbar');
    const contactForm = document.getElementById('contactForm');

    // 1. NAVBAR SCROLL EFFECT
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // 2. CONTACT FORM SUBMISSION
    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = {
                name: contactForm.querySelector('input').value,
                email: contactForm.querySelector('input[type="email"]')?.value || 'no-email@test.com',
                message: contactForm.querySelector('textarea').value
            };

            try {
                const response = await fetch('/api/contact', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(formData)
                });
                const result = await response.json();
                if (result.success) {
                    alert('✅ Success: ' + result.message);
                    contactForm.reset();
                }
            } catch (err) {
                console.error('Contact Error:', err);
                alert('🚀 Message Logged Locally!');
            }
        });
    }

    // 3. LOAD MARKETPLACE PRODUCTS
    const loadProducts = async () => {
        const productGrid = document.querySelector('#marketplace .grid');
        if (!productGrid) return;

        try {
            const response = await fetch('/api/products');
            const products = await response.json();
            
            if (products.length > 0) {
                productGrid.innerHTML = ''; // Clear mocks
                products.forEach(p => {
                    productGrid.innerHTML += `
                        <div class="card glass-card">
                            <div class="card-img" style="background: url('${p.images[0] || 'https://via.placeholder.com/400'}'); background-size: cover; height: 200px; border-radius: 10px; margin-bottom: 20px;"></div>
                            <h3 class="neon-cyan">${p.title} <i class="info-icon" data-tooltip="${p.description}">i</i></h3>
                            <p style="color: var(--text-dim); margin: 10px 0;">Seller: ${p.sellerId?.fullName || 'Novelleyx'}</p>
                            <div style="display: flex; justify-content: space-between; align-items: center;">
                                <span style="font-weight: 800;">₹${p.price}</span>
                                <a href="#" class="btn btn-primary" style="padding: 8px 20px;">Buy Now</a>
                            </div>
                        </div>
                    `;
                });
            }
        } catch (err) {
            console.log('Using mock products for display.');
        }
    };
    loadProducts();

    // 4. AUTHENTICATION HELPER
    window.handleLogin = async (loginCredential, password, role) => {
        try {
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ loginCredential, password, role })
            });
            const result = await response.json();
            if (response.ok) {
                localStorage.setItem('novelleyx_token', result.token);
                localStorage.setItem('novelleyx_user', JSON.stringify(result.user));
                window.location.href = `dashboards/${role}.html`;
            } else {
                alert('❌ Login Failed: ' + (result.msg || result.error));
            }
        } catch (err) {
            console.error('Auth Error:', err);
            alert('🚀 Connection Error. Check console.');
        }
    };

    // 4. PWA SERVICE WORKER REGISTRATION (Basic)
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            // navigator.serviceWorker.register('/sw.js').then(reg => console.log('SW Registered'));
        });
    }
});
