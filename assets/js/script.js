const sections = [
    { id: "header", file: "sections/header.html" },
    { id: "hero", file: "sections/hero.html" },
    { id: "cart", file: "sections/cart.html" },
    { id: "about-us", file: "sections/about.html" },
    { id: "blog", file: "sections/blog.html" },
    { id: "faqs", file: "sections/faqs.html" },
    { id: "review", file: "sections/reviews.html" },
    { id: "contact", file: "sections/contact.html" },
    { id: "privacy-policy", file: "sections/privacy.html" },
    { id: "footer", file: "sections/footer.html" }
];

async function loadSections() {
    await Promise.all(sections.map(async section => {
        const response = await fetch(section.file);
        if (!response.ok) {
            throw new Error(`Could not load ${section.file}`);
        }

        const container = document.getElementById(section.id);
        if (!container) {
            throw new Error(`Could not find section container #${section.id}`);
        }

        container.innerHTML = await response.text();
    }));

    initializeCart();
}

function initializeCart() {
    const cartDrawer = document.querySelector("#cartDrawer");
    const cartOverlay = document.querySelector("#cartOverlay");

    // Close cart
    function closeCart() {
        cartDrawer.classList.remove("active");
        cartOverlay.classList.remove("active");
    }

    document.querySelectorAll("#closeCart, .cart-close").forEach(button => {
        button.addEventListener("click", closeCart);
    });
    cartOverlay.addEventListener("click", closeCart);

    // Quantity
    let quantity = 1;
    const price = 2500;

    function updateCart() {
        document.querySelector("#productQuantity").textContent = quantity;

        document.querySelector("#cartTotal").textContent =
            "Rs. " + (price * quantity).toLocaleString("en-PK", {
                minimumFractionDigits: 2
            });

        document.querySelector("#drawer-cart-count").textContent = quantity;
    }

    document.querySelector("#increaseQty").addEventListener("click", () => {
        quantity++;
        updateCart();
    });

    document.querySelector("#decreaseQty").addEventListener("click", () => {
        if (quantity > 1) {
            quantity--;
            updateCart();
        }
    });

    // Remove product
    document.querySelector("#removeProduct").addEventListener("click", () => {
        quantity = 0;
        document.querySelector(".cart-product").remove();
        document.querySelector("#drawer-cart-count").textContent = 0;
        document.querySelector("#cartTotal").textContent = "Rs. 0.00";
    });

    // Order note
    document.querySelector("#orderNoteBtn").addEventListener("click", () => {
        const note = document.querySelector("#orderNote");
        note.hidden = !note.hidden;
    });
}

loadSections().catch(error => {
    console.error("Failed to initialize page:", error);
});
