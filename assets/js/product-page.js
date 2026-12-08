const productAddForm = document.querySelector("#productAddForm");

productAddForm.addEventListener("submit", event => {
    event.preventDefault();

    const productId = productAddForm.dataset.productId;
    const size = productAddForm.elements.namedItem("size").value;
    const quantity = Number(productAddForm.elements.namedItem("quantity").value);
    const id = `${productId}-${size.toLowerCase()}`;
    const cart = JSON.parse(localStorage.getItem("threads-cart") || "[]");
    const existingItem = cart.find(item => item.id === id);

    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        cart.push({
            id,
            productId,
            name: `${document.querySelector("h1").textContent.trim()} (${size})`,
            price: Number(productAddForm.dataset.price),
            image: document.querySelector(".col-md-6 img").src,
            quantity,
            size
        });
    }

    localStorage.setItem("threads-cart", JSON.stringify(cart));
    window.location.href = "sections/cart_view.html";
});
