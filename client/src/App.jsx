
import React, { useState } from "react";
import POS from "./pages/POS.jsx";
import {
  LayoutDashboard, ShoppingCart, Package, Folder, StickyNote,
  MessagesSquare, CalendarDays, Users, Settings, ChartNoAxesCombined,
  RefreshCw, Store, Plus, Pencil, Trash2, Search, X, Save,
  AlertTriangle, Boxes, Layers3, CircleDollarSign
} from "lucide-react";

const STORAGE_KEY = "mihall_inventory_v1";

const navigation = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "POS / Sales", icon: ShoppingCart },
  { name: "Inventory / Products", icon: Package },
  { name: "Files", icon: Folder },
  { name: "Notes", icon: StickyNote },
  { name: "Discussions", icon: MessagesSquare },
  { name: "Events", icon: CalendarDays },
  { name: "User Accounts & Roles", icon: Users },
  { name: "System Settings", icon: Settings },
  { name: "Financial Reports / Accounting", icon: ChartNoAxesCombined }
];

const emptyProduct = {
  name: "",
  sku: "",
  category: "Clothing",
  brand: "",
  costPrice: "",
  sellingPrice: "",
  quantity: "",
  expirationDate: ""
};

function loadProducts() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    const parsed = stored ? JSON.parse(stored) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function money(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD"
  }).format(Number(value) || 0);
}

function Field({ label, children }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}

