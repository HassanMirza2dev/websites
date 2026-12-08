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
    if (document.body.classList.contains("shop-page")) {
        initializeCart();
        return;
    }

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

    initializeProductSearch();
    initializeCart();
}

function initializeProductSearch() {
    const openButton = document.querySelector("#openSearch");
    const overlay = document.querySelector("#searchOverlay");
    const searchInput = document.querySelector("#productSearch");
    const productCards = [...document.querySelectorAll("#shop .product-card")];
    const results = document.querySelector("#searchResults");
    const resultsTitle = document.querySelector("#searchResultsTitle");
    const closeButton = document.querySelector("#closeSearch");
    const clearButton = document.querySelector("#clearSearch");
    const viewAllLink = document.querySelector("#viewAllProducts");
    const searchForm = document.querySelector("#productSearchForm");

    if (!openButton || !overlay || !searchInput || !results) {
        return;
    }

    function renderResults() {
        const query = searchInput.value.trim().toLocaleLowerCase();
        const matchingProducts = productCards.filter(card => {
            const name = card.querySelector("h5").textContent.toLocaleLowerCase();
            return name.includes(query);
        });

        resultsTitle.textContent = query ? "Search Results" : "Popular Products";
        results.replaceChildren();

        if (matchingProducts.length === 0) {
            const emptyMessage = document.createElement("p");
            emptyMessage.className = "search-empty";
            emptyMessage.textContent = "No products found. Try another search.";
            results.append(emptyMessage);
            return;
        }

        matchingProducts.forEach(card => {
            const link = document.createElement("a");
            link.className = "search-result";
            link.href = card.querySelector("a").getAttribute("href");

            const image = document.createElement("img");
            image.src = card.querySelector("img").src;
            image.alt = card.querySelector("img").alt;

            const details = document.createElement("span");
            details.className = "search-result-details";

            const name = document.createElement("strong");
            name.textContent = card.querySelector("h5").textContent.trim();

            const price = document.createElement("span");
            price.className = "search-result-price";
            price.textContent = card.querySelector("p").textContent.trim();

            details.append(name, price);
            link.append(image, details);
            results.append(link);
        });
    }

    function openSearch() {
        overlay.hidden = false;
        document.body.style.overflow = "hidden";
        renderResults();
        searchInput.focus();
    }

    function closeSearch() {
        overlay.hidden = true;
        document.body.style.overflow = "";
        openButton.focus();
    }

    openButton.addEventListener("click", openSearch);
    closeButton.addEventListener("click", closeSearch);
    searchInput.addEventListener("input", renderResults);
    searchForm.addEventListener("submit", event => event.preventDefault());
    clearButton.addEventListener("click", () => {
        searchInput.value = "";
        renderResults();
        searchInput.focus();
    });

    overlay.addEventListener("click", event => {
        if (event.target === overlay) {
            closeSearch();
        }
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && !overlay.hidden) {
            closeSearch();
        }
    });

    viewAllLink.addEventListener("click", closeSearch);
}

