(function () {
  let cartItemCount = 0;

  // DOM elements
  const cartIcon = document.querySelector("#cart-icon");
  const cartBadge = document.querySelector(".cart-item-count");
  const cart = document.querySelector(".cart");
  const cartClose = document.querySelector("#cart-close");
  const cartContent = document.querySelector(".cart-content");
  const addCartButtons = document.querySelectorAll(".add-cart");
  const totalEl = document.querySelector(".total-price");
  const btnDeleteAll = document.querySelector(".btn-delete-all");
  const btnBuy = document.querySelector(".btn-buy");

  // helpers
  function updateBadge() {
    if (!cartBadge) return;
    if (cartItemCount > 0) {
      cartBadge.style.visibility = "visible";
      cartBadge.textContent = cartItemCount;
    } else {
      cartBadge.style.visibility = "hidden";
      cartBadge.textContent = "";
    }
  }

  function updateCartCount(change) {
    cartItemCount += change;
    if (cartItemCount < 0) cartItemCount = 0;
    updateBadge();
  }

  function updateCartTotal() {
    const boxes = cartContent.querySelectorAll(".cart-box");
    let total = 0;
    boxes.forEach(box => {
      const priceText = box.querySelector(".cart-price")?.textContent || "";
      const qty = parseInt(box.querySelector(".number")?.textContent || "1", 10) || 1;
      const cleaned = priceText.replace(/[^0-9]/g, "");
      const priceValue = parseInt(cleaned, 10) || 0;
      total += priceValue * qty;
    });
    totalEl.textContent = "RS " + total.toLocaleString();
  }

  function createCartBox({ img, title, price }) {
    const box = document.createElement("div");
    box.className = "cart-box";
    box.innerHTML = `
      <img src="${img}" class="cart-img" alt="">
      <div class="cart-detail">
        <h3 class="cart-product-title">${escapeHtml(title)}</h3>
        <div class="cart-price">${escapeHtml(price)}</div>
        <div class="cart-quality">
          <button class="decrement" type="button">-</button>
          <span class="number">1</span>
          <button class="increment" type="button">+</button>
        </div>
      </div>
      <i class="fa-solid fa-trash cart-remove" title="Remove"></i>
    `;
    return box;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  // open/close cart
  cartIcon?.addEventListener("click", () => {
    cart.classList.add("active");
    cart.setAttribute("aria-hidden", "false");
  });
  cartClose?.addEventListener("click", () => {
    cart.classList.remove("active");
    cart.setAttribute("aria-hidden", "true");
  });

  // Add to cart
  addCartButtons.forEach(btn => {
    btn.addEventListener("click", e => {
      const productBox = e.target.closest(".product-box");
      if (!productBox) return;

      const img = productBox.querySelector("img")?.src || "";
      const title = productBox.querySelector(".product-title")?.textContent?.trim() || "Product";
      const price = productBox.querySelector(".price")?.textContent?.trim() || "RS 0";

      // Prevent duplicates by title
      const existing = [...cartContent.querySelectorAll(".cart-product-title")].some(t => t.textContent.trim() === title);
      if (existing) {
        // use SweetAlert if available, else native alert
        if (window.Swal && Swal.fire) {
          Swal.fire({ icon: "warning", title: "Already added", text: "This product is already in the cart." });
        } else {
          alert("This product is already in the cart.");
        }
        return;
      }

      const box = createCartBox({ img, title, price });
      cartContent.appendChild(box);
      updateCartCount(1);
      updateCartTotal();

      // Attach listeners for the new box
      const removeBtn = box.querySelector(".cart-remove");
      removeBtn?.addEventListener("click", () => {
        box.remove();
        updateCartCount(-1);
        updateCartTotal();
      });

      const inc = box.querySelector(".increment");
      const dec = box.querySelector(".decrement");
      const qtySpan = box.querySelector(".number");
      let qty = 1;

      inc?.addEventListener("click", () => {
        qty++;
        qtySpan.textContent = qty;
        updateCartTotal();
      });
      dec?.addEventListener("click", () => {
        if (qty > 1) {
          qty--;
          qtySpan.textContent = qty;
          updateCartTotal();
        }
      });
    });
  });

  // DELETE ALL functionality
  btnDeleteAll?.addEventListener("click", () => {
    // optional confirmation when Swal is available
    if (window.Swal && Swal.fire) {
      Swal.fire({
        title: 'Delete all items?',
        text: "This will remove every item from your cart.",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, delete all',
        cancelButtonText: 'Cancel'
      }).then(result => {
        if (result.isConfirmed) {
          cartContent.innerHTML = "";
          cartItemCount = 0;
          updateBadge();
          updateCartTotal();
          Swal.fire({ title: 'Deleted', text: 'All items removed from cart', icon: 'success' });
        }
      });
      return;
    }

    // fallback without confirmation
    cartContent.innerHTML = "";
    cartItemCount = 0;
    updateBadge();
    updateCartTotal();
  });

  // BUY NOW (simple success alert + clear cart)
  btnBuy?.addEventListener("click", () => {
    const currentTotal = totalEl?.textContent?.replace(/\s/g, "") || "RS0";
    const isEmpty = /RS0|RS0,?0*$/i.test(currentTotal);
    if (isEmpty) {
      if (window.Swal && Swal.fire) {
        Swal.fire({ icon: "warning", title: "Cart is empty", text: "Please add items first." });
      } else {
        alert("Cart is empty. Please add items first.");
      }
      return;
    }

    if (window.Swal && Swal.fire) {
      Swal.fire({
        icon: "success",
        title: "Purchase Successful",
        text: "Your items have been purchased successfully."
      }).then(() => {
        cartContent.innerHTML = "";
        cartItemCount = 0;
        updateBadge();
        updateCartTotal();
      });
    } else {
      alert("Purchase successful. Your items have been purchased.");
      cartContent.innerHTML = "";
      cartItemCount = 0;
      updateBadge();
      updateCartTotal();
    }
  });

  // initial badge update
  updateBadge();
})();
