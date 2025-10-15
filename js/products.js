// products.js

let allProducts = []; // Biến toàn cục để lưu trữ tất cả sản phẩm gốc
let cart = []; // Mảng để lưu trữ các sản phẩm trong giỏ hàng

// === Hàm lưu giỏ hàng vào Local Storage ===
function saveCartToLocalStorage() {
    try {
        localStorage.setItem('cart', JSON.stringify(cart));
        console.log('Giỏ hàng đã được lưu vào Local Storage.');
    } catch (e) {
        console.error('Lỗi khi lưu giỏ hàng vào Local Storage:', e);
    }
}

// === Hàm tải giỏ hàng từ Local Storage ===
function loadCartFromLocalStorage() {
    try {
        const storedCart = localStorage.getItem('cart');
        if (storedCart) {
            cart = JSON.parse(storedCart);
            console.log('Giỏ hàng đã được tải từ Local Storage:', cart);
        } else {
            console.log('Không có giỏ hàng trong Local Storage.');
        }
    } catch (e) {
        console.error('Lỗi khi tải giỏ hàng từ Local Storage:', e);
        cart = []; // Reset giỏ hàng nếu có lỗi khi phân tích cú pháp
    }
}

// Hàm để định dạng số tiền thành chuỗi tiền tệ (ví dụ: 150000 -> 150.000 VNĐ)
function formatCurrency(amount) {
    return amount.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' });
}

// Hàm cập nhật số lượng item trên icon giỏ hàng ở header
function updateCartItemCount() {
    const cartItemCountElement = document.getElementById('cart-item-count');
    if (cartItemCountElement) {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartItemCountElement.textContent = totalItems;
    }
}

// === Hàm xử lý Thêm vào giỏ hàng ===
function addToCart(productId) {
    // 1. Tìm sản phẩm trong danh sách allProducts dựa trên productId
    const productToAdd = allProducts.find(product => product.id == productId); 

    if (productToAdd) {
        // 2. Kiểm tra xem sản phẩm đã có trong giỏ hàng chưa
        const existingItem = cart.find(item => item.product.id == productId);

        if (existingItem) {
            // Nếu đã có: Tăng số lượng lên 1
            existingItem.quantity += 1;
        } else {
            // Nếu chưa có: Thêm sản phẩm mới vào giỏ với số lượng là 1
            cart.push({ product: productToAdd, quantity: 1 });
        }
        
        console.log('Giỏ hàng hiện tại:', cart); // In ra console để kiểm tra
        saveCartToLocalStorage(); // LƯU GIỎ HÀNG SAU KHI THAY ĐỔI
        updateCartItemCount(); // CẬP NHẬT SỐ LƯỢNG TRÊN ICON GIỎ HÀNG SAU KHI THÊM

        alert(`${productToAdd.name} đã được thêm vào giỏ hàng! Số lượng: ${existingItem ? existingItem.quantity : 1}`);
    } else {
        console.error('Không tìm thấy sản phẩm với ID:', productId);
    }
}

// Hàm hiển thị sản phẩm lên giao diện
function displayProducts(productsToDisplay) {
    const productListDiv = document.getElementById('product-list');
    const loadingMessage = document.getElementById('loading-message');

    // Xóa thông báo "Đang tải sản phẩm..." sau khi có dữ liệu
    if (loadingMessage) {
        loadingMessage.style.display = 'none';
    }

    // Xóa các sản phẩm cũ trước khi hiển thị sản phẩm mới (quan trọng cho chức năng lọc)
    productListDiv.innerHTML = ''; 

    // Kiểm tra nếu không có sản phẩm nào để hiển thị
    if (productsToDisplay.length === 0) {
        productListDiv.innerHTML = '<p class="text-center text-muted">Không tìm thấy sản phẩm nào.</p>';
        return; // Dừng hàm nếu không có sản phẩm
    }

    // Lặp qua từng sản phẩm và tạo thẻ HTML cho mỗi sản phẩm
    productsToDisplay.forEach(product => {
        const productCard = document.createElement('div');
        productCard.className = 'col-lg-3 col-md-4 col-sm-6 mb-4'; // Dùng Bootstrap grid

        // Đây là phần HTML quan trọng: Chứa nút "Thêm vào giỏ hàng"
        productCard.innerHTML = `
            <div class="card h-100 product-card">
                <img src="${product.image}" class="card-img-top" alt="${product.name}">
                <div class="card-body product-card-body">
                    <h5 class="card-title product-card-title">${product.name}</h5>
                    <p class="card-text product-card-price">${formatCurrency(product.price)}</p>
                    <p class="card-text product-card-description">${product.description}</p>
                    <a href="#" class="btn btn-primary mt-auto product-card-button me-2" data-product-id="${product.id}">Xem chi tiết</a>
                    <button class="btn btn-success mt-auto add-to-cart-btn" data-product-id="${product.id}">Thêm vào giỏ hàng</button>
                </div>
            </div>
        `;
        productListDiv.appendChild(productCard);
    });
}

