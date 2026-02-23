// RedStore Main Application
const app = {
    user: null,
    cart: [],
    products: [
        {id:1,title:"Premium Running Shoes",price:55,oldPrice:80,image:"https://images.pexels.com/photos/2529148/pexels-photo-2529148.jpeg?auto=compress&cs=tinysrgb&w=400",description:"High-performance running shoes with advanced cushioning"},
        {id:2,title:"Casual T-Shirt",price:24.99,oldPrice:35,image:"https://images.pexels.com/photos/1456705/pexels-photo-1456705.jpeg?auto=compress&cs=tinysrgb&w=400",description:"Comfortable 100% cotton t-shirt"},
        {id:3,title:"Designer Jeans",price:79.99,oldPrice:120,image:"https://images.pexels.com/photos/1598507/pexels-photo-1598507.jpeg?auto=compress&cs=tinysrgb&w=400",description:"Stylish premium denim jeans"},
        {id:4,title:"Smart Watch",price:199,oldPrice:299,image:"https://images.pexels.com/photos/393047/pexels-photo-393047.jpeg?auto=compress&cs=tinysrgb&w=400",description:"Advanced fitness and health tracker"},
        {id:5,title:"Wireless Headphones",price:89,oldPrice:129,image:"https://images.pexels.com/photos/3587478/pexels-photo-3587478.jpeg?auto=compress&cs=tinysrgb&w=400",description:"Premium sound quality with noise cancellation"},
        {id:6,title:"Laptop Backpack",price:45,oldPrice:70,image:"https://images.pexels.com/photos/2905238/pexels-photo-2905238.jpeg?auto=compress&cs=tinysrgb&w=400",description:"Durable travel backpack with multiple compartments"}
    ],
    orders: [],
    
    init() {
        this.loadData();
        this.updateUI();
        this.renderProducts();
        this.checkAuth();
        this.startImageSlider();
    },
    
    loadData() {
        const saved = JSON.parse(localStorage.getItem('redstore') || '{}');
        this.user = saved.user || null;
        this.cart = saved.cart || [];
        this.orders = saved.orders || [];
        this.products = saved.products || this.products;
    },
    
    save() {
        const data = {
            user: this.user,
            cart: this.cart,
            orders: this.orders,
            products: this.products
        };
        localStorage.setItem('redstore', JSON.stringify(data));
    },
    
    checkAuth() {
        // Redirect to login if trying to access protected pages
        const protectedPages = ['profile', 'orders'];
        const currentPage = document.querySelector('.page.active')?.id.replace('Page', '');
        if (protectedPages.includes(currentPage) && !this.user) {
            this.navigate('login');
            this.notify('Please login to access this page', 'error');
        }
    },
    
    navigate(page) {
        // Check auth for protected pages
        if (['profile', 'orders'].includes(page) && !this.user) {
            this.navigate('login');
            this.notify('Please login first', 'error');
            return;
        }
        
        // Update active page
        document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
        const pageElement = document.getElementById(page + 'Page');
        if (pageElement) {
            pageElement.classList.add('active');
        }
        
        // Update active nav link
        document.querySelectorAll('.nav-menu a').forEach(a => a.classList.remove('active'));
        const navLink = document.querySelector(`.nav-menu a[onclick*="'${page}'"]`);
        if (navLink) {
            navLink.classList.add('active');
        }
        
        // Close mobile menu
        document.getElementById('navMenu').classList.remove('active');
        
        // Load page-specific content
        if (page === 'profile') this.loadProfile();
        if (page === 'orders') this.loadOrders();
        
        // Scroll to top
        window.scrollTo(0, 0);
    },
    
    updateUI() {
        const badge = document.getElementById('cartBadge');
        const cartCount = this.cart.reduce((sum, item) => sum + item.quantity, 0);
        badge.textContent = cartCount;
        
        if (this.user) {
            document.getElementById('loginBtn').style.display = 'none';
            document.getElementById('userMenu').style.display = 'block';
            document.getElementById('userInitial').textContent = this.user.name[0].toUpperCase();
        } else {
            document.getElementById('loginBtn').style.display = 'block';
            document.getElementById('userMenu').style.display = 'none';
        }
    },
    
    renderProducts() {
        // Featured products
        const featured = this.products.slice(0, 3);
        const featuredHTML = featured.map(p => this.productCardHTML(p)).join('');
        document.getElementById('featuredProducts').innerHTML = featuredHTML;
        
        // All products
        const allHTML = this.products.map(p => this.productCardHTML(p)).join('');
        document.getElementById('allProducts').innerHTML = allHTML;
    },
    
    productCardHTML(p) {
        return `
            <div class="product-card" onclick="app.viewProduct(${p.id})">
                <img src="${p.image}" alt="${p.title}" class="product-image">
                <div class="product-info">
                    <div class="product-title">${p.title}</div>
                    <div class="product-price">
                        $${p.price.toFixed(2)} 
                        ${p.oldPrice ? `<span class="old-price">$${p.oldPrice.toFixed(2)}</span>` : ''}
                    </div>
                    <div class="product-actions">
                        <button class="btn btn-primary btn-sm" onclick="event.stopPropagation();app.addToCart(${p.id})">
                            <i class="fas fa-cart-plus"></i> Add to Cart
                        </button>
                    </div>
                </div>
            </div>
        `;
    },
    
    viewProduct(id) {
        const p = this.products.find(pr => pr.id === id);
        if (!p) return;
        
        document.getElementById('productModalTitle').textContent = p.title;
        document.getElementById('productModalBody').innerHTML = `
            <img src="${p.image}" style="width:100%;border-radius:var(--radius);margin-bottom:20px;">
            <h3>${p.title}</h3>
            <p style="font-size:1.5rem;color:var(--primary);font-weight:bold;margin:15px 0;">
                $${p.price.toFixed(2)} 
                ${p.oldPrice ? `<span style="color:var(--text-light);text-decoration:line-through;font-size:1.2rem;">$${p.oldPrice.toFixed(2)}</span>` : ''}
            </p>
            <p style="margin-bottom:20px;color:var(--text-light);">${p.description}</p>
            <button class="btn btn-primary" style="width:100%;" onclick="app.addToCart(${p.id});app.closeModal('productModal')">
                <i class="fas fa-cart-plus"></i> Add to Cart
            </button>
        `;
        this.openModal('productModal');
    },
    
    addToCart(id) {
        const item = this.cart.find(i => i.id === id);
        if (item) {
            item.quantity++;
        } else {
            this.cart.push({id, quantity: 1});
        }
        this.save();
        this.updateUI();
        this.notify('Added to cart!', 'success');
    },
    
    openCart() {
        if (this.cart.length === 0) {
            document.getElementById('cartItems').innerHTML = '<p style="text-align:center;padding:40px;color:var(--text-light);">Your cart is empty</p>';
            document.getElementById('cartTotal').innerHTML = '';
        } else {
            const html = this.cart.map(item => {
                const p = this.products.find(pr => pr.id === item.id);
                return `
                    <div class="cart-item">
                        <img src="${p.image}" alt="${p.title}">
                        <div class="cart-item-info">
                            <div><strong>${p.title}</strong></div>
                            <div style="color:var(--primary);font-weight:bold;margin-top:5px;">$${p.price.toFixed(2)}</div>
                            <div style="margin-top:10px;display:flex;align-items:center;gap:10px;">
                                <button onclick="app.updateCart(${p.id}, -1)" style="background:none;border:1px solid #ddd;padding:5px 10px;cursor:pointer;border-radius:5px;">-</button>
                                <span style="min-width:30px;text-align:center;">${item.quantity}</span>
                                <button onclick="app.updateCart(${p.id}, 1)" style="background:none;border:1px solid #ddd;padding:5px 10px;cursor:pointer;border-radius:5px;">+</button>
                                <button onclick="app.removeFromCart(${p.id})" style="margin-left:15px;color:var(--danger);background:none;border:none;cursor:pointer;"><i class="fas fa-trash"></i></button>
                            </div>
                        </div>
                    </div>
                `;
            }).join('');
            
            document.getElementById('cartItems').innerHTML = html;
            
            const total = this.cart.reduce((sum, item) => {
                const p = this.products.find(pr => pr.id === item.id);
                return sum + (p.price * item.quantity);
            }, 0);
            
            document.getElementById('cartTotal').innerHTML = `Total: $${total.toFixed(2)}`;
        }
        this.openModal('cartModal');
    },
    
    updateCart(id, change) {
        const item = this.cart.find(i => i.id === id);
        if (item) {
            item.quantity += change;
            if (item.quantity <= 0) {
                this.removeFromCart(id);
            } else {
                this.save();
                this.updateUI();
                this.openCart();
            }
        }
    },
    
    removeFromCart(id) {
        this.cart = this.cart.filter(i => i.id !== id);
        this.save();
        this.updateUI();
        this.openCart();
    },
    
    checkout() {
        if (!this.user) {
            this.closeModal('cartModal');
            this.navigate('login');
            this.notify('Please login to checkout', 'error');
            return;
        }
        
        const total = this.cart.reduce((sum, item) => {
            const p = this.products.find(pr => pr.id === item.id);
            return sum + (p.price * item.quantity);
        }, 0);
        
        document.getElementById('checkoutTotal').innerHTML = `Total: $${total.toFixed(2)}`;
        this.closeModal('cartModal');
        this.openModal('checkoutModal');
    },
    
    placeOrder(e) {
        e.preventDefault();
        
        const order = {
            id: Date.now(),
            userId: this.user.id,
            items: [...this.cart],
            total: this.cart.reduce((sum, item) => {
                const p = this.products.find(pr => pr.id === item.id);
                return sum + (p.price * item.quantity);
            }, 0),
            status: 'pending',
            date: new Date().toLocaleDateString()
        };
        
        this.orders.push(order);
        this.cart = [];
        this.save();
        this.updateUI();
        this.closeModal('checkoutModal');
        this.notify('Order placed successfully! 🎉', 'success');
        this.navigate('orders');
    },
    
    handleLogin(e) {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;
        
        // Check for admin login
        if (email === 'admin@redstore.com' && password === 'admin') {
            this.user = {id: 0, name: 'Admin', email, isAdmin: true};
            this.save();
            this.updateUI();
            window.location.href = 'admin.html';
            return;
        }
        
        // Check for regular user
        const saved = JSON.parse(localStorage.getItem('redstore') || '{}');
        const users = saved.users || [];
        const user = users.find(u => u.email === email && u.password === password);
        
        if (user) {
            this.user = {...user, password: undefined};
            this.save();
            this.updateUI();
            this.navigate('home');
            this.notify('Welcome back! 👋', 'success');
        } else {
            this.notify('Invalid credentials', 'error');
        }
    },
    
    handleRegister(e) {
        e.preventDefault();
        const name = document.getElementById('regName').value;
        const email = document.getElementById('regEmail').value;
        const password = document.getElementById('regPassword').value;
        
        const saved = JSON.parse(localStorage.getItem('redstore') || '{}');
        const users = saved.users || [];
        
        if (users.find(u => u.email === email)) {
            this.notify('Email already exists', 'error');
            return;
        }
        
        const user = {
            id: Date.now(), 
            name, 
            email, 
            password, 
            isAdmin: false,
            joinedDate: new Date().toLocaleDateString()
        };
        
        users.push(user);
        saved.users = users;
        localStorage.setItem('redstore', JSON.stringify(saved));
        
        this.user = {id: user.id, name, email, isAdmin: false};
        this.save();
        this.updateUI();
        this.navigate('home');
        this.notify('Registration successful! Welcome! 🎉', 'success');
    },
    
    logout() {
        this.user = null;
        this.save();
        this.updateUI();
        this.navigate('home');
        this.notify('Logged out successfully', 'success');
        document.getElementById('userDropdown').classList.remove('show');
    },
    
    loadProfile() {
        if (!this.user) return;
        
        const html = `
            <div style="text-align:center;margin-bottom:30px;">
                <div class="user-avatar" style="width:100px;height:100px;font-size:2.5rem;margin:0 auto 20px;">
                    ${this.user.name[0].toUpperCase()}
                </div>
                <h3 style="margin-bottom:5px;">${this.user.name}</h3>
                <p style="color:var(--text-light);">${this.user.email}</p>
            </div>
            <div style="border-top:1px solid #eee;padding-top:20px;">
                <p style="margin-bottom:10px;"><strong>Total Orders:</strong> ${this.orders.filter(o => o.userId === this.user.id).length}</p>
                <p><strong>Account Status:</strong> <span style="color:var(--success);">Active</span></p>
            </div>
        `;
        
        document.getElementById('profileContent').innerHTML = html;
    },
    
    loadOrders() {
        if (!this.user) return;
        
        const userOrders = this.orders.filter(o => o.userId === this.user.id);
        
        if (userOrders.length === 0) {
            document.getElementById('ordersContent').innerHTML = '<p style="text-align:center;padding:40px;color:var(--text-light);">You have no orders yet</p>';
            return;
        }
        
        const html = userOrders.reverse().map(order => {
            const itemsHTML = order.items.map(item => {
                const p = this.products.find(pr => pr.id === item.id);
                return `<li>${p.title} x ${item.quantity}</li>`;
            }).join('');
            
            return `
                <div class="order-card">
                    <div class="order-header">
                        <div>
                            <strong>Order #${order.id}</strong>
                            <p style="color:var(--text-light);font-size:0.9rem;margin-top:5px;">${order.date}</p>
                        </div>
                        <span class="order-status ${order.status}">${order.status}</span>
                    </div>
                    <ul style="margin:15px 0;padding-left:20px;">${itemsHTML}</ul>
                    <div style="text-align:right;font-size:1.2rem;font-weight:bold;color:var(--primary);">
                        Total: $${order.total.toFixed(2)}
                    </div>
                </div>
            `;
        }).join('');
        
        document.getElementById('ordersContent').innerHTML = html;
    },
    
    handleContact(e) {
        e.preventDefault();
        this.notify('Message sent! We\'ll get back to you soon. 📧', 'success');
        e.target.reset();
    },
    
    openModal(id) {
        document.getElementById(id).classList.add('show');
    },
    
    closeModal(id) {
        document.getElementById(id).classList.remove('show');
    },
    
    toggleMenu() {
        document.getElementById('navMenu').classList.toggle('active');
    },
    
    toggleDropdown() {
        document.getElementById('userDropdown').classList.toggle('show');
    },
    
    notify(msg, type = 'success') {
        const n = document.getElementById('notification');
        n.textContent = msg;
        n.className = `notification ${type} show`;
        setTimeout(() => n.classList.remove('show'), 3000);
    },

    // Image Slider
    startImageSlider() {
        this.currentSlide = 0;
        setInterval(() => {
            this.nextSlide();
        }, 4000);
    },

    goToSlide(index) {
        const images = document.querySelectorAll('.slider-img');
        const dots = document.querySelectorAll('.dot');
        
        images.forEach(img => img.classList.remove('active'));
        dots.forEach(dot => dot.classList.remove('active'));
        
        images[index].classList.add('active');
        dots[index].classList.add('active');
        this.currentSlide = index;
    },

    nextSlide() {
        const images = document.querySelectorAll('.slider-img');
        if (images.length === 0) return;
        
        this.currentSlide = (this.currentSlide + 1) % images.length;
        this.goToSlide(this.currentSlide);
    },

    handleNewsletter(e) {
        e.preventDefault();
        this.notify('Thank you for subscribing! 📧', 'success');
        e.target.reset();
    }
};

window.addEventListener('DOMContentLoaded', () => app.init());

document.addEventListener('click', (e) => {
    if (!e.target.closest('#userMenu')) {
        document.getElementById('userDropdown').classList.remove('show');
    }
});