const css = `
  :root {
    color-scheme: dark;
    font-family: Inter, ui-sans-serif, system-ui, -apple-system,
      Segoe UI, sans-serif;
  }

  * { box-sizing: border-box; }

  body {
    margin: 0;
    background: #07080b;
  }

  button, input, select { font: inherit; }
  button { cursor: pointer; }

  button:focus-visible,
  input:focus-visible,
  select:focus-visible {
    outline: 2px solid #e5e7eb;
    outline-offset: 2px;
  }

  .app {
    display: flex;
    min-height: 100vh;
    color: #f3f4f6;
    background:
      radial-gradient(
        ellipse 650px 470px at 82% 2%,
        rgba(148,163,184,.13),
        transparent 70%
      ),
      radial-gradient(
        ellipse 650px 550px at 30% 90%,
        rgba(113,113,122,.09),
        transparent 75%
      ),
      #08090c;
  }

  .sidebar {
    position: sticky;
    top: 0;
    height: 100vh;
    overflow-y: auto;
    width: 282px;
    flex: 0 0 282px;
    padding: 26px 15px;
    border-right: 1px solid rgba(255,255,255,.1);
    background: linear-gradient(
      150deg,
      rgba(39,39,42,.72),
      rgba(9,9,11,.82)
    );
    backdrop-filter: blur(22px);
  }

  .brand {
    display: flex;
    align-items: center;
    gap: 12px;
    margin: 0 10px 30px;
  }

  .brand-mark {
    width: 41px;
    height: 41px;
    display: grid;
    place-items: center;
    border: 1px solid rgba(255,255,255,.22);
    border-radius: 13px;
    background: linear-gradient(135deg, #3f3f46, #09090b);
    box-shadow:
      inset 0 1px rgba(255,255,255,.15),
      0 10px 25px rgba(0,0,0,.3);
  }

  .brand-name {
    font-size: 25px;
    font-weight: 800;
    letter-spacing: -.8px;
  }

  .brand-sub {
    color: #a1a1aa;
    font-size: 11px;
    margin-top: 1px;
  }

  .nav-label {
    padding: 0 13px;
    margin: 12px 0 11px;
    color: #8d8d96;
    font-size: 10px;
    letter-spacing: 1.9px;
    font-weight: 700;
  }

  .nav {
    display: grid;
    gap: 5px;
  }

  .nav-item {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 13px;
    border: 1px solid transparent;
    border-radius: 11px;
    background: transparent;
    color: #bfc0c6;
    text-align: left;
    font-size: 13px;
    transition:
      background .18s,
      border-color .18s,
      color .18s,
      transform .18s;
  }

  .nav-item:hover {
    background: rgba(255,255,255,.075);
    color: white;
    transform: translateX(2px);
  }

  .nav-item.active {
    background: linear-gradient(
      100deg,
      rgba(255,255,255,.18),
      rgba(255,255,255,.06)
    );
    border-color: rgba(255,255,255,.18);
    color: #fff;
    box-shadow:
      inset 0 1px rgba(255,255,255,.08),
      0 8px 25px rgba(0,0,0,.15);
  }

  .nav-item svg { flex-shrink: 0; }

  .main {
    flex: 1;
    min-width: 0;
  }

  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 16px;
    padding: 19px 30px;
    background: rgba(24,24,27,.48);
    border-bottom: 1px solid rgba(255,255,255,.1);
    backdrop-filter: blur(20px);
  }

  .header-app {
    font-size: 14px;
    font-weight: 800;
    letter-spacing: .5px;
  }

  .header-page {
    font-size: 14px;
    color: #d4d4d8;
    font-weight: 600;
  }

  .header-store {
    display: flex;
    align-items: center;
    gap: 8px;
    color: #c4c4cc;
    font-size: 13px;
  }

  .role {
    border: 1px solid rgba(255,255,255,.15);
    border-radius: 30px;
    padding: 9px 12px;
    background: rgba(255,255,255,.07);
    color: #e4e4e7;
    font-size: 12px;
  }

  .content {
    padding: 32px;
    max-width: 1600px;
    margin: 0 auto;
  }

  .page-title {
    font-size: clamp(25px, 3vw, 34px);
    letter-spacing: -1px;
    font-weight: 800;
    margin: 0 0 7px;
  }

  .muted {
    color: #a1a1aa;
    font-size: 13px;
    line-height: 1.6;
  }

  .glass {
    border: 1px solid rgba(255,255,255,.12);
    border-radius: 19px;
    background: linear-gradient(
      135deg,
      rgba(54,54,59,.39),
      rgba(24,24,27,.57)
    );
    box-shadow:
      inset 0 1px rgba(255,255,255,.07),
      0 20px 55px rgba(0,0,0,.17);
    backdrop-filter: blur(24px);
  }

  .panel {
    padding: 24px;
    margin-top: 23px;
  }

  .panel h2 {
    font-size: 18px;
    margin: 0 0 17px;
    letter-spacing: -.35px;
  }

  .cards {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
    gap: 15px;
  }

  .stat {
    padding: 20px;
    min-height: 126px;
    border: 1px solid rgba(255,255,255,.1);
    border-radius: 15px;
    background: linear-gradient(
      135deg,
      rgba(255,255,255,.095),
      rgba(255,255,255,.025)
    );
  }

  .stat-label {
    color: #b9b9c1;
    font-size: 12px;
  }

  .stat-value {
    font-size: 28px;
    font-weight: 800;
    margin-top: 17px;
    letter-spacing: -.8px;
  }

  .btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    border: 1px solid rgba(255,255,255,.22);
    border-radius: 10px;
    padding: 10px 15px;
    background: linear-gradient(135deg, #f4f4f5, #bfc0c5);
    color: #111114;
    font-size: 13px;
    font-weight: 700;
    box-shadow:
      inset 0 1px rgba(255,255,255,.6),
      0 8px 22px rgba(0,0,0,.22);
    transition: transform .15s, filter .15s;
  }

  .btn:hover {
    filter: brightness(1.1);
    transform: translateY(-1px);
  }

  .btn-secondary {
    color: #f4f4f5;
    background: rgba(255,255,255,.09);
    border-color: rgba(255,255,255,.15);
    box-shadow: none;
  }

  .btn-danger {
    background: rgba(127,29,29,.28);
    border-color: rgba(248,113,113,.3);
    color: #fecaca;
    box-shadow: none;
  }

  .btn-icon { padding: 9px; }

  .page-heading {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 18px;
    flex-wrap: wrap;
  }

  .toolbar {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    margin-bottom: 20px;
  }

  .search-wrap {
    position: relative;
    flex: 1 1 260px;
  }

  .search-wrap svg {
    position: absolute;
    top: 13px;
    left: 13px;
    color: #a1a1aa;
  }

  .input {
    width: 100%;
    min-width: 0;
    border: 1px solid rgba(255,255,255,.16);
    border-radius: 10px;
    padding: 12px 13px;
    background: rgba(9,9,11,.62);
    color: #f4f4f5;
    font-size: 13px;
  }

  .input::placeholder { color: #81818b; }
  .input option { background: #18181b; }
  .search-input { padding-left: 41px; }
  .category-select { width: 190px; }

  .table-scroll {
    width: 100%;
    overflow-x: auto;
  }

  .table {
    width: 100%;
    border-collapse: collapse;
    min-width: 880px;
  }

  .table th,
  .table td {
    text-align: left;
    padding: 15px 12px;
    border-bottom: 1px solid rgba(255,255,255,.08);
    font-size: 12px;
  }

  .table th {
    color: #a1a1aa;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: .4px;
  }

  .table tbody tr:hover {
    background: rgba(255,255,255,.035);
  }

  .table td { color: #e4e4e7; }

  .actions {
    display: flex;
    gap: 7px;
  }

  .status {
    display: inline-block;
    padding: 6px 9px;
    border-radius: 20px;
    font-size: 11px;
    font-weight: 700;
  }

  .status.normal {
    color: #bbf7d0;
    background: rgba(34,197,94,.12);
  }

  .status.low {
    color: #fde68a;
    background: rgba(245,158,11,.13);
  }

  .status.out {
    color: #fecaca;
    background: rgba(239,68,68,.13);
  }

  .empty {
    text-align: center;
    padding: 34px 12px;
    color: #a1a1aa;
    font-size: 13px;
  }

  .error {
    border: 1px solid rgba(248,113,113,.35);
    background: rgba(127,29,29,.22);
    color: #fecaca;
    padding: 12px 14px;
    border-radius: 11px;
    margin: 15px 0;
    font-size: 13px;
  }

  .modal-backdrop {
    position: fixed;
    inset: 0;
    z-index: 100;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
    background: rgba(0,0,0,.78);
    backdrop-filter: blur(12px);
  }

  .modal {
    width: 100%;
    max-width: 560px;
    max-height: 90vh;
    overflow-y: auto;
    padding: 26px;
    background: linear-gradient(
      145deg,
      rgba(47,47,53,.96),
      rgba(17,17,20,.97)
    );
  }

  .modal-heading {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 22px;
    gap: 12px;
  }

  .modal-heading h2 {
    margin: 0;
    font-size: 22px;
  }

  .form {
    display: grid;
    gap: 16px;
  }

  .field {
    display: grid;
    gap: 7px;
    font-size: 13px;
    color: #d4d4d8;
  }

  .form-actions {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
    margin-top: 7px;
  }

  @media (max-width: 820px) {
    .sidebar {
      width: 230px;
      flex-basis: 230px;
    }

    .content { padding: 20px; }
    .header { padding: 17px 20px; }
  }

  @media (max-width: 580px) {
    .app { min-width: 760px; }
  }
`;

