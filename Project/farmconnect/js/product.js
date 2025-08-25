// Product management functions
class ProductService {
    constructor() {
        this.products = [
            { 
                id: 1, 
                name: { hi: 'टमाटर', en: 'Tomatoes' }, 
                category: 'vegetables', 
                price: 40, 
                unit: 'kg', 
                farmer: { hi: 'राम किसान फार्म', en: 'Ram Kisan Farm' }, 
                stock: 50, 
                harvest: '2024-01-15', 
                description: { hi: 'ताज़े, रसीले जैविक टमाटर जो भारतीय खाना पकाने और सलाद के लिए बिल्कुल सही हैं।', en: 'Fresh, juicy organic tomatoes perfect for Indian cooking and salads.' }
            },
            { 
                id: 2, 
                name: { hi: 'प्याज', en: 'Onions' }, 
                category: 'vegetables', 
                price: 30, 
                unit: 'kg', 
                farmer: { hi: 'सुनील कृषि', en: 'Sunil Agriculture' }, 
                stock: 80, 
                harvest: '2024-01-18', 
                description: { hi: 'प्रीमियम गुणवत्ता वाले लाल प्याज, भारतीय व्यंजनों के लिए आवश्यक।', en: 'Premium quality red onions, essential for Indian cuisine.' }
            },
            { 
                id: 3, 
                name: { hi: 'आलू', en: 'Potatoes' }, 
                category: 'vegetables', 
                price: 25, 
                unit: 'kg', 
                farmer: { hi: 'राम किसान फार्म', en: 'Ram Kisan Farm' }, 
                stock: 100, 
                harvest: '2024-01-12', 
                description: { hi: 'ताज़े जैविक आलू, सभी भारतीय व्यंजनों के लिए बिल्कुल सही।', en: 'Fresh organic potatoes, perfect for all Indian dishes.' }
            },
            { 
                id: 4, 
                name: { hi: 'आम', en: 'Mangoes' }, 
                category: 'fruits', 
                price: 120, 
                unit: 'kg', 
                farmer: { hi: 'मंगल फ्रूट्स', en: 'Mangal Fruits' }, 
                stock: 25, 
                harvest: '2024-01-20', 
                description: { hi: 'मीठे अल्फांसो आम, महाराष्ट्र से फलों के राजा।', en: 'Sweet Alphonso mangoes, the king of fruits from Maharashtra.' }
            },
            { 
                id: 5, 
                name: { hi: 'केला', en: 'Bananas' }, 
                category: 'fruits', 
                price: 50, 
                unit: 'dozen', 
                farmer: { hi: 'दक्षिण फार्म', en: 'South Farm' }, 
                stock: 60, 
                harvest: '2024-01-10', 
                description: { hi: 'ताज़े जैविक केले जो पोटेशियम और विटामिन से भरपूर हैं।', en: 'Fresh organic bananas rich in potassium and vitamins.' }
            },
            { 
                id: 6, 
                name: { hi: 'हल्दी', en: 'Turmeric' }, 
                category: 'spices', 
                price: 200, 
                unit: 'kg', 
                farmer: { hi: 'स्पाइस गार्डन', en: 'Spice Garden' }, 
                stock: 20, 
                harvest: '2024-01-22', 
                description: { hi: 'प्रीमियम जैविक हल्दी पाउडर, भारतीय खाना पकाने के लिए आवश्यक।', en: 'Premium organic turmeric powder, essential for Indian cooking.' }
            }
        ];
        
        this.currentFilter = 'all';
    }

    // Get all products
    getAllProducts() {
        return this.products;
    }

    // Get product by ID
    getProductById(id) {
        return this.products.find(p => p.id === id);
    }

    // Get products by category
    getProductsByCategory(category) {
        if (category === 'all') {
            return this.products;
        }
        return this.products.filter(p => p.category === category);
    }