// Hàm chính để tải sản phẩm từ file JSON
async function loadProducts() {
    try {
        const response = await fetch('data/products.json'); 
        
        if (!response.ok) {
            throw new Error(`Không thể tải sản phẩm: ${response.statusText}`);
        }

        const products = await response.json();
        
        // Gán dữ liệu sản phẩm vừa tải vào biến toàn cục allProducts
        allProducts = products; 
        
        // Hiển thị tất cả sản phẩm lần đầu tiên
        displayProducts(allProducts); 

        console.log('Sản phẩm đã được tải:', allProducts); 

    } catch (error) {
        console.error('Lỗi khi tải hoặc hiển thị sản phẩm:', error);
        const productListDiv = document.getElementById('product-list');
        productListDiv.innerHTML = `<p class="text-center text-danger">Có lỗi xảy ra khi tải sản phẩm: ${error.message}</p>`;
    }
}

// Hàm xử lý logic lọc sản phẩm
function filterProducts() {
    // 1. Lấy giá trị từ các bộ lọc
    const maxPrice = parseInt(document.getElementById('priceRange').value);
    const selectedSize = document.getElementById('sizeFilter').value;
    const selectedColor = document.getElementById('colorFilter').value;

    // 2. Lọc danh sách sản phẩm từ allProducts
    const filtered = allProducts.filter(product => {
        let matches = true;

        // Lọc theo giá
        if (product.price > maxPrice) {
            matches = false;
        }

        // Lọc theo size (nếu sizeFilter không phải "Tất cả" và sản phẩm có thuộc tính sizes)
        // Kiểm tra product.sizes có tồn tại và là một mảng trước khi dùng includes
        if (selectedSize && product.sizes && !product.sizes.includes(selectedSize)) {
            matches = false;
        }

        // Lọc theo màu sắc (nếu colorFilter không phải "Tất cả" và sản phẩm có thuộc tính colors)
        // Kiểm tra product.colors có tồn tại và là một mảng trước khi dùng includes
        if (selectedColor && product.colors && !product.colors.includes(selectedColor)) {
            matches = false;
        }

        return matches;
    });

    // 3. Hiển thị lại các sản phẩm đã lọc
    displayProducts(filtered);
}

// Chạy hàm loadProducts khi toàn bộ tài liệu HTML đã được tải xong
document.addEventListener('DOMContentLoaded', () => {
    loadCartFromLocalStorage(); // TẢI GIỎ HÀNG TỪ LOCAL STORAGE KHI TRANG TẢI
    loadProducts(); // Tải sản phẩm lần đầu

    // Cập nhật số lượng giỏ hàng trên header ngay khi trang tải (cho cả trang product và cart)
    updateCartItemCount(); // THÊM DÒNG NÀY ĐỂ CẬP NHẬT SỐ LƯỢNG KHI TẢI TRANG

    // Gán sự kiện cho các bộ lọc
    const priceRange = document.getElementById('priceRange');
    const currentPriceSpan = document.getElementById('currentPrice');
    const sizeFilter = document.getElementById('sizeFilter');
    const colorFilter = document.getElementById('colorFilter');
    const applyFilterBtn = document.getElementById('applyFilterBtn');

    if (priceRange && currentPriceSpan) {
        // Chỉ cập nhật giá trị hiển thị khi thanh trượt thay đổi
        priceRange.addEventListener('input', () => {
            currentPriceSpan.textContent = formatCurrency(parseInt(priceRange.value));
        });
        // Đảm bảo hiển thị giá ban đầu khi tải trang
        currentPriceSpan.textContent = formatCurrency(parseInt(priceRange.value));
    }

    // Gán sự kiện click cho nút "Áp dụng lọc"
    if (applyFilterBtn) {
        applyFilterBtn.addEventListener('click', filterProducts);
    }

    // === Gán sự kiện cho các nút "Thêm vào giỏ hàng" ===
    // Để gán sự kiện cho các nút được tạo động, chúng ta cần sử dụng Event Delegation
    // Bởi vì các nút này được tạo ra sau khi trang tải, không phải có sẵn trong HTML ban đầu.
    document.getElementById('product-list').addEventListener('click', (event) => {
        // Kiểm tra xem phần tử được click có phải là nút "Thêm vào giỏ hàng" không
        if (event.target.classList.contains('add-to-cart-btn')) {
            const productId = event.target.dataset.productId; // Lấy product-id từ data-attribute
            addToCart(productId); // Gọi hàm thêm vào giỏ hàng
        }
    });
});