export default function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [products, setProducts] = useState(loadProducts);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyProduct);
  const [formError, setFormError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [refreshCount, setRefreshCount] = useState(0);

  function saveProducts(updatedProducts) {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(updatedProducts)
      );
      setProducts(updatedProducts);
      setSaveError("");
      return true;
    } catch {
      setSaveError(
        "Could not save products. Check your browser storage."
      );
      return false;
    }
  }

  function openAddForm() {
    setEditingId(null);
    setForm({ ...emptyProduct });
    setFormError("");
    setShowForm(true);
  }

  function openEditForm(product) {
    setEditingId(product.id);
    setForm({
      name: product.name,
      sku: product.sku,
      category: product.category,
      brand: product.brand || "",
      costPrice: String(product.costPrice),
      sellingPrice: String(product.sellingPrice),
      quantity: String(product.quantity),
      expirationDate: product.expirationDate || ""
    });
    setFormError("");
    setShowForm(true);
  }

  function updateField(field, value) {
    setForm(previous => ({
      ...previous,
      [field]: value
    }));
  }

  function submitProduct(event) {
    event.preventDefault();

    const name = form.name.trim();
    const sku = form.sku.trim();
    const costPrice = Number(form.costPrice);
    const sellingPrice = Number(form.sellingPrice);
    const quantity = Number(form.quantity);

    if (!name || !sku) {
      setFormError("Product name and SKU are required.");
      return;
    }

    if (
      form.costPrice === "" ||
      form.sellingPrice === "" ||
      form.quantity === "" ||
      !Number.isFinite(costPrice) ||
      !Number.isFinite(sellingPrice) ||
      !Number.isFinite(quantity) ||
      costPrice < 0 ||
      sellingPrice < 0 ||
      !Number.isInteger(quantity) ||
      quantity < 0
    ) {
      setFormError(
        "Enter valid non-negative prices and a whole-number quantity."
      );
      return;
    }

    if (
      products.some(product =>
        String(product.sku).toLowerCase() ===
          sku.toLowerCase() &&
        product.id !== editingId
      )
    ) {
      setFormError(
        "This SKU is already used by another product."
      );
      return;
    }

    const existing = products.find(
      product => product.id === editingId
    );

    const product = {
      id:
        editingId ||
        (typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random()}`),
      name,
      sku,
      category: form.category,
      brand: form.brand.trim(),
      costPrice,
      sellingPrice,
      quantity,
      expirationDate:
        form.category === "Groceries"
          ? form.expirationDate
          : "",
      createdAt:
        existing?.createdAt ||
        new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const updatedProducts = editingId
      ? products.map(item =>
          item.id === editingId ? product : item
        )
      : [...products, product];

    if (saveProducts(updatedProducts)) {
      setShowForm(false);
      setEditingId(null);
      setForm({ ...emptyProduct });
      setFormError("");
    }
  }

  function deleteProduct(product) {
    if (
      !window.confirm(
        `Delete "${product.name}" (${product.sku})?`
      )
    ) {
      return;
    }

    saveProducts(
      products.filter(item => item.id !== product.id)
    );
  }

  const filteredProducts = products.filter(product => {
    const query = search.toLowerCase();

    return (
      (
        String(product.name)
          .toLowerCase()
          .includes(query) ||
        String(product.sku)
          .toLowerCase()
          .includes(query) ||
        String(product.brand || "")
          .toLowerCase()
          .includes(query)
      ) &&
      (
        categoryFilter === "All" ||
        product.category === categoryFilter
      )
    );
  });

  const totalStock = products.reduce(
    (sum, p) => sum + Number(p.quantity || 0),
    0
  );

  const lowStock = products.filter(
    p => p.quantity >= 1 && p.quantity <= 9
  ).length;

  const outOfStock = products.filter(
    p => p.quantity === 0
  ).length;

  const inventoryCost = products.reduce(
    (sum, p) =>
      sum +
      Number(p.costPrice || 0) *
        Number(p.quantity || 0),
    0
  );

  const summaryCards = [
    {
      title: "Total Products",
      value: products.length,
      icon: Package
    },
    {
      title: "Total Stock Quantity",
      value: totalStock,
      icon: Boxes
    },
    {
      title: "Low Stock Alerts",
      value: lowStock,
      icon: AlertTriangle
    },
    {
      title: "Out-of-Stock Products",
      value: outOfStock,
      icon: Layers3
    },
    {
      title: "Inventory Value at Cost",
      value: money(inventoryCost),
      icon: CircleDollarSign
    }
  ];

  return (
    <>
      <style>{css}</style>

      <div className="app">
        <aside className="sidebar">
          <div className="brand">
            <div className="brand-mark">
              <Store size={22} />
            </div>

            <div>
              <div className="brand-name">mIHall</div>
              <div className="brand-sub">
                Retail Management
              </div>
            </div>
          </div>

          <div className="nav-label">WORKSPACE</div>

          <nav
            className="nav"
            aria-label="Main navigation"
          >
            {navigation.map(({ name, icon: Icon }) => (
              <button
                key={name}
                type="button"
                className={`nav-item ${
                  activePage === name ? "active" : ""
                }`}
                aria-current={
                  activePage === name
                    ? "page"
                    : undefined
                }
                onClick={() => {
                  setActivePage(name);
                  setShowForm(false);
                  setProducts(loadProducts());
                }}
              >
                <Icon size={18} />
                <span>{name}</span>
              </button>
            ))}
          </nav>
        </aside>

        <main className="main">
          <header className="header">
            <strong className="header-app">
              mIHall
            </strong>

            <span className="header-page">
              {activePage}
            </span>

            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setProducts(loadProducts());
                setRefreshCount(
                  count => count + 1
                );
              }}
            >
              <RefreshCw size={16} />
              Refresh
            </button>

            <span className="header-store">
              <Store size={16} />
              mIHall
            </span>

            <span className="role">
              Owner / Admin
            </span>
          </header>

          <div className="content">
            {saveError && (
              <div
                className="error"
                role="alert"
              >
                {saveError}
              </div>
            )}

            {activePage === "Dashboard" && (
              <>
                <h1 className="page-title">
                  Dashboard
                </h1>

                <p className="muted">
                  Business overview — This Year
                </p>

                <section className="glass panel">
                  <h2>Sales</h2>
                  <p className="muted">
                    Sales details are available
                    in POS / Sales.
                  </p>
                </section>

                <section className="glass panel">
                  <h2>Finance</h2>
                  <p className="muted">
                    Financial information will
                    be available after sales and
                    expense reporting is implemented.
                  </p>
                </section>

                <section className="glass panel">
                  <h2>Inventory</h2>

                  <div className="cards">
                    {summaryCards.map(
                      ({
                        title,
                        value,
                        icon: Icon
                      }) => (
                        <div
                          className="stat"
                          key={title}
                        >
                          <div
                            style={{
                              display: "flex",
                              justifyContent:
                                "space-between",
                              gap: 8,
                              alignItems: "center"
                            }}
                          >
                            <span className="stat-label">
                              {title}
                            </span>

                            <Icon
                              size={17}
                              color="#a1a1aa"
                            />
                          </div>

                          <div className="stat-value">
                            {value}
                          </div>
                        </div>
                      )
                    )}
                  </div>
                </section>

                <section className="glass panel">
                  <h2>Events</h2>
                  <p className="muted">
                    Upcoming events will appear
                    here after the Events module
                    is implemented.
                  </p>
                </section>
              </>
            )}

            {activePage === "POS / Sales" && (
              <POS
                onSaleComplete={() =>
                  setProducts(loadProducts())
                }
              />
            )}

            {activePage ===
              "Inventory / Products" && (
              <>
                <div className="page-heading">
                  <div>
                    <h1 className="page-title">
                      Inventory / Products
                    </h1>

                    <p className="muted">
                      Add, edit, and manage
                      store products.
                    </p>
                  </div>

                  <button
                    type="button"
                    className="btn"
                    onClick={openAddForm}
                  >
                    <Plus size={17} />
                    Add Product
                  </button>
                </div>

                <section className="glass panel">
                  <div className="toolbar">
                    <div className="search-wrap">
                      <Search size={17} />

                      <input
                        className="input search-input"
                        placeholder="Search by name, SKU, or brand"
                        value={search}
                        onChange={e =>
                          setSearch(e.target.value)
                        }
                      />
                    </div>

                    <select
                      className="input category-select"
                      value={categoryFilter}
                      onChange={e =>
                        setCategoryFilter(
                          e.target.value
                        )
                      }
                    >
                      <option value="All">
                        All Categories
                      </option>
                      <option value="Clothing">
                        Clothing
                      </option>
                      <option value="Groceries">
                        Groceries
                      </option>
                    </select>
                  </div>

                  <div className="table-scroll">
                    <table className="table">
                      <thead>
                        <tr>
                          {[
                            "Product",
                            "SKU",
                            "Category",
                            "Brand",
                            "Cost",
                            "Selling Price",
                            "Stock",
                            "Status",
                            "Actions"
                          ].map(heading => (
                            <th key={heading}>
                              {heading}
                            </th>
                          ))}
                        </tr>
                      </thead>

                      <tbody>
                        {filteredProducts.map(
                          product => {
                            const status =
                              product.quantity === 0
                                ? "Out of Stock"
                                : product.quantity <= 9
                                ? "Low Stock"
                                : "Normal";

                            return (
                              <tr key={product.id}>
                                <td
                                  style={{
                                    fontWeight: 700
                                  }}
                                >
                                  {product.name}
                                </td>

                                <td>
                                  {product.sku}
                                </td>

                                <td>
                                  {product.category}
                                </td>

                                <td>
                                  {product.brand || "—"}
                                </td>

                                <td>
                                  {money(
                                    product.costPrice
                                  )}
                                </td>

                                <td>
                                  {money(
                                    product.sellingPrice
                                  )}
                                </td>

                                <td>
                                  {product.quantity}
                                </td>

                                <td>
                                  <span
                                    className={`status ${
                                      status === "Normal"
                                        ? "normal"
                                        : status ===
                                          "Low Stock"
                                        ? "low"
                                        : "out"
                                    }`}
                                  >
                                    {status}
                                  </span>
                                </td>

                                <td>
                                  <div className="actions">
                                    <button
                                      type="button"
                                      className="btn btn-secondary btn-icon"
                                      title="Edit product"
                                      aria-label={`Edit ${product.name}`}
                                      onClick={() =>
                                        openEditForm(
                                          product
                                        )
                                      }
                                    >
                                      <Pencil
                                        size={15}
                                      />
                                    </button>

                                    <button
                                      type="button"
                                      className="btn btn-danger btn-icon"
                                      title="Delete product"
                                      aria-label={`Delete ${product.name}`}
                                      onClick={() =>
                                        deleteProduct(
                                          product
                                        )
                                      }
                                    >
                                      <Trash2
                                        size={15}
                                      />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          }
                        )}
                      </tbody>
                    </table>

                    {filteredProducts.length ===
                      0 && (
                      <p className="empty">
                        No products found.
                      </p>
                    )}
                  </div>
                </section>
              </>
            )}

            {activePage !== "Dashboard" &&
              activePage !==
                "Inventory / Products" &&
              activePage !== "POS / Sales" && (
                <section className="glass panel">
                  <h1 className="page-title">
                    {activePage}
                  </h1>

                  <p className="muted">
                    This module is not
                    implemented yet.
                  </p>
                </section>
              )}

            {refreshCount > 0 && (
              <p className="muted">
                Refresh requested{" "}
                {refreshCount} time(s).
                Inventory data was reloaded
                from this browser's storage.
              </p>
            )}
          </div>
        </main>
      </div>

      {showForm && (
        <div
          className="modal-backdrop"
          onMouseDown={e => {
            if (e.target === e.currentTarget) {
              setShowForm(false);
            }
          }}
        >
          <div
            className="glass modal"
            role="dialog"
            aria-modal="true"
            aria-label={
              editingId
                ? "Edit Product"
                : "Add Product"
            }
          >
            <div className="modal-heading">
              <h2>
                {editingId
                  ? "Edit Product"
                  : "Add Product"}
              </h2>

              <button
                type="button"
                className="btn btn-secondary btn-icon"
                aria-label="Close form"
                onClick={() =>
                  setShowForm(false)
                }
              >
                <X size={18} />
              </button>
            </div>

            <form
              className="form"
              onSubmit={submitProduct}
            >
              <Field label="Product Name *">
                <input
                  className="input"
                  value={form.name}
                  onChange={e =>
                    updateField(
                      "name",
                      e.target.value
                    )
                  }
                  required
                />
              </Field>

              <Field label="Product SKU *">
                <input
                  className="input"
                  value={form.sku}
                  onChange={e =>
                    updateField(
                      "sku",
                      e.target.value
                    )
                  }
                  required
                />
              </Field>

              <Field label="Category *">
                <select
                  className="input"
                  value={form.category}
                  onChange={e =>
                    updateField(
                      "category",
                      e.target.value
                    )
                  }
                >
                  <option value="Clothing">
                    Clothing
                  </option>

                  <option value="Groceries">
                    Groceries
                  </option>
                </select>
              </Field>

              <Field label="Brand">
                <input
                  className="input"
                  value={form.brand}
                  onChange={e =>
                    updateField(
                      "brand",
                      e.target.value
                    )
                  }
                />
              </Field>

              <Field label="Cost Price ($) *">
                <input
                  className="input"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.costPrice}
                  onChange={e =>
                    updateField(
                      "costPrice",
                      e.target.value
                    )
                  }
                  required
                />
              </Field>

              <Field label="Selling Price ($) *">
                <input
                  className="input"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.sellingPrice}
                  onChange={e =>
                    updateField(
                      "sellingPrice",
                      e.target.value
                    )
                  }
                  required
                />
              </Field>

              <Field label="Stock Quantity *">
                <input
                  className="input"
                  type="number"
                  min="0"
                  step="1"
                  value={form.quantity}
                  onChange={e =>
                    updateField(
                      "quantity",
                      e.target.value
                    )
                  }
                  required
                />
              </Field>

              {form.category === "Groceries" && (
                <Field label="Expiration Date">
                  <input
                    className="input"
                    type="date"
                    value={form.expirationDate}
                    onChange={e =>
                      updateField(
                        "expirationDate",
                        e.target.value
                      )
                    }
                  />
                </Field>
              )}

              {formError && (
                <div
                  className="error"
                  role="alert"
                >
                  <AlertTriangle
                    size={15}
                    style={{
                      verticalAlign: "middle",
                      marginRight: 7
                    }}
                  />
                  {formError}
                </div>
              )}

              <div className="form-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() =>
                    setShowForm(false)
                  }
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="btn"
                >
                  <Save size={16} />
                  Save Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
