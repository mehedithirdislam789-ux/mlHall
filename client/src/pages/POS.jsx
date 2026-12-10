import React, { useEffect, useMemo, useState } from "react";

const INVENTORY_KEY = "mihall_inventory_v1";
const SALES_KEY = "mihall_sales_v1";
const money = (value) => `$${Number(value || 0).toFixed(2)}`;
const readArray = (key) => {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(value) ? value : [];
  } catch { return []; }
};
const number = (value) => Math.max(0, Number(value) || 0);
const receiptNumber = (sale) => sale.receiptNumber || `SALE-${String(sale.id || "").slice(-8)}`;

export default function POS({ onSaleComplete }) {
  const [products, setProducts] = useState(() => readArray(INVENTORY_KEY));
  const [sales, setSales] = useState(() => readArray(SALES_KEY));
  const [search, setSearch] = useState("");
  const [quantities, setQuantities] = useState({});
  const [cart, setCart] = useState([]);
  const [discount, setDiscount] = useState("0");
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [customerName, setCustomerName] = useState("");
  const [receipt, setReceipt] = useState(null);
  const [tab, setTab] = useState("checkout");
  const [historySearch, setHistorySearch] = useState("");
  const [historyDate, setHistoryDate] = useState("");
  const [message, setMessage] = useState("");

  const refresh = () => {
    setProducts(readArray(INVENTORY_KEY));
    setSales(readArray(SALES_KEY));
  };

  useEffect(() => {
    const handleStorage = (event) => {
      if (!event.key || [INVENTORY_KEY, SALES_KEY].includes(event.key)) refresh();
    };
    const handleFocus = () => refresh();
    window.addEventListener("storage", handleStorage);
    window.addEventListener("focus", handleFocus);
    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("focus", handleFocus);
    };
  }, []);

  const grouped = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = products.filter((p) =>
      [p.name, p.sku, p.category, p.brand].some((field) =>
        String(field || "").toLowerCase().includes(query)
      )
    );
    return filtered.reduce((result, p) => {
      const category = p.category || "Other";
      (result[category] ||= []).push(p);
      return result;
    }, {});
  }, [products, search]);

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discountAmount = Math.min(subtotal, number(discount));
  const total = Math.max(0, subtotal - discountAmount);

  const addToCart = (product) => {
    setMessage("");
    const quantity = Number(quantities[String(product.id)] ?? "1");
    const stock = number(product.quantity);
    const alreadyInCart = cart.find((item) => String(item.id) === String(product.id))?.quantity || 0;
    if (!Number.isInteger(quantity) || quantity < 1) {
      setMessage("Enter a whole-number quantity of at least 1.");
      return;
    }
    if (quantity + alreadyInCart > stock) {
      setMessage(`Only ${Math.max(0, stock - alreadyInCart)} more unit(s) of ${product.name} available.`);
      return;
    }
    setCart((current) => {
      const existing = current.find((item) => String(item.id) === String(product.id));
      if (existing) {
        return current.map((item) => String(item.id) === String(product.id)
          ? { ...item, quantity: item.quantity + quantity }
          : item);
      }
      return [...current, {
        id: product.id,
        name: product.name,
        sku: product.sku || "",
        category: product.category || "Other",
        price: number(product.sellingPrice),
        quantity,
      }];
    });
    setQuantities((current) => ({ ...current, [String(product.id)]: "1" }));
  };

  const updateCartQuantity = (id, raw) => {
    const qty = Number(raw);
    if (!Number.isInteger(qty) || qty < 1) return;
    const product = products.find((p) => String(p.id) === String(id));
    if (!product || qty > number(product.quantity)) {
      setMessage("Cart quantity cannot exceed available inventory.");
      return;
    }
    setMessage("");
    setCart((current) => current.map((item) => String(item.id) === String(id)
      ? { ...item, quantity: qty } : item));
  };

  const completeSale = () => {
    setMessage("");
    if (!cart.length) { setMessage("Add products before completing a sale."); return; }
    const latestProducts = readArray(INVENTORY_KEY);
    for (const item of cart) {
      const product = latestProducts.find((p) => String(p.id) === String(item.id));
      if (!product || number(product.quantity) < item.quantity) {
        setProducts(latestProducts);
        setMessage(`Not enough stock for ${item.name}. Refresh your cart quantity.`);
        return;
      }
    }
    const now = new Date();
    const id = typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    const sale = {
      id,
      receiptNumber: `MH-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}-${String(Date.now()).slice(-7)}`,
      createdAt: now.toISOString(),
      date: now.toISOString(),
      items: cart.map((item) => ({ ...item, total: item.price * item.quantity })),
      subtotal,
      discount: discountAmount,
      total,
      paymentMethod,
      customerName: customerName.trim(),
    };
    const updatedProducts = latestProducts.map((product) => {
      const item = cart.find((entry) => String(entry.id) === String(product.id));
      return item ? { ...product, quantity: number(product.quantity) - item.quantity, updatedAt: now.toISOString() } : product;
    });
    const updatedSales = [...readArray(SALES_KEY), sale];
    try {
      localStorage.setItem(INVENTORY_KEY, JSON.stringify(updatedProducts));
      localStorage.setItem(SALES_KEY, JSON.stringify(updatedSales));
    } catch {
      setMessage("Unable to save the sale. Check browser storage availability.");
      return;
    }
    setProducts(updatedProducts);
    setSales(updatedSales);
    setCart([]);
    setDiscount("0");
    setCustomerName("");
    setReceipt(sale);
    setTab("receipt");
    if (typeof onSaleComplete === "function") onSaleComplete(sale);
  };

  const printReceipt = () => {
    if (!receipt) return;
    const safe = (value) => String(value ?? "").replace(/[&<>"']/g, (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
    const lines = (receipt.items || []).map((item) => `
      <div class="product">${safe(item.name)}</div>
      <div class="line"><span>${safe(item.quantity)} × ${money(item.price)}</span><span>${money(item.price * item.quantity)}</span></div>
    `).join("");
    const discountValue = number(receipt.discount ?? receipt.discountAmount);
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>Receipt ${safe(receiptNumber(receipt))}</title>
      <style>
        @page { size: 80mm auto; margin: 3mm; }
        * { box-sizing: border-box; }
        body { width: 74mm; margin: 0 auto; padding: 2mm 0; font-family: Arial, sans-serif; color: #000; font-size: 11px; }
        h1 { font-size: 19px; text-align: center; margin: 0 0 9px; }
        .center { text-align: center; } .muted { font-size: 10px; }
        hr { border: 0; border-top: 1px dashed #000; margin: 9px 0; }
        .line { display: flex; justify-content: space-between; gap: 10px; margin: 5px 0; }
        .product { font-weight: bold; margin-top: 9px; overflow-wrap: anywhere; }
        .total { font-weight: bold; font-size: 14px; }
        .footer { text-align: center; margin-top: 16px; }
        @media screen { body { border: 1px solid #ddd; margin-top: 15px; padding: 10px; } }
      </style></head><body>
      <h1>mIHall</h1>
      <div class="center muted">Receipt: ${safe(receiptNumber(receipt))}</div>
      <div class="center muted">${safe(new Date(receipt.createdAt || receipt.date).toLocaleString())}</div>
      <hr>${lines}<hr>
      <div class="line"><span>Subtotal</span><span>${money(receipt.subtotal)}</span></div>
      ${discountValue > 0 ? `<div class="line"><span>Discount</span><span>-${money(discountValue)}</span></div>` : ""}
      <hr><div class="line total"><span>TOTAL</span><span>${money(receipt.total)}</span></div>
      <div class="footer">Thank you for shopping!</div>
      <script>window.addEventListener('load', () => { window.focus(); window.print(); });<\/script>
      </body></html>`;
    const printWindow = window.open("", "_blank", "width=420,height=720");
    if (!printWindow) { setMessage("Allow pop-ups to print the receipt."); return; }
    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();
  };

  const filteredSales = useMemo(() => sales.filter((sale) => {
    const matchesNumber = receiptNumber(sale).toLowerCase().includes(historySearch.trim().toLowerCase());
    const timestamp = sale.createdAt || sale.date;
    const matchesDate = !historyDate || (timestamp && new Date(timestamp).toLocaleDateString("en-CA") === historyDate);
    return matchesNumber && matchesDate;
  }).sort((a, b) => new Date(b.createdAt || b.date) - new Date(a.createdAt || a.date)), [sales, historySearch, historyDate]);

  return (
    <div className="mh-pos">
      <style>{`
        .mh-pos { color: #e9edf6; font-family: inherit; }
        .mh-pos * { box-sizing: border-box; }
        .mh-pos .toolbar { display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap; margin-bottom:20px; }
        .mh-pos .tabs { display:flex; flex-wrap:wrap; gap:8px; }
        .mh-pos button { cursor:pointer; font:inherit; }
        .mh-pos .tab,.mh-pos .btn { border:1px solid rgba(255,255,255,.14); background:rgba(255,255,255,.06); color:#edf2ff; border-radius:11px; padding:10px 14px; }
        .mh-pos .tab.active,.mh-pos .btn.primary { background:linear-gradient(135deg,#6d5efc,#3f73ed); border-color:transparent; color:white; }
        .mh-pos .btn:disabled { opacity:.4; cursor:not-allowed; }
        .mh-pos .panel { background:rgba(16,23,40,.78); border:1px solid rgba(255,255,255,.1); border-radius:18px; padding:20px; box-shadow:0 12px 35px rgba(0,0,0,.16); min-width:0; }
        .mh-pos .layout { display:grid; grid-template-columns:minmax(0,1.35fr) minmax(320px,1fr); gap:18px; align-items:start; }
        .mh-pos h2 { font-size:19px; margin:0 0 6px; } .mh-pos h3 { font-size:15px; margin:0; }
        .mh-pos .subtle { color:#9ba8c0; font-size:13px; }
        .mh-pos input,.mh-pos select { width:100%; background:#101827; color:#f0f3fb; border:1px solid rgba(255,255,255,.15); border-radius:10px; padding:11px 12px; font:inherit; outline:none; min-width:0; }
        .mh-pos input:focus,.mh-pos select:focus { border-color:#817aff; }
        .mh-pos label { display:block; font-size:12px; color:#b9c5d9; margin:0 0 6px; }
        .mh-pos .search { margin:16px 0; }
        .mh-pos .category { margin:18px 0 9px; padding:10px 12px; background:rgba(110,94,252,.12); border:1px solid rgba(129,122,255,.2); border-radius:10px; font-weight:700; }
        .mh-pos .product,.mh-pos .cart-row,.mh-pos .history-row { display:flex; align-items:center; justify-content:space-between; gap:12px; padding:12px 0; border-bottom:1px solid rgba(255,255,255,.08); }
        .mh-pos .product-info { flex:1; min-width:0; overflow-wrap:anywhere; }
        .mh-pos .product-info strong { display:block; font-size:14px; margin-bottom:4px; }
        .mh-pos .product-actions { display:flex; align-items:center; gap:8px; }
        .mh-pos .qty { width:75px; text-align:center; }
        .mh-pos .price { color:#cbd5ff; font-weight:700; white-space:nowrap; }
        .mh-pos .empty { padding:28px 12px; color:#9ba8c0; text-align:center; }
        .mh-pos .summary { margin-top:15px; padding-top:12px; border-top:1px solid rgba(255,255,255,.12); }
        .mh-pos .sumline { display:flex; justify-content:space-between; gap:12px; margin:11px 0; }
        .mh-pos .sumline.total { font-size:21px; font-weight:800; border-top:1px solid rgba(255,255,255,.12); padding-top:15px; }
        .mh-pos .fields { display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-top:15px; }
        .mh-pos .notice { margin:0 0 15px; padding:12px; border:1px solid rgba(251,191,36,.35); background:rgba(251,191,36,.08); color:#fcd78c; border-radius:10px; }
        .mh-pos .receipt-paper { width:min(100%,320px); margin:20px auto; background:#fff; color:#111; padding:18px; border-radius:3px; font:12px/1.5 Arial,sans-serif; }
        .mh-pos .receipt-paper h2 { text-align:center; color:#111; font-size:23px; margin:0 0 8px; }
        .mh-pos .receipt-paper .center { text-align:center; } .mh-pos .receipt-paper .muted { color:#444; font-size:11px; }
        .mh-pos .receipt-paper hr { border:0; border-top:1px dashed #777; margin:12px 0; }
        .mh-pos .receipt-paper .rline { display:flex; justify-content:space-between; gap:10px; margin:5px 0; }
        .mh-pos .receipt-paper .rproduct { font-weight:bold; margin-top:9px; overflow-wrap:anywhere; }
        .mh-pos .receipt-paper .rtotal { font-weight:bold; font-size:16px; }
        .mh-pos .receipt-paper .thanks { text-align:center; margin-top:18px; }
        .mh-pos .history-filters { display:grid; grid-template-columns:1fr 200px; gap:12px; margin:16px 0; }
        @media(max-width:1000px) { .mh-pos .layout { grid-template-columns:1fr; } }
        @media(max-width:600px) { .mh-pos .panel { padding:14px; } .mh-pos .product { flex-wrap:wrap; } .mh-pos .product-actions { width:100%; justify-content:flex-end; } .mh-pos .fields,.mh-pos .history-filters { grid-template-columns:1fr; } }
      `}</style>

      <div className="toolbar">
        <div><h2>POS / Sales</h2><div className="subtle">Select products, complete sales, and print receipts.</div></div>
        <div className="tabs">
          <button className={`tab ${tab === "checkout" ? "active" : ""}`} onClick={() => setTab("checkout")}>New Sale</button>
          <button className={`tab ${tab === "receipt" ? "active" : ""}`} onClick={() => setTab("receipt")}>Receipt Preview</button>
          <button className={`tab ${tab === "history" ? "active" : ""}`} onClick={() => { refresh(); setTab("history"); }}>Sales History</button>
        </div>
      </div>
      {message && <div className="notice" role="alert">{message}</div>}

      {tab === "checkout" && <div className="layout">
        <section className="panel">
          <h2>Products</h2><div className="subtle">Search all categories, choose a quantity, then add to cart.</div>
          <input className="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search product name, SKU, brand, or category..." />
          {Object.keys(grouped).length === 0 && <div className="empty">{products.length ? "No matching products found." : "No products found. Add products in Inventory first."}</div>}
          {Object.entries(grouped).sort(([a], [b]) => a.localeCompare(b)).map(([category, entries]) => <div key={category}>
            <div className="category">{category}</div>
            {entries.map((product) => {
              const stock = number(product.quantity);
              const inCart = cart.find((item) => String(item.id) === String(product.id))?.quantity || 0;
              return <div className="product" key={String(product.id)}>
                <div className="product-info">
                  <strong>{product.name}</strong>
                  <div className="subtle">{product.sku ? `SKU: ${product.sku} · ` : ""}Available: {Math.max(0, stock - inCart)}</div>
                </div>
                <div className="price">{money(product.sellingPrice)}</div>
                <div className="product-actions">
                  <input className="qty" type="number" min="1" step="1" aria-label={`Quantity for ${product.name}`} value={quantities[String(product.id)] ?? "1"} onChange={(event) => setQuantities((current) => ({ ...current, [String(product.id)]: event.target.value }))} />
                  <button className="btn primary" disabled={stock - inCart < 1} onClick={() => addToCart(product)}>Add</button>
                </div>
              </div>;
            })}
          </div>)}
        </section>

        <section className="panel">
          <h2>Cart ({cart.reduce((sum, item) => sum + item.quantity, 0)})</h2>
          {cart.length === 0 ? <div className="empty">Your cart is empty.</div> : cart.map((item) => <div className="cart-row" key={String(item.id)}>
            <div className="product-info"><strong>{item.name}</strong><div className="subtle">{money(item.price)} each · {money(item.price * item.quantity)}</div></div>
            <input className="qty" type="number" min="1" step="1" aria-label={`Cart quantity for ${item.name}`} value={item.quantity} onChange={(event) => updateCartQuantity(item.id, event.target.value)} />
            <button className="btn" onClick={() => setCart((current) => current.filter((entry) => String(entry.id) !== String(item.id)))}>Remove</button>
          </div>)}
          <div className="fields">
            <div><label>Customer name (optional; never printed)</label><input value={customerName} onChange={(event) => setCustomerName(event.target.value)} placeholder="Walk-in customer" /></div>
            <div><label>Payment method (not printed)</label><select value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value)}><option>Cash</option><option>Card</option><option>Mobile Payment</option><option>Other</option></select></div>
            <div><label>Discount amount ($)</label><input type="number" min="0" step="0.01" value={discount} onChange={(event) => setDiscount(event.target.value)} /></div>
          </div>
          <div className="summary">
            <div className="sumline"><span>Subtotal</span><span>{money(subtotal)}</span></div>
            {discountAmount > 0 && <div className="sumline"><span>Discount</span><span>−{money(discountAmount)}</span></div>}
            <div className="sumline total"><span>Total</span><span>{money(total)}</span></div>
            <button className="btn primary" style={{ width: "100%" }} disabled={!cart.length} onClick={completeSale}>Complete Sale</button>
          </div>
        </section>
      </div>}

      {tab === "receipt" && <section className="panel">
        <h2>Receipt Preview</h2><div className="subtle">80 mm thermal receipt · Review before printing.</div>
        {!receipt ? <div className="empty">Complete a sale or select a receipt from Sales History.</div> : <>
          <div className="receipt-paper">
            <h2>mIHall</h2>
            <div className="center muted">Receipt: {receiptNumber(receipt)}</div>
            <div className="center muted">{new Date(receipt.createdAt || receipt.date).toLocaleString()}</div>
            <hr />
            {(receipt.items || []).map((item, index) => <div key={`${item.id || item.name}-${index}`}>
              <div className="rproduct">{item.name}</div>
              <div className="rline"><span>{item.quantity} × {money(item.price)}</span><span>{money(item.price * item.quantity)}</span></div>
            </div>)}
            <hr />
            <div className="rline"><span>Subtotal</span><span>{money(receipt.subtotal)}</span></div>
            {number(receipt.discount ?? receipt.discountAmount) > 0 && <div className="rline"><span>Discount</span><span>−{money(receipt.discount ?? receipt.discountAmount)}</span></div>}
            <hr />
            <div className="rline rtotal"><span>TOTAL</span><span>{money(receipt.total)}</span></div>
            <div className="thanks">Thank you for shopping!</div>
          </div>
          <div style={{ display: "flex", justifyContent: "center", gap: 10, flexWrap: "wrap" }}>
            <button className="btn primary" onClick={printReceipt}>Print Receipt</button>
            <button className="btn" onClick={() => setTab("checkout")}>New Sale</button>
          </div>
        </>}
      </section>}

      {tab === "history" && <section className="panel">
        <h2>Sales History</h2><div className="subtle">Find completed sales and reprint their receipts.</div>
        <div className="history-filters">
          <div><label>Search receipt number</label><input value={historySearch} onChange={(event) => setHistorySearch(event.target.value)} placeholder="Enter receipt number..." /></div>
          <div><label>Filter by date</label><input type="date" value={historyDate} onChange={(event) => setHistoryDate(event.target.value)} /></div>
        </div>
        {!filteredSales.length ? <div className="empty">No sales match your search.</div> : filteredSales.map((sale) => <div className="history-row" key={String(sale.id)}>
          <div className="product-info"><strong>{receiptNumber(sale)}</strong><div className="subtle">{new Date(sale.createdAt || sale.date).toLocaleString()} · {(sale.items || []).length} product(s)</div></div>
          <div className="price">{money(sale.total)}</div>
          <button className="btn" onClick={() => { setReceipt(sale); setTab("receipt"); setMessage(""); }}>View / Reprint</button>
        </div>)}
      </section>}
    </div>
  );
}