function initializeCart() {
    const cartDrawer = document.querySelector("#cartDrawer");
    const cartOverlay = document.querySelector("#cartOverlay");
    const cartProducts = document.querySelector("#cartProducts");
    const cartItems = new Map();
    const savedItems = JSON.parse(localStorage.getItem("threads-cart") || "[]");
    savedItems.forEach(item => cartItems.set(item.id, item));
    const formatPrice = price => "Rs. " + price.toLocaleString("en-PK", {
        minimumFractionDigits: 2
    });

    function openCart() {
        cartDrawer.classList.add("active");
        cartOverlay.classList.add("active");
        cartDrawer.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";
    }

    function closeCart() {
        cartDrawer.classList.remove("active");
        cartOverlay.classList.remove("active");
        cartDrawer.setAttribute("aria-hidden", "true");
        document.body.style.overflow = "";
    }

    function renderCart() {
        cartProducts.replaceChildren();
        localStorage.setItem("threads-cart", JSON.stringify([...cartItems.values()]));

        if (cartItems.size === 0) {
            const emptyMessage = document.createElement("p");
            emptyMessage.className = "cart-empty";
            emptyMessage.innerHTML =
                '<i class="bi bi-bag"></i><strong>Your cart is empty</strong><span>Add a few products to get started.</span>';
            cartProducts.append(emptyMessage);
        }

        let itemCount = 0;
        let total = 0;

        cartItems.forEach((item, id) => {
            itemCount += item.quantity;
            total += item.price * item.quantity;

            const product = document.createElement("div");
            product.className = "cart-product";

            const imageContainer = document.createElement("div");
            imageContainer.className = "cart-product-image";
            const image = document.createElement("img");
            image.src = item.image;
            image.alt = item.name;
            imageContainer.append(image);

            const details = document.createElement("div");
            details.className = "cart-product-details";

            const name = document.createElement("h6");
            name.textContent = item.name;

            const price = document.createElement("p");
            price.className = "product-price";
            price.textContent = `${formatPrice(item.price)} × ${item.quantity}`;

            const quantityControl = document.createElement("div");
            quantityControl.className = "quantity-control";

            const decreaseButton = document.createElement("button");
            decreaseButton.type = "button";
            decreaseButton.className = "quantity-btn";
            decreaseButton.dataset.action = "decrease";
            decreaseButton.dataset.productId = id;
            decreaseButton.setAttribute("aria-label", `Decrease ${item.name} quantity`);
            decreaseButton.textContent = "−";

            const quantity = document.createElement("span");
            quantity.textContent = item.quantity;

            const increaseButton = document.createElement("button");
            increaseButton.type = "button";
            increaseButton.className = "quantity-btn";
            increaseButton.dataset.action = "increase";
            increaseButton.dataset.productId = id;
            increaseButton.setAttribute("aria-label", `Increase ${item.name} quantity`);
            increaseButton.textContent = "+";

            quantityControl.append(decreaseButton, quantity, increaseButton);
            details.append(name, price, quantityControl);

            const removeButton = document.createElement("button");
            removeButton.type = "button";
            removeButton.className = "remove-product";
            removeButton.dataset.action = "remove";
            removeButton.dataset.productId = id;
            removeButton.textContent = "Remove";

            product.append(imageContainer, details, removeButton);
            cartProducts.append(product);
        });

        document.querySelector("#drawer-cart-count").textContent = itemCount;
        document.querySelector("#cart-count").textContent = itemCount;
        document.querySelector("#cartTotal").textContent = formatPrice(total);
    }

    document.querySelector(".cart-btn").addEventListener("click", openCart);
    document.querySelector("#closeCart").addEventListener("click", closeCart);
    cartOverlay.addEventListener("click", closeCart);

    document.querySelectorAll(".add-to-cart").forEach(button => {
        button.addEventListener("click", () => {
            const productCard = button.closest(".product-card");
            const id = productCard.dataset.productId;
            const existingItem = cartItems.get(id);

            cartItems.set(id, {
                id,
                name: productCard.querySelector("h5").textContent.trim(),
                price: Number(productCard.dataset.price),
                image: productCard.querySelector("img").src,
                quantity: existingItem ? existingItem.quantity + 1 : 1
            });

            renderCart();
            openCart();
        });
    });

    cartProducts.addEventListener("click", event => {
        const button = event.target.closest("button[data-action]");
        if (!button) {
            return;
        }

        const item = cartItems.get(button.dataset.productId);
        if (!item) {
            return;
        }

        if (button.dataset.action === "increase") {
            item.quantity++;
        } else if (button.dataset.action === "decrease") {
            item.quantity--;
            if (item.quantity === 0) {
                cartItems.delete(item.id);
            }
        } else if (button.dataset.action === "remove") {
            cartItems.delete(item.id);
        }

        renderCart();
    });

    document.querySelector("#orderNoteBtn").addEventListener("click", () => {
        const note = document.querySelector("#orderNote");
        const button = document.querySelector("#orderNoteBtn");
        note.hidden = !note.hidden;
        button.setAttribute("aria-expanded", String(!note.hidden));
        if (!note.hidden) {
            note.focus();
        }
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && cartDrawer.classList.contains("active")) {
            closeCart();
        }
    });

    document.querySelector("#checkoutButton").addEventListener("click", () => {
        if (cartItems.size === 0) {
            return;
        }

        localStorage.setItem("threads-order-note",
            document.querySelector("#orderNote").value);
        window.location.href = "checkout.html";
    });

    renderCart();
}

loadSections().catch(error => {
    console.error("Failed to initialize page:", error);
});