    // Search products
    searchProducts(searchTerm) {
        const term = searchTerm.toLowerCase();
        return this.products.filter(product => 
            product.name.hi.toLowerCase().includes(term) ||
            product.name.en.toLowerCase().includes(term) ||
            product.description.hi.toLowerCase().includes(term) ||
            product.description.en.toLowerCase().includes(term) ||
            product.farmer.hi.toLowerCase().includes(term) ||
            product.farmer.en.toLowerCase().includes(term) ||
            product.category.toLowerCase().includes(term)
        );
    }

    // Add new product
    addProduct(productData) {
        const newProduct = {
            id: this.products.length + 1,
            name: { hi: productData.name, en: productData.name },
            category: productData.category,
            price: parseFloat(productData.price),
            unit: productData.unit,
            farmer: { hi: 'राम किसान फार्म', en: 'Ram Kisan Farm' },
            stock: parseInt(productData.stock),
            harvest: productData.harvest,
            description: { hi: productData.description, en: productData.description }
        };
        
        this.products.push(newProduct);
        return newProduct;
    }

    // Update product
    updateProduct(id, updates) {
        const productIndex = this.products.findIndex(p => p.id === id);
        if (productIndex !== -1) {
            this.products[productIndex] = { ...this.products[productIndex], ...updates };
            return this.products[productIndex];
        }
        return null;
    }

    // Delete product
    deleteProduct(id) {
        const productIndex = this.products.findIndex(p => p.id === id);
        if (productIndex !== -1) {
            const deletedProduct = this.products.splice(productIndex, 1)[0];
            return deletedProduct;
        }
        return null;
    }

    // Get farmer products
    getFarmerProducts(farmerName = 'राम किसान फार्म') {
        return this.products.filter(p => p.farmer.hi === farmerName || p.farmer.en === farmerName);
    }

    // Render products grid
    renderProducts(language = 'hi') {
        const grid = document.getElementById('products-grid');
        if (!grid) return;
        
        const filteredProducts = this.getProductsByCategory(this.currentFilter);
        
        const farmerLabel = language === 'hi' ? 'किसान:' : 'Farmer:';
        const harvestLabel = language === 'hi' ? 'फसल की तारीख:' : 'Harvest Date:';
        const stockLabel = language === 'hi' ? 'स्टॉक:' : 'Stock:';
        const addToCartText = language === 'hi' ? 'कार्ट में जोड़ें' : 'Add to Cart';
        const perText = language === 'hi' ? 'प्रति' : 'per';
        
        grid.innerHTML = filteredProducts.map(product => `
            <div class="product-card bg-white rounded-lg shadow-md overflow-hidden">
                <div class="p-6">
                    <div class="flex justify-between items-start mb-3">
                        <h3 class="text-lg font-semibold text-gray-900">${product.name[language]}</h3>
                        <span class="text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded">${product.category}</span>
                    </div>
                    <p class="text-gray-600 text-sm mb-4">${product.description[language]}</p>
                    <div class="space-y-2 mb-4">
                        <div class="flex justify-between text-sm">
                            <span class="text-gray-500">${farmerLabel}</span>
                            <span class="font-medium">${product.farmer[language]}</span>
                        </div>
                        <div class="flex justify-between text-sm">
                            <span class="text-gray-500">${harvestLabel}</span>
                            <span class="font-medium">${product.harvest}</span>
                        </div>
                        <div class="flex justify-between text-sm">
                            <span class="text-gray-500">${stockLabel}</span>
                            <span class="font-medium ${product.stock < 10 ? 'text-red-600' : ''}">${product.stock} ${product.unit}s</span>
                        </div>
                    </div>
                    <div class="flex justify-between items-center">
                        <span class="text-2xl font-bold text-green-600">₹${product.price}</span>
                        <span class="text-sm text-gray-500">${perText} ${product.unit}</span>
                    </div>
                    <button onclick="addToCart(${product.id})" 
                            class="w-full mt-4 gradient-bg text-white py-2 rounded-md hover:opacity-90 font-medium ${product.stock === 0 ? 'btn-disabled' : ''}"
                            ${product.stock === 0 ? 'disabled' : ''}>
                        ${product.stock === 0 ? (language === 'hi' ? 'स्टॉक समाप्त' : 'Out of Stock') : addToCartText}
                    </button>
                </div>
            </div>
        `).join('');
    }

