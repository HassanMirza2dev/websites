(() => {
    const priceFilter = document.querySelector("#priceFilter");
    const priceFilterValue = document.querySelector("#priceFilterValue");
    const inStockFilter = document.querySelector("#inStockFilter");
    const onSaleFilter = document.querySelector("#onSaleFilter");
    const newestFilter = document.querySelector("#newestFilter");
    const emptyMessage = document.querySelector("#shopFilterEmpty");
    const products = [...document.querySelectorAll("#shop .product-card")];

    if (!priceFilter || !priceFilterValue || !inStockFilter
        || !onSaleFilter || !newestFilter || !emptyMessage) {
        throw new Error("Could not initialize the shop filters.");
    }

    function applyFilters() {
        const maximumPrice = Number(priceFilter.value);
        priceFilterValue.textContent =
            `Up to Rs. ${maximumPrice.toLocaleString("en-PK")}`;

        let visibleProducts = 0;

        products.forEach(product => {
            const productColumn = product.closest(".shop-product-column");
            if (!productColumn) {
                throw new Error("A shop product is missing its grid column.");
            }

            const matchesPrice = Number(product.dataset.price) <= maximumPrice;
            const matchesStock = !inStockFilter.checked
                || product.dataset.inStock === "true";
            const matchesSale = !onSaleFilter.checked
                || product.dataset.onSale === "true";
            const matchesNewest = !newestFilter.checked
                || product.dataset.newest === "true";
            const isVisible = matchesPrice && matchesStock
                && matchesSale && matchesNewest;

            productColumn.hidden = !isVisible;
            if (isVisible) {
                visibleProducts++;
            }
        });

        emptyMessage.hidden = visibleProducts > 0;
    }

    priceFilter.addEventListener("input", applyFilters);
    inStockFilter.addEventListener("change", applyFilters);
    onSaleFilter.addEventListener("change", applyFilters);
    newestFilter.addEventListener("change", applyFilters);
    applyFilters();
})();
