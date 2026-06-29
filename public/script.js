// Shared JavaScript functions

// Get or create cart ID
function getCartId() {
    let cartId = localStorage.getItem('cartId');
    if (!cartId) {
        cartId = 'cart_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
        localStorage.setItem('cartId', cartId);
    }
    return cartId;
}

// Update cart count in navbar
async function updateCartCount() {
    try {
        const cartId = getCartId();
        const response = await fetch(`/api/cart?cartId=${cartId}`);
        const cart = await response.json();
        
        const countElements = document.querySelectorAll('#cart-count');
        const totalItems = cart.items.reduce((sum, item) => sum + item.quantity, 0);
        countElements.forEach(el => {
            if (el) el.textContent = totalItems;
        });
    } catch (error) {
        console.error('Error updating cart count:', error);
    }
}

// Add product to cart
async function addToCart(productId, quantity = 1) {
    try {
        const cartId = getCartId();
        const response = await fetch('/api/cart', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                productId,
                quantity,
                cartId
            })
        });

        if (response.ok) {
            updateCartCount();
            alert('Product added to cart!');
        } else {
            alert('Failed to add product to cart');
        }
    } catch (error) {
        console.error('Error adding to cart:', error);
        alert('Error adding product to cart');
    }
}

// Mobile menu toggle
document.addEventListener('DOMContentLoaded', () => {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');

    if (hamburger && navMenu) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
        });

        // Close menu when clicking on a link
        document.querySelectorAll('.nav-menu a').forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });
    }
});