    // Render farmer products
    renderFarmerProducts() {
        const container = document.getElementById('farmer-products-list');
        if (!container) return;
        
        const farmerProducts = this.getFarmerProducts();
        
        if (farmerProducts.length === 0) {
            container.innerHTML = '<p class="text-gray-500 text-center py-8">No products listed yet. Add your first product!</p>';
            return;
        }
        
        container.innerHTML = farmerProducts.map(product => `
            <div class="border border-gray-200 rounded-lg p-4">
                <div class="flex justify-between items-start">
                    <div class="flex-1">
                        <h3 class="text-lg font-semibold text-gray-900">${product.name.en}</h3>
                        <p class="text-gray-600 text-sm mt-1">${product.description.en}</p>
                        <div class="flex gap-4 mt-2 text-sm text-gray-500">
                            <span>Price: ₹${product.price}/${product.unit}</span>
                            <span class="${product.stock < 10 ? 'text-red-600 font-medium' : ''}">Stock: ${product.stock}</span>
                            <span>Category: ${product.category}</span>
                        </div>
                        <div class="mt-2 text-sm text-gray-500">
                            <span>Harvest Date: ${product.harvest}</span>
                        </div>
                    </div>
                    <div class="flex gap-2">
                        <button onclick="editProduct(${product.id})" class="px-3 py-1 text-blue-600 border border-blue-600 rounded hover:bg-blue-50">Edit</button>
                        <button onclick="deleteProduct(${product.id})" class="px-3 py-1 text-red-600 border border-red-600 rounded hover:bg-red-50">Delete</button>
                    </div>
                </div>
            </div>
        `).join('');
    }

