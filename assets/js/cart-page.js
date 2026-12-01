async function loadCartPageSections() {
    const [headerResponse, footerResponse] = await Promise.all([
        fetch("header.html"),
        fetch("footer.html")
    ]);

    if (!headerResponse.ok || !footerResponse.ok) {
        throw new Error("Could not load cart page header or footer.");
    }

    document.querySelector("#header").innerHTML = await headerResponse.text();
    document.querySelector("#footer").innerHTML = await footerResponse.text();

    document.querySelectorAll("#header a[href^='#'], #footer a[href^='#']").forEach(link => {
        link.href = `../index.html${link.getAttribute("href")}`;
    });

    const brandLink = document.querySelector("#header .navbar-brand");
    if (brandLink) {
        brandLink.href = "../index.html";
    }
}

function initializeCartPage() {
    const productsContainer = document.querySelector("#cartPageProducts");
    const emptyMessage = document.querySelector("#emptyCart");
    const checkoutButton = document.querySelector("#pageCheckout");
    const formatPrice = price => "Rs. " + price.toLocaleString("en-PK", {
        minimumFractionDigits: 2
    });
    const items = JSON.parse(localStorage.getItem("threads-cart") || "[]");

    function render() {
        productsContainer.replaceChildren();
        let total = 0;

        items.forEach(item => {
            total += item.price * item.quantity;

            const row = document.createElement("article");
            row.className = "cart-page-item";

            const image = document.createElement("img");
            image.src = item.image;
            image.alt = item.name;

            const details = document.createElement("div");
            details.className = "cart-page-item-details";

            const name = document.createElement("h6");
            name.textContent = item.name;

            const price = document.createElement("p");
            price.textContent = formatPrice(item.price);

            const quantity = document.createElement("div");
            quantity.className = "cart-page-quantity";

            const decrease = document.createElement("button");
            decrease.type = "button";
            decrease.textContent = "−";
            decrease.setAttribute("aria-label", `Decrease ${item.name} quantity`);

            const quantityValue = document.createElement("span");
            quantityValue.textContent = item.quantity;

            const increase = document.createElement("button");
            increase.type = "button";
            increase.textContent = "+";
            increase.setAttribute("aria-label", `Increase ${item.name} quantity`);

            const remove = document.createElement("button");
            remove.type = "button";
            remove.className = "cart-page-remove";
            remove.textContent = "Remove";

            decrease.addEventListener("click", () => {
                item.quantity--;
                if (item.quantity === 0) {
                    items.splice(items.indexOf(item), 1);
                }
                render();
            });

            increase.addEventListener("click", () => {
                item.quantity++;
                render();
            });

            remove.addEventListener("click", () => {
                items.splice(items.indexOf(item), 1);
                render();
            });

            quantity.append(decrease, quantityValue, increase);
            details.append(name, price, quantity, remove);

            const lineTotal = document.createElement("strong");
            lineTotal.textContent = formatPrice(item.price * item.quantity);

            row.append(image, details, lineTotal);
            productsContainer.append(row);
        });

        localStorage.setItem("threads-cart", JSON.stringify(items));
        document.querySelector("#pageSubtotal").textContent = formatPrice(total);
        document.querySelector("#pageTotal").textContent = formatPrice(total);
        emptyMessage.hidden = items.length > 0;
        checkoutButton.disabled = items.length === 0;
    }

    document.querySelector("#pageOrderNote").value =
        localStorage.getItem("threads-order-note") || "";
    document.querySelector("#pageOrderNote").addEventListener("input", event => {
        localStorage.setItem("threads-order-note", event.target.value);
    });

    checkoutButton.addEventListener("click", () => {
        if (items.length > 0) {
            window.location.href = "../checkout.html";
        }
    });

    render();
}

loadCartPageSections()
    .then(initializeCartPage)
    .catch(error => {
        console.error("Failed to initialize cart page:", error);
    });
