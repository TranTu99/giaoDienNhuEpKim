// js/checkout.js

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

// === Hàm tải giỏ hàng từ Local Storage ===
function loadCartFromLocalStorage() {
    try {
        const storedCart = localStorage.getItem('cart');
        if (storedCart) {
            cart = JSON.parse(storedCart);
            console.log('Giỏ hàng đã được tải từ Local Storage cho trang thanh toán:', cart);
        } else {
            cart = [];
            console.log('Không có giỏ hàng trong Local Storage.');
        }
    } catch (e) {
        console.error('Lỗi khi tải giỏ hàng từ Local Storage cho trang thanh toán:', e);
        cart = []; 
    }
}

// === Hàm cập nhật số lượng item trên icon giỏ hàng ở header ===
// Hàm này cần được dùng chung nếu header có mặt trên mọi trang
function updateCartItemCount() {
    const cartItemCountElement = document.getElementById('cart-item-count');
    if (cartItemCountElement) {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartItemCountElement.textContent = totalItems;
    }
}


// === Hàm hiển thị tóm tắt giỏ hàng trên trang thanh toán ===
function displayCheckoutCartSummary() {
    const checkoutCartSummaryElement = document.getElementById('checkout-cart-summary');
    const checkoutTotalAmountElement = document.getElementById('checkout-total-amount');

    if (cart.length === 0) {
        checkoutCartSummaryElement.innerHTML = '<p class="text-muted text-center">Giỏ hàng của bạn đang trống.</p>';
        checkoutTotalAmountElement.textContent = formatCurrency(0);
        // Vô hiệu hóa nút xác nhận đặt hàng nếu giỏ hàng trống
        const checkoutForm = document.getElementById('checkout-form');
        if (checkoutForm) {
            const submitButton = checkoutForm.querySelector('button[type="submit"]');
            if (submitButton) {
                submitButton.disabled = true;
            }
        }
        return;
    }

    let summaryHtml = '';
    let totalAmount = 0;

    cart.forEach(item => {
        const itemTotal = item.product.price * item.quantity;
        totalAmount += itemTotal;
        summaryHtml += `
            <div class="order-summary-item">
                <span>${item.product.name} (x${item.quantity})</span>
                <span>${formatCurrency(itemTotal)}</span>
            </div>
        `;
    });

    // Thêm phí vận chuyển nếu có (hiện tại là 0)
    const shippingFee = 0; 
    totalAmount += shippingFee;

    summaryHtml += `
        <div class="order-summary-item text-muted">
            <span>Phí vận chuyển:</span>
            <span>${formatCurrency(shippingFee)}</span>
        </div>
    `;

    checkoutCartSummaryElement.innerHTML = summaryHtml;
    checkoutTotalAmountElement.textContent = formatCurrency(totalAmount);
}

// === Hàm xử lý việc gửi form thanh toán ===
function handleCheckoutFormSubmit(event) {
    event.preventDefault(); // Ngăn chặn form gửi đi theo cách mặc định

    // Lấy thông tin khách hàng từ form
    const fullName = document.getElementById('fullName').value;
    const email = document.getElementById('email').value;
    const phone = document.getElementById('phone').value;
    const address = document.getElementById('address').value;
    const notes = document.getElementById('notes').value;
    const saveInfo = document.getElementById('saveInfo').checked;

    // Tạo đối tượng chứa thông tin đơn hàng
    const orderDetails = {
        customerInfo: {
            fullName: fullName,
            email: email,
            phone: phone,
            address: address,
            notes: notes
        },
        items: cart, // Giỏ hàng hiện tại
        totalAmount: parseFloat(document.getElementById('checkout-total-amount').textContent.replace(/[., VNĐ]/g, '')), // Lấy tổng tiền đã được định dạng
        orderDate: new Date().toISOString() // Thời gian đặt hàng
    };

    console.log('Thông tin đơn hàng:', orderDetails);

    // Lưu thông tin khách hàng và đơn hàng vào localStorage (cho mục đích demo)
    // Trong thực tế, bạn sẽ gửi thông tin này đến backend server
    try {
        localStorage.setItem('lastOrderDetails', JSON.stringify(orderDetails));
        
        if (saveInfo) {
            // Lưu riêng thông tin khách hàng để điền sẵn lần sau
            const customerInfo = { fullName, email, phone, address };
            localStorage.setItem('savedCustomerInfo', JSON.stringify(customerInfo));
            console.log('Thông tin khách hàng đã được lưu.');
        } else {
            localStorage.removeItem('savedCustomerInfo'); // Xóa nếu người dùng không muốn lưu
        }

        // Xóa giỏ hàng sau khi đặt hàng thành công
        cart = [];
        localStorage.removeItem('cart'); // Xóa giỏ hàng từ Local Storage
        updateCartItemCount(); // Cập nhật số lượng trên header

        alert('Đơn hàng của bạn đã được xác nhận thành công! Chúng tôi sẽ liên hệ lại sớm nhất.');
        // Chuyển hướng về trang chủ hoặc trang xác nhận đơn hàng
        window.location.href = 'index.html'; 

    } catch (e) {
        console.error('Lỗi khi lưu thông tin đơn hàng vào Local Storage:', e);
        alert('Có lỗi xảy ra khi xử lý đơn hàng của bạn. Vui lòng thử lại.');
    }
}

// === Hàm điền sẵn thông tin khách hàng nếu có trong Local Storage ===
function prefillCustomerInfo() {
    try {
        const savedInfo = localStorage.getItem('savedCustomerInfo');
        if (savedInfo) {
            const customerInfo = JSON.parse(savedInfo);
            document.getElementById('fullName').value = customerInfo.fullName || '';
            document.getElementById('email').value = customerInfo.email || '';
            document.getElementById('phone').value = customerInfo.phone || '';
            document.getElementById('address').value = customerInfo.address || '';
            document.getElementById('saveInfo').checked = true; // Đánh dấu đã lưu
        }
    } catch (e) {
        console.error('Lỗi khi tải thông tin khách hàng đã lưu:', e);
    }
}


// Chạy các hàm khi toàn bộ tài liệu HTML đã được tải xong
document.addEventListener('DOMContentLoaded', () => {
    loadCartFromLocalStorage(); // Tải giỏ hàng
    updateCartItemCount(); // Cập nhật số lượng trên header
    displayCheckoutCartSummary(); // Hiển thị tóm tắt giỏ hàng

    // Lắng nghe sự kiện submit của form thanh toán
    const checkoutForm = document.getElementById('checkout-form');
    if (checkoutForm) {
        checkoutForm.addEventListener('submit', handleCheckoutFormSubmit);
    }

    // Điền sẵn thông tin khách hàng nếu có
    prefillCustomerInfo();
});