    // Filter products
    filterProducts(category) {
        this.currentFilter = category;
        
        // Update filter buttons
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('bg-green-500', 'text-white');
            btn.classList.add('bg-gray-200', 'text-gray-700');
        });
        
        // Find and highlight active filter button
        const activeBtn = document.querySelector(`[onclick="filterProducts('${category}')"]`);
        if (activeBtn) {
            activeBtn.classList.remove('bg-gray-200', 'text-gray-700');
            activeBtn.classList.add('bg-green-500', 'text-white');
        }
        
        this.renderProducts(currentLanguage);
    }

    // Search products and render results
    performSearch() {
        const searchInput = document.getElementById('search-input');
        if (!searchInput) return;
        
        const searchTerm = searchInput.value.trim();
        const grid = document.getElementById('products-grid');
        
        if (!searchTerm) {
            this.renderProducts(currentLanguage);
            return;
        }
        
        const searchResults = this.searchProducts(searchTerm);
        
        if (searchResults.length === 0) {
            grid.innerHTML = `
                <div class="col-span-full text-center py-12">
                    <div class="text-gray-400 text-6xl mb-4">🔍</div>
                    <h3 class="text-lg font-medium text-gray-900 mb-2">No products found</h3>
                    <p class="text-gray-500">Try searching with different keywords</p>
                </div>
            `;
            return;
        }
        
        const farmerLabel = currentLanguage === 'hi' ? 'किसान:' : 'Farmer:';
        const harvestLabel = currentLanguage === 'hi' ? 'फसल की तारीख:' : 'Harvest Date:';
        const stockLabel = currentLanguage === 'hi' ? 'स्टॉक:' : 'Stock:';
        const addToCartText = currentLanguage === 'hi' ? 'कार्ट में जोड़ें' : 'Add to Cart';
        const perText = currentLanguage === 'hi' ? 'प्रति' : 'per';
        
        grid.innerHTML = searchResults.map(product => `
            <div class="product-card bg-white rounded-lg shadow-md overflow-hidden">
                <div class="p-6">
                    <div class="flex justify-between items-start mb-3">
                        <h3 class="text-lg font-semibold text-gray-900">${product.name[currentLanguage]}</h3>
                        <span class="text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded">${product.category}</span>
                    </div>
                    <p class="text-gray-600 text-sm mb-4">${product.description[currentLanguage]}</p>
                    <div class="space-y-2 mb-4">
                        <div class="flex justify-between text-sm">
                            <span class="text-gray-500">${farmerLabel}</span>
                            <span class="font-medium">${product.farmer[currentLanguage]}</span>
                        </div>
                        <div class="flex justify-between text-sm">
                            <span class="text-gray-500">${harvestLabel}</span>
                            <span class="font-medium">${product.harvest}</span>
                        </div>
                        <div class="flex justify-between text-sm">
                            <span class="text-gray-500">${stockLabel}</span>
                            <span class="font-medium ${product.stock < 10 ? 'text-red-600' : ''}">${product.stock} ${product.unit}s</span>
                        </div>
                    </div>
                    <div class="flex justify-between items-center">
                        <span class="text-2xl font-bold text-green-600">₹${product.price}</span>
                        <span class="text-sm text-gray-500">${perText} ${product.unit}</span>
                    </div>
                    <button onclick="addToCart(${product.id})" 
                            class="w-full mt-4 gradient-bg text-white py-2 rounded-md hover:opacity-90 font-medium ${product.stock === 0 ? 'btn-disabled' : ''}"
                            ${product.stock === 0 ? 'disabled' : ''}>
                        ${product.stock === 0 ? (currentLanguage === 'hi' ? 'स्टॉक समाप्त' : 'Out of Stock') : addToCartText}
                    </button>
                </div>
            </div>
        `).join('');
    }

    // Validate product form
    validateProductForm() {
        const name = document.getElementById('product-name').value.trim();
        const category = document.getElementById('product-category').value;
        const price = document.getElementById('product-price').value;
        const unit = document.getElementById('product-unit').value;
        const stock = document.getElementById('product-stock').value;
        const harvest = document.getElementById('product-harvest').value;
        const description = document.getElementById('product-description').value.trim();
        
        const errors = [];
        
        if (!name) errors.push('Product name is required');
        if (!category) errors.push('Category is required');
        if (!price || parseFloat(price) <= 0) errors.push('Valid price is required');
        if (!unit) errors.push('Unit type is required');
        if (!stock || parseInt(stock) < 0) errors.push('Valid stock quantity is required');
        if (!harvest) errors.push('Harvest date is required');
        if (!description) errors.push('Product description is required');
        
        // Validate harvest date is not in future
        const harvestDate = new Date(harvest);
        const today = new Date();
        if (harvestDate > today) {
            errors.push('Harvest date cannot be in the future');
        }
        
        return errors;
    }
}

// Initialize product service
const productService = new ProductService();

// Global functions for HTML onclick handlers
function filterProducts(category) {
    productService.filterProducts(category);
}

function searchProducts() {
    productService.performSearch();
}

function addProduct(event) {
    event.preventDefault();
    
    // Check if farmer is verified
    if (!authService.isFarmerVerified()) {
        showFarmerVerification();
        return;
    }
    
    // Validate form
    const errors = productService.validateProductForm();
    if (errors.length > 0) {
        showNotification(errors[0]);
        return;
    }
    
    const productData = {
        name: document.getElementById('product-name').value.trim(),
        category: document.getElementById('product-category').value,
        price: document.getElementById('product-price').value,
        unit: document.getElementById('product-unit').value,
        stock: document.getElementById('product-stock').value,
        harvest: document.getElementById('product-harvest').value,
        description: document.getElementById('product-description').value.trim()
    };
    
    const newProduct = productService.addProduct(productData);
    
    // Update displays
    productService.renderProducts(currentLanguage);
    productService.renderFarmerProducts();
    
    // Reset form
    event.target.reset();
    
    showNotification('Product added successfully!');
}

function editProduct(id) {
    // This would open an edit modal in a full implementation
    showNotification('Edit functionality would be implemented in the full application');
}

function deleteProduct(id) {
    if (confirm('Are you sure you want to delete this product?')) {
        const deletedProduct = productService.deleteProduct(id);
        if (deletedProduct) {
            productService.renderProducts(currentLanguage);
            productService.renderFarmerProducts();
            showNotification('Product deleted successfully!');
        }
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ProductService, productService };
}