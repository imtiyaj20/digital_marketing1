/**
 * ToolPe - Admin Dashboard Logic
 */


document.addEventListener('DOMContentLoaded', () => {
    const {
        auth, db, collection, addDoc, getDocs, doc, deleteDoc, updateDoc,
        signInWithEmailAndPassword, onAuthStateChanged, signOut,
        onSnapshot
    } = window.firebaseAPI;

    // Default Demo credentials checker
    const IS_DEMO = true;

    // --- 1. Auth Management ---
    const loginOverlay = document.getElementById('adminLoginOverlay');
    const adminContainer = document.getElementById('adminContainer');
    const loginForm = document.getElementById('adminLoginForm');
    const errorMsg = document.getElementById('loginError');

    // Check Auth State
    onAuthStateChanged(auth, (user) => {
        if (user || IS_DEMO) {
            // Logged in (or bypassing for demo)
            loginOverlay.style.display = 'none';
            adminContainer.style.display = 'flex';
            if (IS_DEMO && !user) console.log("Running in DEMO Mode. Firebase Auth bypassed.");
            loadDashboardData();
        } else {
            // Not logged in
            loginOverlay.style.display = 'flex';
            adminContainer.style.display = 'none';
        }
    });

    // Login Form Submit
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('adminEmail').value;
        const pass = document.getElementById('adminPassword').value;

        if (IS_DEMO && email === 'admin@test.com' && pass === 'admin123') {
            loginOverlay.style.display = 'none';
            adminContainer.style.display = 'flex';
            loadDashboardData();
            showAdminToast("Logged in via Demo mode", "success");
            return;
        }

        try {
            await signInWithEmailAndPassword(auth, email, pass);
            showAdminToast("Login successful", "success");
        } catch (error) {
            errorMsg.textContent = "Invalid credentials or Firebase not configured.";
            console.error(error);
        }
    });

    // Logout
    document.getElementById('adminLogoutBtn').addEventListener('click', () => {
        if (IS_DEMO) {
            loginOverlay.style.display = 'flex';
            adminContainer.style.display = 'none';
            document.getElementById('adminEmail').value = '';
            document.getElementById('adminPassword').value = '';
            return;
        }
        signOut(auth).then(() => {
            showAdminToast("Logged out");
        });
    });

    // --- 2. Navigation & Views ---
    const navLinks = document.querySelectorAll('.nav-list a');
    const views = document.querySelectorAll('.view-section');
    const viewTitle = document.getElementById('viewTitle');

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            // Reset active links
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');

            // Switch view
            const targetView = link.getAttribute('data-view');

            // Reusable global fn
            window.switchAdminView(targetView);
        });
    });

    window.switchAdminView = function (viewId) {
        views.forEach(v => v.classList.remove('active'));
        document.getElementById(`view-${viewId}`).classList.add('active');

        // Update Title
        const titles = {
            'dashboard': 'Dashboard Overview',
            'products': 'Manage Products',
            'orders': 'Orders & Sales',
            'settings': 'Platform Settings'
        };
        viewTitle.textContent = titles[viewId] || 'Dashboard';

        if (window.innerWidth < 900) {
            document.querySelector('.admin-sidebar').classList.remove('show');
        }
    };

    // Mobile Sidebar
    document.getElementById('sidebarToggle').addEventListener('click', () => {
        document.querySelector('.admin-sidebar').classList.toggle('show');
    });

    // --- 3. Data Loading & Subscriptions ---

    // Fallback Mock Data if Firebase config is missing
    let mockProducts = [
        { id: '1', name: 'Canva Pro Lifetime', category: 'software', price: 15.00, image: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?q=80&w=400', badge: 'Hot' },
        { id: '2', name: 'Envato Elements 1 Year', category: 'software', price: 25.00, image: 'https://images.unsplash.com/photo-1542744094-3a31f272c490?q=80&w=400', badge: 'Best Seller' },
        { id: '3', name: 'Premium WP Bundles', category: 'theme', price: 10.00, image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?q=80&w=400', badge: '' }
    ];

    let mockOrders = [
        { id: 'ORD-1001', email: 'johndoe@email.com', product: 'Canva Pro Lifetime', amount: 15.00, date: new Date().toLocaleDateString(), status: 'Completed' },
        { id: 'ORD-1002', email: 'alice.m@email.com', product: 'Premium WP Bundles', amount: 10.00, date: new Date().toLocaleDateString(), status: 'Pending' }
    ];

    function loadDashboardData() {
        // Here you would typically set up onSnapshot listeners to Firebase
        // Since we want this to work even before the user puts their API key in, we use fallback mock logic

        try {
            // Attempt to read from Firebase stats
            onSnapshot(doc(db, "stats/platform"), (docSnap) => {
                if (docSnap.exists) {
                    const data = docSnap.data();
                    document.getElementById('statVisitors').textContent = data.visitors || 0;
                    document.getElementById('statOrders').textContent = data.totalOrders || 0;
                    document.getElementById('statRevenue').textContent = `$${(data.totalRevenue || 0).toFixed(2)}`;
                } else {
                    renderMockStats();
                }
            }, (error) => {
                renderMockStats(); // Fallback to mock on error
            });

            // Listen to Products
            onSnapshot(collection(db, "products"), (snapshot) => {
                if (!snapshot.empty) {
                    const prods = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                    renderProductsTable(prods);
                } else {
                    renderProductsTable(mockProducts);
                }
            }, (err) => {
                renderProductsTable(mockProducts);
            });

            // Listen to Orders
            onSnapshot(collection(db, "orders"), (snapshot) => {
                if (!snapshot.empty) {
                    const ords = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                    renderOrdersTable(ords);
                } else {
                    renderOrdersTable(mockOrders);
                }
            }, (err) => {
                renderOrdersTable(mockOrders);
            });

        } catch (e) {
            console.log("Using Mock Data (Firebase not fully configured yet)");
            renderMockStats();
            renderProductsTable(mockProducts);
            renderOrdersTable(mockOrders);
        }
    }

    function renderMockStats() {
        document.getElementById('statVisitors').textContent = '1,245';
        document.getElementById('statOrders').textContent = mockOrders.length;
        document.getElementById('statRevenue').textContent = `$${Object.values(mockOrders).reduce((a, b) => a + b.amount, 0).toFixed(2)}`;
    }

    function renderProductsTable(products) {
        const tbody = document.getElementById('productsTbody');
        tbody.innerHTML = '';
        if (products.length === 0) {
            tbody.innerHTML = `<tr><td colspan="5" class="text-center">No products found. Add your first product!</td></tr>`;
            return;
        }

        products.forEach(p => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><img src="${p.image}" class="table-img" alt="${p.name}"></td>
                <td><strong>${p.name}</strong><br><small class="text-muted">${p.badge || 'No Badge'}</small></td>
                <td><span style="text-transform:capitalize;">${p.category}</span></td>
                <td>$${parseFloat(p.price).toFixed(2)}</td>
                <td>
                    <button class="icon-btn text-primary" onclick="editProduct('${p.id}')"><i class="fa-solid fa-pen-to-square"></i></button>
                    <button class="icon-btn text-warning" onclick="deleteProduct('${p.id}')"><i class="fa-solid fa-trash"></i></button>
                </td>
            `;
            tbody.appendChild(tr);
        });

        // Store globally for edit mapping
        window.currentProducts = products;
    }

    function renderOrdersTable(orders) {
        const recentTbody = document.getElementById('recentOrdersTbody');
        const allTbody = document.getElementById('allOrdersTbody');
        recentTbody.innerHTML = '';
        allTbody.innerHTML = '';

        orders.forEach((o, index) => {
            const statusClass = o.status === 'Completed' ? 'status-completed' : 'status-pending';

            const trHTML = `
                <td><strong>${o.id || o.orderId}</strong></td>
                <td>${o.email}</td>
                <td>${o.product}</td>
                <td>$${parseFloat(o.amount).toFixed(2)}</td>
                <td>${o.date}</td>
                <td><span class="badge-status ${statusClass}">${o.status}</span></td>
            `;

            // All orders
            const tr1 = document.createElement('tr');
            tr1.innerHTML = trHTML + `<td><button class="btn btn-sm btn-outline">View</button></td>`;
            allTbody.appendChild(tr1);

            // Recent orders (just first 5)
            if (index < 5) {
                const tr2 = document.createElement('tr');
                tr2.innerHTML = trHTML;
                recentTbody.appendChild(tr2);
            }
        });
    }

    // --- 4. Product Modal & CRUD Logic ---
    const productModal = document.getElementById('productModal');
    const productForm = document.getElementById('productForm');

    window.openProductModal = function () {
        productForm.reset();
        document.getElementById('productId').value = '';
        document.getElementById('productModalTitle').textContent = 'Add New Product';
        productModal.classList.add('active');
    };

    window.closeAdminModal = function (id) {
        document.getElementById(id).classList.remove('active');
    };

    productForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = document.getElementById('productId').value;
        const newProduct = {
            name: document.getElementById('pName').value,
            category: document.getElementById('pCategory').value,
            price: parseFloat(document.getElementById('pPrice').value),
            image: document.getElementById('pImage').value,
            badge: document.getElementById('pBadge').value
        };

        try {
            if (id) {
                // Update
                if (!IS_DEMO) await updateDoc(doc(db, `products/${id}`), newProduct);
                else {
                    const idx = mockProducts.findIndex(p => p.id === id);
                    if (idx > -1) mockProducts[idx] = { ...mockProducts[idx], ...newProduct };
                }
                showAdminToast("Product updated successfully", "success");
            } else {
                // Add
                if (!IS_DEMO) await addDoc(collection(db, "products"), newProduct);
                else {
                    newProduct.id = Date.now().toString();
                    mockProducts.push(newProduct);
                }
                showAdminToast("Product added successfully", "success");
            }
            closeAdminModal('productModal');
            if (IS_DEMO) renderProductsTable(mockProducts);
        } catch (error) {
            console.error("Error saving product: ", error);
            showAdminToast("Error saving product. Check console.", "error");
        }
    });

    window.editProduct = function (id) {
        const prod = window.currentProducts.find(p => p.id === id);
        if (!prod) return;

        document.getElementById('productId').value = prod.id;
        document.getElementById('pName').value = prod.name;
        document.getElementById('pCategory').value = prod.category;
        document.getElementById('pPrice').value = prod.price;
        document.getElementById('pImage').value = prod.image;
        document.getElementById('pBadge').value = prod.badge || '';

        document.getElementById('productModalTitle').textContent = 'Edit Product';
        productModal.classList.add('active');
    };

    window.deleteProduct = async function (id) {
        if (confirm("Are you sure you want to delete this product?")) {
            try {
                if (!IS_DEMO) await deleteDoc(doc(db, `products/${id}`));
                else {
                    mockProducts = mockProducts.filter(p => p.id !== id);
                }
                showAdminToast("Product deleted", "success");
                if (IS_DEMO) renderProductsTable(mockProducts);
            } catch (error) {
                console.error("Error deleting: ", error);
            }
        }
    };

    // --- Utility: Admin Toast ---
    function showAdminToast(message, type = 'info') {
        const toastContainer = document.getElementById('toastContainer');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        const icon = type === 'success' ? '<i class="fa-solid fa-circle-check text-accent"></i>' : '<i class="fa-solid fa-circle-info text-primary"></i>';
        toast.innerHTML = `${icon} <span>${message}</span>`;
        toastContainer.appendChild(toast);

        setTimeout(() => {
            toast.classList.add('fadeOut');
            toast.addEventListener('animationend', () => toast.remove());
        }, 3000);
    }
});
