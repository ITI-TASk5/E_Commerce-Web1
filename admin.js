// RedStore Admin Panel
const admin = {
    user: null,
    products: [],
    orders: [],
    users: [],
    
    init() {
        this.checkAuth();
        this.loadData();
        this.updateUI();
        this.showSection('dashboard');
    },
    
    checkAuth() {
        const saved = JSON.parse(localStorage.getItem('redstore') || '{}');
        this.user = saved.user;
        
        // Redirect if not admin
        if (!this.user || !this.user.isAdmin) {
            window.location.href = 'index.html';
        }
    },
    
    loadData() {
        const saved = JSON.parse(localStorage.getItem('redstore') || '{}');
        this.products = saved.products || [];
        this.orders = saved.orders || [];
        this.users = saved.users || [];
    },
    
    save() {
        const saved = JSON.parse(localStorage.getItem('redstore') || '{}');
        saved.products = this.products;
        saved.orders = this.orders;
        saved.users = this.users;
        localStorage.setItem('redstore', JSON.stringify(saved));
    },
    
    updateUI() {
        if (this.user) {
            document.getElementById('adminName').textContent = this.user.name;
            document.getElementById('adminInitial').textContent = this.user.name[0].toUpperCase();
        }
    },
    
    showSection(section) {
        // Update active section
        document.querySelectorAll('.admin-section').forEach(s => s.classList.remove('active'));
        document.getElementById(section + 'Section').classList.add('active');
        
        // Update active menu item
        document.querySelectorAll('.sidebar-menu a').forEach(a => a.classList.remove('active'));
        document.querySelector(`.sidebar-menu a[onclick*="'${section}'"]`)?.classList.add('active');
        
        // Update page title
        const titles = {
            dashboard: 'Dashboard',
            products: 'Products Management',
            orders: 'Orders Management',
            users: 'Users Management'
        };
        document.getElementById('pageTitle').textContent = titles[section] || section;
        
        // Load section data
        if (section === 'dashboard') this.loadDashboard();
        if (section === 'products') this.loadProducts();
        if (section === 'orders') this.loadOrders();
        if (section === 'users') this.loadUsers();
        
        // Close sidebar on mobile
        document.getElementById('adminSidebar').classList.remove('active');
    },
    
    loadDashboard() {
        // Update stats
        document.getElementById('totalProducts').textContent = this.products.length;
        document.getElementById('totalOrders').textContent = this.orders.length;
        document.getElementById('totalUsers').textContent = this.users.length;
        
        const totalRevenue = this.orders.reduce((sum, order) => sum + order.total, 0);
        document.getElementById('totalRevenue').textContent = `${totalRevenue.toFixed(2)}`;
        
        // Update quick stats
        const pendingOrders = this.orders.filter(o => o.status === 'pending').length;
        const processingOrders = this.orders.filter(o => o.status === 'processing').length;
        const deliveredOrders = this.orders.filter(o => o.status === 'delivered').length;
        
        document.getElementById('pendingOrders').textContent = pendingOrders;
        document.getElementById('processingOrders').textContent = processingOrders;
        document.getElementById('deliveredOrders').textContent = deliveredOrders;
        
        // Load recent orders
        const recentOrders = this.orders.slice(-5).reverse();
        const html = recentOrders.length === 0 ? 
            '<p style="text-align:center;padding:20px;color:var(--text-light);">No orders yet</p>' :
            recentOrders.map(order => {
                const user = this.users.find(u => u.id === order.userId);
                return `
                    <div style="padding:15px;border-bottom:1px solid #eee;display:flex;justify-content:space-between;align-items:center;">
                        <div>
                            <strong>Order #${order.id}</strong>
                            <p style="color:var(--text-light);font-size:0.9rem;margin-top:5px;">
                                ${user?.name || 'Unknown'} • ${order.date}
                            </p>
                        </div>
                        <div style="text-align:right;">
                            <div style="font-weight:bold;color:var(--primary);margin-bottom:5px;">${order.total.toFixed(2)}</div>
                            <span class="order-status ${order.status}">${order.status}</span>
                        </div>
                    </div>
                `;
            }).join('');
        
        document.getElementById('recentOrdersList').innerHTML = html;
    },
    
    loadProducts() {
        if (this.products.length === 0) {
            document.getElementById('productsTableBody').innerHTML = '<tr><td colspan="6" style="text-align:center;padding:40px;color:var(--text-light);">No products available</td></tr>';
            return;
        }
        
        const html = this.products.map(p => `
            <tr>
                <td>${p.id}</td>
                <td><img src="${p.image}" style="width:50px;height:50px;object-fit:cover;border-radius:5px;"></td>
                <td>${p.title}</td>
                <td>$${p.price.toFixed(2)}</td>
                <td>${p.oldPrice ? '$' + p.oldPrice.toFixed(2) : '-'}</td>
                <td>
                    <button onclick="admin.editProduct(${p.id})" style="background:none;border:none;color:var(--primary);cursor:pointer;margin-right:10px;font-size:1.1rem;" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button onclick="admin.deleteProduct(${p.id})" style="background:none;border:none;color:var(--danger);cursor:pointer;font-size:1.1rem;" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');
        
        document.getElementById('productsTableBody').innerHTML = html;
    },
    
    loadOrders() {
        if (this.orders.length === 0) {
            document.getElementById('ordersTableBody').innerHTML = '<tr><td colspan="7" style="text-align:center;padding:40px;color:var(--text-light);">No orders available</td></tr>';
            return;
        }
        
        const html = this.orders.reverse().map(order => {
            const user = this.users.find(u => u.id === order.userId);
            return `
                <tr>
                    <td><strong>#${order.id}</strong></td>
                    <td>${user?.name || 'Unknown'}</td>
                    <td>${order.items.length} items</td>
                    <td>$${order.total.toFixed(2)}</td>
                    <td><span class="order-status ${order.status}">${order.status}</span></td>
                    <td>${order.date}</td>
                    <td>
                        <button onclick="admin.viewOrder(${order.id})" style="background:none;border:none;color:var(--primary);cursor:pointer;margin-right:10px;font-size:1.1rem;" title="View">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button onclick="admin.updateOrderStatus(${order.id})" style="background:none;border:none;color:var(--success);cursor:pointer;font-size:1.1rem;" title="Update Status">
                            <i class="fas fa-check-circle"></i>
                        </button>
                    </td>
                </tr>
            `;
        }).join('');
        
        document.getElementById('ordersTableBody').innerHTML = html;
    },
    
    loadUsers() {
        if (this.users.length === 0) {
            document.getElementById('usersTableBody').innerHTML = '<tr><td colspan="5" style="text-align:center;padding:40px;color:var(--text-light);">No users registered</td></tr>';
            return;
        }
        
        const html = this.users.map(u => `
            <tr>
                <td>${u.id}</td>
                <td>${u.name}</td>
                <td>${u.email}</td>
                <td><span style="padding:5px 15px;border-radius:20px;background:${u.isAdmin ? 'rgba(255,82,59,0.1)' : 'rgba(40,167,69,0.1)'};color:${u.isAdmin ? 'var(--primary)' : 'var(--success)'};font-size:0.9rem;">${u.isAdmin ? 'Admin' : 'User'}</span></td>
                <td>${u.joinedDate || 'N/A'}</td>
            </tr>
        `).join('');
        
        document.getElementById('usersTableBody').innerHTML = html;
    },
    
    openProductModal(productId = null) {
        if (productId) {
            const product = this.products.find(p => p.id === productId);
            if (!product) return;
            
            document.getElementById('productModalTitle').textContent = 'Edit Product';
            document.getElementById('productId').value = product.id;
            document.getElementById('pTitle').value = product.title;
            document.getElementById('pPrice').value = product.price;
            document.getElementById('pOldPrice').value = product.oldPrice || '';
            document.getElementById('pImage').value = product.image;
            document.getElementById('pDesc').value = product.description;
        } else {
            document.getElementById('productModalTitle').textContent = 'Add Product';
            document.getElementById('productForm').reset();
            document.getElementById('productId').value = '';
        }
        
        this.openModal('productModal');
    },
    
    saveProduct(e) {
        e.preventDefault();
        
        const productId = document.getElementById('productId').value;
        const product = {
            id: productId ? parseInt(productId) : Date.now(),
            title: document.getElementById('pTitle').value,
            price: parseFloat(document.getElementById('pPrice').value),
            oldPrice: parseFloat(document.getElementById('pOldPrice').value) || null,
            image: document.getElementById('pImage').value,
            description: document.getElementById('pDesc').value
        };
        
        if (productId) {
            // Update existing product
            const index = this.products.findIndex(p => p.id === parseInt(productId));
            if (index !== -1) {
                this.products[index] = product;
                this.notify('Product updated successfully! ✓', 'success');
            }
        } else {
            // Add new product
            this.products.push(product);
            this.notify('Product added successfully! ✓', 'success');
        }
        
        this.save();
        this.loadProducts();
        this.closeModal('productModal');
    },
    
    editProduct(id) {
        this.openProductModal(id);
    },
    
    deleteProduct(id) {
        if (confirm('Are you sure you want to delete this product?')) {
            this.products = this.products.filter(p => p.id !== id);
            this.save();
            this.loadProducts();
            this.notify('Product deleted successfully', 'success');
        }
    },
    
    viewOrder(orderId) {
        const order = this.orders.find(o => o.id === orderId);
        if (!order) return;
        
        const user = this.users.find(u => u.id === order.userId);
        const itemsHTML = order.items.map(item => {
            const product = this.products.find(p => p.id === item.id);
            return `
                <div style="display:flex;gap:15px;padding:15px;border-bottom:1px solid #eee;">
                    <img src="${product?.image}" style="width:60px;height:60px;object-fit:cover;border-radius:var(--radius);">
                    <div style="flex:1;">
                        <div><strong>${product?.title || 'Unknown Product'}</strong></div>
                        <div style="color:var(--text-light);margin-top:5px;">Quantity: ${item.quantity}</div>
                        <div style="color:var(--primary);font-weight:bold;margin-top:5px;">$${(product?.price * item.quantity).toFixed(2)}</div>
                    </div>
                </div>
            `;
        }).join('');
        
        document.getElementById('orderModalBody').innerHTML = `
            <div style="margin-bottom:20px;">
                <h4 style="margin-bottom:15px;">Order Information</h4>
                <div style="background:var(--bg);padding:15px;border-radius:var(--radius);">
                    <p style="margin-bottom:10px;"><strong>Order ID:</strong> #${order.id}</p>
                    <p style="margin-bottom:10px;"><strong>Customer:</strong> ${user?.name || 'Unknown'}</p>
                    <p style="margin-bottom:10px;"><strong>Email:</strong> ${user?.email || 'N/A'}</p>
                    <p style="margin-bottom:10px;"><strong>Date:</strong> ${order.date}</p>
                    <p><strong>Status:</strong> <span class="order-status ${order.status}">${order.status}</span></p>
                </div>
            </div>
            <div style="margin-bottom:20px;">
                <h4 style="margin-bottom:15px;">Order Items</h4>
                <div style="border:1px solid #eee;border-radius:var(--radius);overflow:hidden;">
                    ${itemsHTML}
                </div>
            </div>
            <div style="text-align:right;font-size:1.5rem;font-weight:bold;color:var(--primary);padding:20px 0;border-top:2px solid #eee;">
                Total: $${order.total.toFixed(2)}
            </div>
        `;
        
        this.openModal('orderModal');
    },
    
    updateOrderStatus(orderId) {
        const order = this.orders.find(o => o.id === orderId);
        if (!order) return;
        
        const statuses = ['pending', 'processing', 'delivered'];
        const currentIndex = statuses.indexOf(order.status);
        const nextStatus = statuses[(currentIndex + 1) % statuses.length];
        
        order.status = nextStatus;
        this.save();
        this.loadOrders();
        this.notify(`Order status updated to "${nextStatus}"`, 'success');
    },
    
    logout() {
        const saved = JSON.parse(localStorage.getItem('redstore') || '{}');
        saved.user = null;
        localStorage.setItem('redstore', JSON.stringify(saved));
        window.location.href = 'index.html';
    },
    
    toggleSidebar() {
        document.getElementById('adminSidebar').classList.toggle('active');
    },
    
    openModal(id) {
        document.getElementById(id).classList.add('show');
    },
    
    closeModal(id) {
        document.getElementById(id).classList.remove('show');
    },
    
    notify(msg, type = 'success') {
        const n = document.getElementById('notification');
        n.textContent = msg;
        n.className = `notification ${type} show`;
        setTimeout(() => n.classList.remove('show'), 3000);
    }
};

// Initialize admin panel when DOM is loaded
window.addEventListener('DOMContentLoaded', () => admin.init());

// Close modals when clicking outside
window.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal')) {
        e.target.classList.remove('show');
    }
});