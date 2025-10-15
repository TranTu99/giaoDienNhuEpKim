// cart.js

let cart = []; // Mảng để lưu trữ các sản phẩm trong giỏ hàng

// Hàm để định dạng số tiền thành chuỗi tiền tệ (ví dụ: 150000 -> 150.000 VNĐ)
function formatCurrency(amount) {
    if (typeof amount !== 'number') {
        amount = parseFloat(amount);
    }
    if (isNaN(amount)) {
        return '0 VNĐ';
    }
    return amount.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' });
}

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

// Hàm cập nhật số lượng item trên icon giỏ hàng ở header
function updateCartItemCount() {
    const cartItemCountElement = document.getElementById('cart-item-count');
    if (cartItemCountElement) {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartItemCountElement.textContent = totalItems;
    }
}

// Hàm hiển thị các sản phẩm trong giỏ hàng
function displayCart() {
    const cartTableBody = document.getElementById('cart-table-body');
    const emptyCartMessage = document.getElementById('empty-cart-message');
    const cartTotalElement = document.getElementById('cart-total');
    const cartSubtotalDisplay = document.getElementById('cart-subtotal-display');
    const cartShippingFeeDisplay = document.getElementById('cart-shipping-fee-display');
    const cartFinalTotalDisplay = document.getElementById('cart-final-total-display');
    const checkoutButton = document.getElementById('checkout-button');
    const clearCartButton = document.getElementById('clear-cart-btn');

    let subtotal = 0;
    let shippingFee = 0; // Tạm thời là 0, có thể thêm logic sau
    let finalTotal = 0;

    cartTableBody.innerHTML = ''; // Xóa các hàng cũ

    if (cart.length === 0) {
        emptyCartMessage.style.display = 'table-row'; // Hiển thị thông báo giỏ hàng trống là một hàng trong bảng
        checkoutButton.disabled = true; // Vô hiệu hóa nút thanh toán
        clearCartButton.disabled = true; // Vô hiệu hóa nút xóa tất cả
    } else {
        emptyCartMessage.style.display = 'none'; // Ẩn thông báo giỏ hàng trống
        let rowCount = 1; // Cho cột #
        cart.forEach(item => {
            const itemTotal = item.product.price * item.quantity;
            subtotal += itemTotal;

            const row = document.createElement('tr');
            row.innerHTML = `
                <th scope="row">${rowCount++}</th>
                <td>
                    <div class="cart-item-info">
                        <img src="${item.product.image}" alt="${item.product.name}" class="cart-item-img">
                        <span class="cart-item-name">${item.product.name}</span>
                    </div>
                </td>
                <td>${formatCurrency(item.product.price)}</td>
                <td>
                    <div class="d-flex align-items-center quantity-control">
                        <button class="btn btn-sm btn-outline-secondary decrease-quantity-btn" data-product-id="${item.product.id}">-</button>
                        <input type="text" class="form-control form-control-sm" value="${item.quantity}" readonly>
                        <button class="btn btn-sm btn-outline-secondary increase-quantity-btn" data-product-id="${item.product.id}">+</button>
                    </div>
                </td>
                <td>${formatCurrency(itemTotal)}</td>
                <td>
                    <button class="btn btn-danger btn-sm remove-from-cart-btn" data-product-id="${item.product.id}">Xóa</button>
                </td>
            `;
            cartTableBody.appendChild(row);
        });

        checkoutButton.disabled = false; // Kích hoạt nút thanh toán
        clearCartButton.disabled = false; // Kích hoạt nút xóa tất cả
    }

    finalTotal = subtotal + shippingFee; // Tính tổng cuối cùng

    // Cập nhật tổng tiền ở footer của bảng và phần tóm tắt
    cartTotalElement.textContent = formatCurrency(subtotal); // Tổng tiền giỏ hàng (chưa bao gồm phí ship)
    cartSubtotalDisplay.textContent = formatCurrency(subtotal);
    cartShippingFeeDisplay.textContent = formatCurrency(shippingFee);
    cartFinalTotalDisplay.textContent = formatCurrency(finalTotal);

    // Gán sự kiện cho các nút điều chỉnh số lượng và xóa (sau khi chúng đã được render)
    attachCartEventListeners();
}

// Hàm gắn sự kiện cho các nút trong giỏ hàng (vì chúng được tạo động)
function attachCartEventListeners() {
    document.querySelectorAll('.increase-quantity-btn').forEach(button => {
        button.onclick = (event) => {
            const productId = event.target.dataset.productId;
            adjustQuantity(productId, 1);
        };
    });

    document.querySelectorAll('.decrease-quantity-btn').forEach(button => {
        button.onclick = (event) => {
            const productId = event.target.dataset.productId;
            adjustQuantity(productId, -1);
        };
    });

    document.querySelectorAll('.remove-from-cart-btn').forEach(button => {
        button.onclick = (event) => {
            const productId = event.target.dataset.productId;
            removeFromCart(productId);
        };
    });

    // Gán sự kiện cho nút "Xóa tất cả"
    const clearCartButton = document.getElementById('clear-cart-btn');
    if (clearCartButton) {
        clearCartButton.addEventListener('click', clearAllCartItems);
    }
}

// Hàm điều chỉnh số lượng sản phẩm trong giỏ hàng
function adjustQuantity(productId, change) {
    const item = cart.find(i => i.product.id == productId);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(productId); // Xóa sản phẩm nếu số lượng về 0 hoặc âm
        } else {
            saveCartToLocalStorage();
            displayCart(); // Cập nhật lại giao diện
            updateCartItemCount(); // Cập nhật số lượng trên icon giỏ hàng
        }
    }
}

// Hàm xóa sản phẩm khỏi giỏ hàng
function removeFromCart(productId) {
    cart = cart.filter(item => item.product.id != productId);
    saveCartToLocalStorage();
    displayCart(); // Cập nhật lại giao diện
    updateCartItemCount(); // Cập nhật số lượng trên icon giỏ hàng
    alert('Sản phẩm đã được xóa khỏi giỏ hàng.');
}

// Hàm xóa tất cả sản phẩm khỏi giỏ hàng
function clearAllCartItems() {
    if (confirm('Bạn có chắc chắn muốn xóa tất cả sản phẩm khỏi giỏ hàng không?')) {
        cart = []; // Đặt lại giỏ hàng rỗng
        saveCartToLocalStorage();
        displayCart(); // Cập nhật lại giao diện
        updateCartItemCount(); // Cập nhật số lượng trên icon giỏ hàng
        alert('Tất cả sản phẩm đã được xóa khỏi giỏ hàng.');
    }
}


// --- XỬ LÝ NÚT THANH TOÁN ---
function handleCheckout() {
    if (cart.length === 0) {
        alert('Giỏ hàng của bạn đang trống. Vui lòng thêm sản phẩm trước khi thanh toán.');
        return;
    }
    // Chuyển hướng đến trang thanh toán
    window.location.href = 'checkout.html';
}


// Chạy hàm khi toàn bộ tài liệu HTML đã được tải xong
document.addEventListener('DOMContentLoaded', () => {
    loadCartFromLocalStorage(); // Tải giỏ hàng từ Local Storage
    displayCart(); // Hiển thị giỏ hàng

    // Gán sự kiện cho nút "Thanh toán"
    const checkoutButton = document.getElementById('checkout-button');
    if (checkoutButton) {
        checkoutButton.addEventListener('click', handleCheckout);
    }
});