/**
 * ToolPe - Digital Products Marketplace (Dynamic)
 * Main JavaScript File
 */



document.addEventListener('DOMContentLoaded', () => {
    const {
        db, collection, getDocs, onSnapshot, doc, getDoc, setDoc, increment, addDoc
    } = window.firebaseAPI;

    // --- 1. Loading Animation ---
    const loader = document.getElementById('loader');
    setTimeout(() => {
        loader.style.opacity = '0';
        setTimeout(() => {
            loader.style.display = 'none';
        }, 500);
    }, 800);

    // --- 2. Theme Toggle ---
    const themeToggleBtn = document.getElementById('themeToggle');
    const rootHtml = document.documentElement;

    const savedTheme = localStorage.getItem('ToolPe_theme') || 'dark';
    rootHtml.setAttribute('data-theme', savedTheme);

    themeToggleBtn.addEventListener('click', () => {
        const currentTheme = rootHtml.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

        rootHtml.setAttribute('data-theme', newTheme);
        localStorage.setItem('ToolPe_theme', newTheme);
    });

    // --- 3. Sticky Header ---
    const header = document.getElementById('header');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) header.classList.add('scrolled');
        else header.classList.remove('scrolled');
    });

    // --- 4. Mobile Hamburger Menu ---
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const navLinks = document.querySelector('.nav-links');

    mobileMenuBtn.addEventListener('click', () => {
        navLinks.classList.toggle('active');
        const icon = mobileMenuBtn.querySelector('i');
        if (navLinks.classList.contains('active')) icon.classList.replace('fa-bars', 'fa-xmark');
        else icon.classList.replace('fa-xmark', 'fa-bars');
    });

    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('active');
            mobileMenuBtn.querySelector('i').classList.replace('fa-xmark', 'fa-bars');
        });
    });

    // --- 5. Visitor Counter Logic (Firebase) ---
    async function trackVisitor() {
        if (sessionStorage.getItem('ToolPe_visited')) return;

        try {
            await setDoc(doc(db, "stats/platform"), {
                visitors: increment(1)
            }, { merge: true });
            sessionStorage.setItem('ToolPe_visited', 'true');
        } catch (e) {
            console.log("Analytics error or Firebase offline");
        }
    }
    trackVisitor();

    // --- 6. Dynamic Products Render ---
    const productGrid = document.getElementById('productGrid');

    // Fallback Mock Display
    let currentProducts = [
        { id: 'm1', name: 'Canva Pro Lifetime (Personal Email)', category: 'software', price: 9.99, image: 'https://images.unsplash.com/photo-1626785774573-4b799315345d?q=80&w=400', badge: '-80% Hot' },
        { id: 'm2', name: 'ChatGPT Plus Shared Access', category: 'software', price: 14.99, image: 'https://images.unsplash.com/photo-1694605963243-7f7cd4f0144f?q=80&w=400', badge: 'Best Seller' },
        { id: 'm3', name: 'Envato Elements 1 Year', category: 'digital', price: 29.99, image: 'https://images.unsplash.com/photo-1542744094-3a31f272c490?q=80&w=400', badge: 'Trending' },
        { id: 'm4', name: 'WoodMart WooCommerce Theme', category: 'theme', price: 12.00, image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?q=80&w=400', badge: '' },
        { id: 'm5', name: 'Advance 40+ Premium Tools Bundle', category: 'tools', price: 39.00, image: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=400', badge: '-60% Off' },
    ];

    function renderProducts(products) {
        productGrid.innerHTML = '';
        products.forEach(p => {
            const badgeHTML = p.badge ? `<div class="card-badge badge-hot">${p.badge}</div>` : '';

            const card = document.createElement('div');
            card.className = 'product-card glass-card fade-in appear';
            card.setAttribute('data-category', p.category);
            card.innerHTML = `
                ${badgeHTML}
                <div class="card-img">
                    <img src="${p.image}" alt="${p.name}" loading="lazy">
                </div>
                <div class="card-body">
                    <span class="category">${p.category}</span>
                    <h3 class="product-title">${p.name}</h3>
                    <div class="rating">
                        <i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i>
                    </div>
                    <div class="card-footer">
                        <span class="price">$${parseFloat(p.price).toFixed(2)}</span>
                        <button class="btn btn-icon btn-add-cart" data-id="${p.id}" data-name="${p.name}" data-price="${p.price}">
                            <i class="fa-solid fa-cart-plus"></i>
                        </button>
                    </div>
                </div>
            `;
            productGrid.appendChild(card);
        });

        // Reattach Add to cart logic
        attachCartListeners();
    }

    try {
        onSnapshot(collection(db, "products"), (snapshot) => {
            if (!snapshot.empty) {
                currentProducts = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            }
            renderProducts(currentProducts);
        }, (error) => {
            renderProducts(currentProducts);
        });
    } catch (e) {
        renderProducts(currentProducts);
    }

    // --- 7. Category Filtering ---
    const filterBtns = document.querySelectorAll('.filter-btn, .cat-link');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            if (btn.classList.contains('cat-link')) e.preventDefault();

            // Remove active class
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            if (btn.classList.contains('filter-btn')) btn.classList.add('active');

            const filterValue = btn.getAttribute('data-filter') || btn.getAttribute('data-cat');

            document.getElementById('products').scrollIntoView({ behavior: 'smooth' });

            const productCards = document.querySelectorAll('.product-card');
            productCards.forEach(card => {
                if (filterValue === 'all' || card.getAttribute('data-category') === filterValue) {
                    card.style.display = 'block';
                    setTimeout(() => {
                        card.style.opacity = '1';
                        card.style.transform = 'translateY(0)';
                    }, 50);
                } else {
                    card.style.opacity = '0';
                    card.style.transform = 'translateY(20px)';
                    setTimeout(() => { card.style.display = 'none'; }, 300);
                }
            });
        });
    });

    // --- 8. Cart Management (Local + Sync Mock) ---
    const cartCountEl = document.getElementById('cartCount');
    let cart = JSON.parse(localStorage.getItem('ToolPe_cart')) || [];

    function updateCartUI() {
        cartCountEl.textContent = cart.length;
        localStorage.setItem('ToolPe_cart', JSON.stringify(cart));

        // Update modal list if open
        const list = document.getElementById('cartItemsList');
        if (!list) return;

        list.innerHTML = '';
        let total = 0;

        if (cart.length === 0) {
            list.innerHTML = '<p class="text-center text-muted">Your cart is empty.</p>';
            document.getElementById('cartTotalPrice').textContent = `$0.00`;
            return;
        }

        cart.forEach((item, index) => {
            total += parseFloat(item.price);
            const div = document.createElement('div');
            div.style.display = 'flex';
            div.style.justifyContent = 'space-between';
            div.style.padding = '0.5rem 0';
            div.style.borderBottom = '1px solid rgba(255,255,255,0.1)';
            div.innerHTML = `
                <div><strong>${item.name}</strong></div>
                <div style="display:flex; gap:10px; align-items:center;">
                    <span class="text-primary">$${parseFloat(item.price).toFixed(2)}</span>
                    <button class="text-warning" style="background:none; border:none; cursor:pointer;" onclick="removeCartItem(${index})"><i class="fa-solid fa-trash"></i></button>
                </div>
            `;
            list.appendChild(div);
        });
        document.getElementById('cartTotalPrice').textContent = `$${total.toFixed(2)}`;
    }
    updateCartUI();

    window.removeCartItem = function (index) {
        cart.splice(index, 1);
        updateCartUI();
        showToast("Item removed", "info");
    }

    function attachCartListeners() {
        document.querySelectorAll('.btn-add-cart').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.currentTarget.getAttribute('data-id');
                const name = e.currentTarget.getAttribute('data-name');
                const price = e.currentTarget.getAttribute('data-price');

                cart.push({ id, name, price });
                updateCartUI();

                showToast(`Added ${name} to cart!`, 'success');

                const icon = e.currentTarget.querySelector('i');
                icon.classList.add('fa-beat');
                setTimeout(() => icon.classList.remove('fa-beat'), 1000);
            });
        });
    }

    // --- 9. Mock Checkout (Creates Admin Order) ---
    window.processCheckout = async function () {
        if (cart.length === 0) {
            showToast("Your cart is empty!", "error");
            return;
        }

        const total = cart.reduce((acc, curr) => acc + parseFloat(curr.price), 0);

        try {
            // Write to mock DB collection
            await addDoc(collection(db, "orders"), {
                orderId: 'ORD-' + Date.now().toString().slice(-6),
                email: 'customer@example.com', // Mocks user email
                product: cart.length > 1 ? `${cart[0].name} +${cart.length - 1} more` : cart[0].name,
                amount: total,
                date: new Date().toLocaleDateString(),
                status: 'Completed'
            });

            // Update stats
            await setDoc(doc(db, "stats/platform"), {
                totalOrders: increment(1),
                totalRevenue: increment(total)
            }, { merge: true });

            showToast("Payment Successful! License sent to email.", "success");

            // Clear cart
            cart = [];
            updateCartUI();
            closeModal('cartModal');

        } catch (e) {
            console.error("Firebase unconfigured for purchase", e);
            // Fallback local memory
            showToast("Demo Checkout Successful! Use Admin Panel 'Demo Mode' to see simulation.", "success");
            cart = [];
            updateCartUI();
            closeModal('cartModal');
        }
    }


    // --- 10. Modals Logic (Global access) ---
    window.openModal = function (modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';
            if (modalId === 'cartModal') updateCartUI();
        }
    }

    window.closeModal = function (modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('active');
            document.body.style.overflow = 'auto';
        }
    }

    window.switchAuthTab = function (tab) {
        document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));

        if (tab === 'login') {
            document.querySelectorAll('.auth-tab')[0].classList.add('active');
            document.getElementById('loginForm').classList.add('active');
        } else {
            document.querySelectorAll('.auth-tab')[1].classList.add('active');
            document.getElementById('signupForm').classList.add('active');
        }
    }

    // --- 11. FAQ Accordion ---
    const accordionHeaders = document.querySelectorAll('.accordion-header');
    accordionHeaders.forEach(header => {
        header.addEventListener('click', () => {
            const item = header.parentElement;
            const content = item.querySelector('.accordion-content');
            const isActive = item.classList.contains('active');

            document.querySelectorAll('.accordion-item').forEach(i => {
                i.classList.remove('active');
                i.querySelector('.accordion-content').style.maxHeight = null;
            });

            if (!isActive) {
                item.classList.add('active');
                content.style.maxHeight = content.scrollHeight + 'px';
            }
        });
    });

    // --- 12. Scroll Animations & To Top ---
    const appearOptions = { threshold: 0.15, rootMargin: "0px 0px -50px 0px" };
    const appearOnScroll = new IntersectionObserver(function (entries, observer) {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('appear');
            observer.unobserve(entry.target);
        });
    }, appearOptions);

    document.querySelectorAll('.fade-in, .slide-up').forEach(el => appearOnScroll.observe(el));

    const scrollTopBtn = document.getElementById('scrollTopBtn');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 500) scrollTopBtn.classList.add('visible');
        else scrollTopBtn.classList.remove('visible');
    });

    scrollTopBtn.addEventListener('click', () => { window.scrollTo({ top: 0, behavior: 'smooth' }); });

    // --- 13. Toasts ---
    window.showToast = function (message, type = 'info') {
        const toastContainer = document.getElementById('toastContainer');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        const icon = type === 'success' ? '<i class="fa-solid fa-circle-check text-accent"></i>' : (type === 'error' ? '<i class="fa-solid fa-circle-xmark text-danger"></i>' : '<i class="fa-solid fa-circle-info text-primary"></i>');
        toast.innerHTML = `${icon} <span>${message}</span>`;
        toastContainer.appendChild(toast);

        setTimeout(() => {
            toast.classList.add('fadeOut');
            toast.addEventListener('animationend', () => toast.remove());
        }, 3000);
    }
});
