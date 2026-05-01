const WHATSAPP_NUMBER = "51990603334";
const PAYMENT_METHOD = "Yape al numero 990603334 a nombre de Alejandro";
const BRAND_NAME = "Perro Loco";
const BRAND_SLOGAN = "Sabor callejero, pedido express por WhatsApp.";
const SAUCE_NONE_OPTION = "Sin cremas";
const DEFAULT_SAUCES = ["mayonesa", "ketchup", "tartara", "ajo", "bbq", SAUCE_NONE_OPTION];
const DEFAULT_ADDITIONAL_PRICE = 2;
const ADDITIONAL_PRICE_OVERRIDES = {};
const BUILDER_OVERLAY_BREAKPOINT = 1080;
const CART_TRIGGER_FLOAT_BREAKPOINT = 900;
const DRAWER_TRANSITION_MS = 240;
const TOAST_LIFETIME_MS = 2200;
const TOAST_EXIT_MS = 240;
const PANEL_SPOTLIGHT_MS = 520;
const CART_COUNT_BUMP_MS = 460;
const METRICS_STORAGE_KEY = "perroLocoMetrics";
const SESSION_VISIT_STORAGE_KEY = "perroLocoSessionVisited";
const ADD_TO_CART_COOLDOWN_MS = 700;
const CHECKOUT_COOLDOWN_MS = 1200;
const ANALYTICS_SESSION_ID_STORAGE_KEY = "perroLocoAnalyticsSessionId";
const API_FUNCTIONS_BASE = "/.netlify/functions";
const API_TIMEOUT_MS = 2800;
const STORE_SETTINGS_DEFAULT = {
  store_open: true,
  store_closed_message: "Por ahora estamos cerrados. Vuelve en un rato y te atendemos al toque."
};

const categoryDefinitions = [
  { id: "hamburguesas", label: "Hamburguesas", type: "food" },
  { id: "pepitos", label: "Pepitos", type: "food" },
  { id: "perros", label: "Perros", type: "food" },
  { id: "shawarma", label: "Shawarma", type: "food" },
  { id: "bebidas", label: "Bebidas", type: "drink" }
];

const catalogData = {
  perros: [
    {
      id: "perro-normal",
      name: "Perro normal",
      price: 6,
      type: "food",
      description: "Pan al vapor, salchicha de pollo, coll con zanahoria rallada, papas al hilo, queso dambo (rayado) y cremas.",
      ingredients: ["pan al vapor", "salchicha de pollo", "coll con zanahoria rallada", "papas al hilo", "queso dambo"],
      additionals: ["queso dambo", "papas al hilo", "coll con zanahoria rallada"]
    },
    {
      id: "perro-especial",
      name: "Perro especial",
      price: 13,
      type: "food",
      description: "Pan al vapor, salchicha de pollo, tocino, pollo en trozos, coll con zanahoria rayado, papas al hilo, queso dambo (rallado) y cremas.",
      ingredients: ["pan al vapor", "salchicha de pollo", "tocino", "pollo en trozos", "coll con zanahoria rayado", "papas al hilo", "queso dambo"],
      additionals: ["tocino", "pollo en trozos", "queso dambo", "papas al hilo"]
    }
  ],
  pepitos: [
    {
      id: "pepitos-3-sabores",
      name: "Pepitos 3 sabores",
      price: 28,
      type: "food",
      description: "Pan de 35 cm, lomo pollo, chorizo en trozos, tocino, jamon, lechuga, tomate, papas al hilo, queso dambo y cremas.",
      ingredients: ["pan de 35 cm", "lomo pollo", "chorizo en trozos", "tocino", "jamon", "lechuga", "tomate", "papas al hilo", "queso dambo"],
      additionals: ["chorizo en trozos", "tocino", "jamon", "queso dambo", "papas al hilo"]
    }
  ],
  hamburguesas: [
    {
      id: "hamburguesa-pollo",
      name: "Hamburguesa de pollo",
      price: 10,
      type: "food",
      description: "Pan hamburguesa, lechuga, tomate, filete de pollo a la plancha, papas al hilo y cremas.",
      ingredients: ["pan hamburguesa", "lechuga", "tomate", "filete de pollo a la plancha", "papas al hilo"],
      additionals: ["filete de pollo a la plancha", "lechuga", "tomate", "papas al hilo"]
    },
    {
      id: "hamburguesa-carne",
      name: "Hamburguesa de carne",
      price: 10,
      type: "food",
      description: "Pan hamburguesa, lechuga, tomate, carne casera 130 gr, papas al hilo y cremas.",
      ingredients: ["pan hamburguesa", "lechuga", "tomate", "carne casera 130 gr", "papas al hilo"],
      additionals: ["carne casera 130 gr", "lechuga", "tomate", "papas al hilo"]
    },
    {
      id: "hamburguesa-pollo-especial",
      name: "Hamb. de pollo especial",
      price: 15,
      type: "food",
      description: "Pan de hamburguesa, filete de pollo a la plancha, lechuga, tomate, tocino, jamon, papas al hilo, huevo frito, queso dambo y cremas.",
      ingredients: ["pan de hamburguesa", "filete de pollo a la plancha", "lechuga", "tomate", "tocino", "jamon", "papas al hilo", "huevo frito", "queso dambo"],
      additionals: ["tocino", "jamon", "huevo frito", "queso dambo", "papas al hilo"]
    },
    {
      id: "hamburguesa-carne-especial",
      name: "Hamb. de carne especial",
      price: 15,
      type: "food",
      description: "Pan de hamburguesa, carne casera, tocino 130 gr, lechuga, tomate, jamon, papas al hilo, huevo frito, queso dambo y cremas.",
      ingredients: ["pan de hamburguesa", "carne casera", "tocino 130 gr", "lechuga", "tomate", "jamon", "papas al hilo", "huevo frito", "queso dambo"],
      additionals: ["tocino 130 gr", "jamon", "huevo frito", "queso dambo", "papas al hilo"]
    },
    {
      id: "hamburguesa-triple-especial",
      name: "Hamb. triple especial",
      price: 20,
      type: "food",
      description: "Pan de hamburguesa, carne casera, filete de pollo, chorizo, lechuga, tomate, papas al hilo, tocino, jamon, huevo frito, queso dambo y cremas.",
      ingredients: ["pan de hamburguesa", "carne casera", "filete de pollo", "chorizo", "lechuga", "tomate", "papas al hilo", "tocino", "jamon", "huevo frito", "queso dambo"],
      additionals: ["filete de pollo", "chorizo", "tocino", "jamon", "huevo frito", "queso dambo"]
    },
    {
      id: "hamburguesa-mixta-especial",
      name: "Ham. mixta especial",
      price: 18,
      type: "food",
      description: "Pan de hamburguesa, carne casera, filete de pollo, lechuga, tomate, papas al hilo, tocino, jamon, huevo frito, queso dambo y cremas.",
      ingredients: ["pan de hamburguesa", "carne casera", "filete de pollo", "lechuga", "tomate", "papas al hilo", "tocino", "jamon", "huevo frito", "queso dambo"],
      additionals: ["filete de pollo", "tocino", "jamon", "huevo frito", "queso dambo"]
    }
  ],
  shawarma: [],
  bebidas: [
    {
      id: "agua-cielo",
      name: "Agua Cielo",
      price: 2,
      type: "drink",
      description: "Agua embotellada.",
      sizes: ["Botella"]
    },
    {
      id: "agua-san-luis",
      name: "Agua San Luis",
      price: 2.5,
      type: "drink",
      description: "Agua embotellada.",
      sizes: ["Botella"]
    },
    {
      id: "coca-cola-1lt",
      name: "Coca Cola 1/1lt",
      price: 3.5,
      type: "drink",
      description: "Gaseosa Coca Cola 1 litro.",
      sizes: ["1 litro"]
    },
    {
      id: "inka-cola-1lt",
      name: "Inka Cola 1/1lt",
      price: 3.5,
      type: "drink",
      description: "Gaseosa Inka Cola 1 litro.",
      sizes: ["1 litro"]
    }
  ]
};

const state = {
  activeCategory: categoryDefinitions[0].id,
  selectedProduct: null,
  cart: [],
  isCartOpen: false,
  isAdminMode: false,
  isAdminPanelOpen: false,
  analyticsSessionId: "",
  storeOpen: true,
  storeClosedMessage: STORE_SETTINGS_DEFAULT.store_closed_message,
  catalogSource: "static",
  customerName: "",
  customerPhone: ""
};

const categoryTabs = document.querySelector("#categoryTabs");
const productGrid = document.querySelector("#productGrid");
const productForm = document.querySelector("#productForm");
const selectedProductInput = document.querySelector("#selectedProduct");
const quantityInput = document.querySelector("#quantity");
const foodFields = document.querySelector("#foodFields");
const drinkFields = document.querySelector("#drinkFields");
const saucesOptions = document.querySelector("#saucesOptions");
const additionalsOptions = document.querySelector("#additionalsOptions");
const notesInput = document.querySelector("#notesInput");
const drinkSizeSelect = document.querySelector("#drinkSize");
const drinkStateInputs = Array.from(document.querySelectorAll("input[name='drinkState']"));
const selectedProductSummary = document.querySelector("#selectedProductSummary");
const cartSummary = document.querySelector("#cartSummary");
const cartItemsBlock = document.querySelector("#cartItemsBlock");
const cartItems = document.querySelector("#cartItems");
const cartFlow = document.querySelector("#cartFlow");
const cartCustomerBlock = document.querySelector("#cartCustomerBlock");
const cartActionsBlock = document.querySelector("#cartActionsBlock");
const customerNameInput = document.querySelector("#customerNameInput");
const customerPhoneInput = document.querySelector("#customerPhoneInput");
const checkoutButton = document.querySelector("#checkoutButton");
const clearCartButton = document.querySelector("#clearCartButton");
const cartTrigger = document.querySelector("#cartTrigger");
const cartTriggerCount = document.querySelector("#cartTriggerCount");
const cartDrawer = document.querySelector("#cartDrawer");
const cartOverlay = document.querySelector("#cartOverlay");
const cartCloseButton = document.querySelector("#cartCloseButton");
const toastStack = document.querySelector("#toastStack");
const storeStatusBanner = document.querySelector("#storeStatusBanner");
const storeStatusMessage = document.querySelector("#storeStatusMessage");
const builderSheet = document.querySelector("#builderSheet");
const builderBackdrop = document.querySelector("#builderBackdrop");
const builderCloseButton = document.querySelector("#builderCloseButton");
const builderCard = document.querySelector("#pedido");
const navBuildLink = document.querySelector("#navBuildLink");
const heroBuildButton = document.querySelector("#heroBuildButton");
const adminMetricsToggle = document.querySelector("#adminMetricsToggle");
const adminMetricsPanel = document.querySelector("#adminMetricsPanel");
const adminMetricsContent = document.querySelector("#adminMetricsContent");
const adminMetricsRefresh = document.querySelector("#adminMetricsRefresh");
const adminMetricsExport = document.querySelector("#adminMetricsExport");
const adminMetricsReset = document.querySelector("#adminMetricsReset");
const adminMetricsClose = document.querySelector("#adminMetricsClose");
const addToCartButton = document.querySelector("#addToCartButton");
const footerYear = document.querySelector("#footerYear");
const cartTriggerDesktopParent = cartTrigger?.parentElement || null;
const cartTriggerDesktopNextSibling = cartTrigger?.nextElementSibling || null;
const builderSheetDesktopParent = builderSheet?.parentElement || null;
const builderSheetDesktopNextSibling = builderSheet?.nextElementSibling || null;
const builderMediaQuery = window.matchMedia(`(max-width: ${BUILDER_OVERLAY_BREAKPOINT}px)`);
const cartTriggerMediaQuery = window.matchMedia(`(max-width: ${CART_TRIGGER_FLOAT_BREAKPOINT}px)`);
const reducedMotionMediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
let productIndexById = new Map(
  Object.values(catalogData)
    .flat()
    .map((product) => [product.id, product])
);
const actionLockUntil = {
  addToCart: 0,
  checkout: 0
};
const memoryStorageFallback = {};
const storageAvailabilityCache = {
  localStorage: null,
  sessionStorage: null
};

let lastSelectionTrigger = null;
let isCartTriggerPortaled = false;
let isBuilderSheetPortaled = false;
let activeToastTimeoutId = 0;
let viewportUpdateRafId = 0;
let focusRevealTimerId = 0;
let cartFocusRevealTimerId = 0;
let cartFocusRevealRetryTimerId = 0;
let cartFocusRevealFinalRetryTimerId = 0;
let resizeSyncTimerId = 0;
const KEYBOARD_INSET_MIN_THRESHOLD = 90;
const KEYBOARD_INSET_FOCUSED_FALLBACK = 36;
let lastProductRenderKey = "";
let lastCategoryTabsRenderKey = "";
let cartOverlayHideTimeoutId = 0;
let cartCountBumpTimerId = 0;
let lastCartTotalItems = 0;
let revealObserver = null;

const requiredDomNodes = [
  categoryTabs,
  productGrid,
  productForm,
  selectedProductInput,
  quantityInput,
  foodFields,
  drinkFields,
  saucesOptions,
  additionalsOptions,
  notesInput,
  drinkSizeSelect,
  selectedProductSummary,
  cartSummary,
  cartItemsBlock,
  cartItems,
  cartFlow,
  cartCustomerBlock,
  cartActionsBlock,
  customerNameInput,
  customerPhoneInput,
  checkoutButton,
  clearCartButton,
  cartTrigger,
  cartTriggerCount,
  cartDrawer,
  cartOverlay,
  cartCloseButton,
  addToCartButton,
  storeStatusBanner,
  storeStatusMessage,
  builderSheet,
  builderBackdrop,
  builderCloseButton,
  builderCard,
  navBuildLink,
  heroBuildButton
];

function formatPrice(price) {
  const normalizedPrice = Number(price);
  const safePrice = Number.isFinite(normalizedPrice) ? normalizedPrice : 0;
  return `S/ ${safePrice.toFixed(2)}`;
}

function getClosestFromEventTarget(event, selector) {
  const target = event?.target;

  if (!(target instanceof Element)) {
    return null;
  }

  return target.closest(selector);
}

function addListener(element, eventName, listener, options) {
  if (!element) {
    return;
  }

  element.addEventListener(eventName, listener, options);
}

function prefersReducedMotion() {
  return reducedMotionMediaQuery.matches;
}

function clearMotionClasses(element, className) {
  if (!element) {
    return;
  }

  element.classList.remove(className);
  void element.offsetWidth;
}

function spotlightPanel(element) {
  if (!element || prefersReducedMotion()) {
    return;
  }

  window.clearTimeout(element.__spotlightTimerId || 0);
  clearMotionClasses(element, "is-spotlit");
  element.classList.add("is-spotlit");
  element.__spotlightTimerId = window.setTimeout(() => {
    element.classList.remove("is-spotlit");
  }, PANEL_SPOTLIGHT_MS);
}

function bumpCartCount() {
  if (!cartTriggerCount || prefersReducedMotion()) {
    return;
  }

  window.clearTimeout(cartCountBumpTimerId);
  clearMotionClasses(cartTriggerCount, "is-bumping");
  cartTriggerCount.classList.add("is-bumping");
  cartCountBumpTimerId = window.setTimeout(() => {
    cartTriggerCount.classList.remove("is-bumping");
  }, CART_COUNT_BUMP_MS);
}

function setRevealSequence(elements, options = {}) {
  const items = Array.from(elements || []).filter(Boolean);

  if (!items.length) {
    return;
  }

  const { baseDelay = 0, step = 70 } = options;

  items.forEach((element, index) => {
    element.classList.add("motion-reveal");
    element.style.setProperty("--reveal-delay", `${baseDelay + (index * step)}ms`);

    if (prefersReducedMotion()) {
      element.classList.add("is-visible");
      return;
    }

    if (revealObserver) {
      revealObserver.observe(element);
      return;
    }

    element.classList.add("is-visible");
  });
}

function setupMotionObserver() {
  if (prefersReducedMotion()) {
    revealObserver?.disconnect();
    revealObserver = null;
    document.querySelectorAll(".motion-reveal").forEach((element) => {
      element.classList.add("is-visible");
    });
    return;
  }

  if (revealObserver) {
    return;
  }

  revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) {
        return;
      }

      entry.target.classList.add("is-visible");
      revealObserver?.unobserve(entry.target);
    });
  }, {
    threshold: 0.16,
    rootMargin: "0px 0px -8% 0px"
  });
}

function initializeMotionPolish() {
  document.body.classList.add("motion-ready");
  setupMotionObserver();

  const heroRevealTargets = document.querySelectorAll(".hero-panel, .hero-copy-block > .eyebrow, .hero-copy-block > h1, .hero-copy-block > .hero-text, .hero-actions, .hero-points article, .hero-card, .service-note");
  const sectionRevealTargets = document.querySelectorAll(".menu-shell, .section-head, .trust-strip article");

  setRevealSequence(heroRevealTargets, { baseDelay: 30, step: 55 });
  setRevealSequence(sectionRevealTargets, { baseDelay: 80, step: 65 });
}

function canUseStorage(storageType) {
  if (storageAvailabilityCache[storageType] !== null) {
    return storageAvailabilityCache[storageType];
  }

  try {
    const storage = window[storageType];

    if (!storage) {
      storageAvailabilityCache[storageType] = false;
      return false;
    }

    const probeKey = `__probe_${storageType}`;
    storage.setItem(probeKey, "1");
    storage.removeItem(probeKey);
    storageAvailabilityCache[storageType] = true;
    return true;
  } catch {
    storageAvailabilityCache[storageType] = false;
    return false;
  }
}

function readFromStorage(storageType, key) {
  if (!canUseStorage(storageType)) {
    return memoryStorageFallback[key] ?? null;
  }

  try {
    return window[storageType].getItem(key);
  } catch {
    return memoryStorageFallback[key] ?? null;
  }
}

function writeToStorage(storageType, key, value) {
  if (!canUseStorage(storageType)) {
    memoryStorageFallback[key] = String(value);
    return false;
  }

  try {
    window[storageType].setItem(key, String(value));
    return true;
  } catch {
    memoryStorageFallback[key] = String(value);
    return false;
  }
}

function removeFromStorage(storageType, key) {
  if (!canUseStorage(storageType)) {
    delete memoryStorageFallback[key];
    return;
  }

  try {
    window[storageType].removeItem(key);
  } catch {
    delete memoryStorageFallback[key];
  }
}

function parseJSON(value, fallback) {
  if (!value) {
    return fallback;
  }

  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

function generateSessionId() {
  if (window.crypto?.randomUUID) {
    return window.crypto.randomUUID();
  }

  return `session-${Date.now()}-${Math.random().toString(16).slice(2, 10)}`;
}

function getOrCreateAnalyticsSessionId() {
  const storedId = readFromStorage("localStorage", ANALYTICS_SESSION_ID_STORAGE_KEY);

  if (storedId) {
    return storedId;
  }

  const generatedId = generateSessionId();
  writeToStorage("localStorage", ANALYTICS_SESSION_ID_STORAGE_KEY, generatedId);
  return generatedId;
}

async function callBackendFunction(functionName, payload) {
  const controller = window.AbortController ? new AbortController() : null;
  const timeoutId = window.setTimeout(() => {
    controller?.abort();
  }, API_TIMEOUT_MS);

  try {
    const response = await fetch(`${API_FUNCTIONS_BASE}/${functionName}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload),
      keepalive: true,
      signal: controller?.signal
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    return true;
  } catch (error) {
    console.warn(`No se pudo llamar ${functionName}.`, error);
    return false;
  } finally {
    window.clearTimeout(timeoutId);
  }
}

async function fetchApiJson(path, options = {}) {
  const controller = window.AbortController ? new AbortController() : null;
  const timeoutId = window.setTimeout(() => {
    controller?.abort();
  }, API_TIMEOUT_MS);

  try {
    const response = await fetch(`${API_FUNCTIONS_BASE}/${path}`, {
      method: "GET",
      ...options,
      signal: controller?.signal
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    return await response.json();
  } finally {
    window.clearTimeout(timeoutId);
  }
}

function normalizeBackendProduct(rawProduct) {
  const id = String(rawProduct?.id || "").trim();
  const name = String(rawProduct?.name || "").trim();
  const category = String(rawProduct?.category || "").trim();
  const type = String(rawProduct?.type || "").trim();
  const description = String(rawProduct?.description || "").trim();
  const price = Number(rawProduct?.price);

  if (!id || !name || !category || !type || !Number.isFinite(price) || price <= 0) {
    return null;
  }

  const sizes = Array.isArray(rawProduct?.sizes)
    ? rawProduct.sizes.map((item) => String(item || "").trim()).filter(Boolean)
    : [];
  const ingredients = Array.isArray(rawProduct?.ingredients)
    ? rawProduct.ingredients.map((item) => String(item || "").trim()).filter(Boolean)
    : [];
  const additionals = Array.isArray(rawProduct?.additionals)
    ? rawProduct.additionals.map((item) => String(item || "").trim()).filter(Boolean)
    : ingredients;
  const isAvailable = typeof rawProduct?.is_available === "boolean" ? rawProduct.is_available : true;

  return {
    id,
    name,
    category,
    type,
    description,
    price: Number(price.toFixed(2)),
    sizes,
    ingredients,
    additionals,
    is_available: isAvailable
  };
}

function resetCatalogData() {
  categoryDefinitions.forEach((category) => {
    catalogData[category.id] = [];
  });
}

function rebuildProductIndex() {
  productIndexById = new Map(
    Object.values(catalogData)
      .flat()
      .map((product) => [product.id, product])
  );
}

function invalidateCatalogRenderCache() {
  lastProductRenderKey = "";
  lastCategoryTabsRenderKey = "";
}

function setStoreSettings(settings = {}) {
  state.storeOpen = settings.store_open !== false;
  state.storeClosedMessage = String(settings.store_closed_message || STORE_SETTINGS_DEFAULT.store_closed_message).trim();

  if (!state.storeClosedMessage) {
    state.storeClosedMessage = STORE_SETTINGS_DEFAULT.store_closed_message;
  }

  applyStoreAvailabilityUi();
}

function applyStoreAvailabilityUi() {
  const isClosed = !state.storeOpen;

  storeStatusBanner.classList.toggle("hidden", !isClosed);
  storeStatusMessage.textContent = state.storeClosedMessage;

  addToCartButton.disabled = isClosed;
  checkoutButton.disabled = isClosed;
}

function applyBackendCatalog(catalogByCategory) {
  if (!catalogByCategory || typeof catalogByCategory !== "object") {
    return false;
  }

  resetCatalogData();

  categoryDefinitions.forEach((category) => {
    const incoming = Array.isArray(catalogByCategory[category.id]) ? catalogByCategory[category.id] : [];
    catalogData[category.id] = incoming
      .map(normalizeBackendProduct)
      .filter(Boolean)
      .map((product) => ({
        ...product,
        category: category.id,
        type: category.type
      }));
  });

  state.catalogSource = "db";
  rebuildProductIndex();
  invalidateCatalogRenderCache();
  return true;
}

async function loadCatalogFromBackend() {
  try {
    const payload = await fetchApiJson("catalog-products");
    const catalogByCategory = payload?.catalog_by_category;

    if (!applyBackendCatalog(catalogByCategory)) {
      throw new Error("Catalog payload not compatible");
    }

    return true;
  } catch (error) {
    console.warn("No se pudo cargar catalogo remoto. Usando catalogo estatico.", error);
    state.catalogSource = "static";
    rebuildProductIndex();
    invalidateCatalogRenderCache();
    return false;
  }
}

async function refreshStoreSettings() {
  try {
    const payload = await fetchApiJson("store-settings");
    setStoreSettings(payload?.settings || STORE_SETTINGS_DEFAULT);
    return state.storeOpen;
  } catch (error) {
    console.warn("No se pudo cargar estado de tienda. Se mantiene abierta por fallback.", error);
    setStoreSettings(STORE_SETTINGS_DEFAULT);
    return true;
  }
}

async function ensureStoreOpenBeforeAction() {
  const isOpen = await refreshStoreSettings();

  if (!isOpen) {
    showToast(state.storeClosedMessage);
    return false;
  }

  return true;
}

function trackBackendEvent(eventType, payload = {}) {
  if (!state.analyticsSessionId) {
    return;
  }

  void callBackendFunction("track-event", {
    session_id: state.analyticsSessionId,
    event_type: eventType,
    payload
  });
}

function createOrderAttempt(payload) {
  if (!state.analyticsSessionId) {
    return;
  }

  void callBackendFunction("create-order", {
    session_id: state.analyticsSessionId,
    ...payload
  });
}

function getDefaultMetrics() {
  return {
    sessionVisits: 0,
    productSelections: 0,
    addToCartSuccess: 0,
    whatsappClicks: 0,
    lastUpdatedAt: null
  };
}

function readMetrics() {
  const data = parseJSON(readFromStorage("localStorage", METRICS_STORAGE_KEY), getDefaultMetrics());
  return {
    ...getDefaultMetrics(),
    ...data
  };
}

function writeMetrics(metrics) {
  const payload = {
    ...getDefaultMetrics(),
    ...metrics,
    lastUpdatedAt: new Date().toISOString()
  };

  writeToStorage("localStorage", METRICS_STORAGE_KEY, JSON.stringify(payload));
  return payload;
}

function trackMetric(metricKey, increment = 1) {
  const metrics = readMetrics();
  const currentValue = Number(metrics[metricKey]) || 0;
  metrics[metricKey] = currentValue + increment;
  const savedMetrics = writeMetrics(metrics);

  if (state.isAdminPanelOpen) {
    renderAdminMetrics();
  }

  return savedMetrics;
}

function getConversionRate(metrics) {
  const visits = Number(metrics.sessionVisits) || 0;
  const clicks = Number(metrics.whatsappClicks) || 0;

  if (visits <= 0) {
    return 0;
  }

  return Number(((clicks / visits) * 100).toFixed(2));
}

function registerSessionVisit() {
  const visitedFlag = readFromStorage("sessionStorage", SESSION_VISIT_STORAGE_KEY);

  if (visitedFlag === "1") {
    return;
  }

  trackMetric("sessionVisits");
  writeToStorage("sessionStorage", SESSION_VISIT_STORAGE_KEY, "1");
  trackBackendEvent("visit", {
    path: window.location.pathname,
    referrer: document.referrer || null
  });
}

function isActionLocked(actionKey) {
  return Date.now() < (actionLockUntil[actionKey] || 0);
}

function lockAction(actionKey, cooldownMs) {
  actionLockUntil[actionKey] = Date.now() + cooldownMs;
}

function unlockAction(actionKey) {
  actionLockUntil[actionKey] = 0;
}

function showToast(message) {
  if (!toastStack) {
    return;
  }

  window.clearTimeout(activeToastTimeoutId);
  toastStack.innerHTML = "";

  const toast = document.createElement("div");
  toast.className = "toast";
  toast.setAttribute("role", "status");
  toast.textContent = message;
  toastStack.appendChild(toast);

  window.requestAnimationFrame(() => {
    toast.classList.add("is-visible");
  });

  activeToastTimeoutId = window.setTimeout(() => {
    toast.classList.remove("is-visible");
    toast.classList.add("is-exiting");

    window.setTimeout(() => {
      if (toast.parentNode === toastStack) {
        toast.remove();
      }
    }, TOAST_EXIT_MS);
  }, TOAST_LIFETIME_MS);
}

function syncFooterYear() {
  if (!footerYear) {
    return;
  }

  footerYear.textContent = String(new Date().getFullYear());
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function getAdditionalPrice(name) {
  return ADDITIONAL_PRICE_OVERRIDES[name] ?? DEFAULT_ADDITIONAL_PRICE;
}

function formatAdditionalLabel(additional) {
  return `${additional.name} (+${formatPrice(additional.price)})`;
}

function getAdditionalsTotal(additionals) {
  return additionals.reduce((total, additional) => total + additional.price, 0);
}

function getCartItemUnitPrice(item) {
  if (item.type !== "food") {
    return item.price;
  }

  return item.price + getAdditionalsTotal(item.additionals);
}

function getCartItemTotal(item) {
  return getCartItemUnitPrice(item) * item.quantity;
}

function getCartTotals() {
  return state.cart.reduce(
    (accumulator, item) => {
      accumulator.totalItems += item.quantity;
      accumulator.totalAmount += getCartItemTotal(item);
      return accumulator;
    },
    { totalItems: 0, totalAmount: 0 }
  );
}

function getCartTotalsFromItems(items) {
  return items.reduce(
    (accumulator, item) => {
      accumulator.totalItems += item.quantity;
      accumulator.totalAmount += getCartItemTotal(item);
      return accumulator;
    },
    { totalItems: 0, totalAmount: 0 }
  );
}

function isMobileBuilderMode() {
  return builderMediaQuery.matches;
}

function updateViewportHeightVar() {
  const visualViewport = window.visualViewport;
  const viewportHeight = visualViewport?.height || window.innerHeight;
  const viewportOffsetTop = visualViewport?.offsetTop || 0;
  const rawKeyboardInset = visualViewport
    ? Math.max(0, window.innerHeight - visualViewport.height - visualViewport.offsetTop)
    : 0;
  const hasFocusedEditableElement = isEditableElement(document.activeElement);
  const keyboardInset = rawKeyboardInset >= KEYBOARD_INSET_MIN_THRESHOLD
    || (hasFocusedEditableElement && rawKeyboardInset >= KEYBOARD_INSET_FOCUSED_FALLBACK)
    ? rawKeyboardInset
    : 0;

  document.documentElement.style.setProperty("--app-vh", `${Math.round(viewportHeight)}px`);
  document.documentElement.style.setProperty("--app-vv-top", `${Math.round(viewportOffsetTop)}px`);
  document.documentElement.style.setProperty("--app-keyboard-inset", `${Math.round(keyboardInset)}px`);
}

function scheduleViewportMetricsUpdate() {
  if (viewportUpdateRafId) {
    window.cancelAnimationFrame(viewportUpdateRafId);
  }

  viewportUpdateRafId = window.requestAnimationFrame(() => {
    viewportUpdateRafId = 0;
    updateViewportHeightVar();
    revealFocusedFieldInBuilder({ behavior: "auto" });
    revealFocusedFieldInCart({ behavior: "auto" });
  });
}

function scheduleResponsivePanelsSync() {
  window.clearTimeout(resizeSyncTimerId);
  resizeSyncTimerId = window.setTimeout(() => {
    syncResponsivePanels();
  }, 120);
}

function isEditableElement(element) {
  if (!element || !(element instanceof HTMLElement)) {
    return false;
  }

  return element.matches("input, textarea, select");
}

function normalizePhoneNumber(value) {
  return String(value || "")
    .replace(/[^\d+]/g, "")
    .replace(/(?!^)\+/g, "");
}

function isValidPhoneNumber(value) {
  const normalized = normalizePhoneNumber(value);
  const digitsOnly = normalized.replace(/\D/g, "");
  return digitsOnly.length >= 7 && digitsOnly.length <= 15;
}

function revealFocusedFieldInBuilder(options = {}) {
  if (!builderCard || !isMobileBuilderMode() || !builderSheet.classList.contains("is-open")) {
    return;
  }

  const { behavior = "smooth" } = options;
  const activeElement = document.activeElement;

  if (!isEditableElement(activeElement) || !builderCard.contains(activeElement)) {
    return;
  }

  const cardRect = builderCard.getBoundingClientRect();
  const fieldRect = activeElement.getBoundingClientRect();
  const visibleTop = cardRect.top + 18;
  const visibleBottom = cardRect.bottom - 18;
  let delta = 0;

  if (fieldRect.bottom > visibleBottom) {
    delta = fieldRect.bottom - visibleBottom;
  } else if (fieldRect.top < visibleTop) {
    delta = fieldRect.top - visibleTop;
  }

  if (!delta) {
    return;
  }

  builderCard.scrollBy({
    top: delta,
    left: 0,
    behavior
  });
}

function revealFocusedFieldInCart(options = {}) {
  if (!cartDrawer || !state.isCartOpen) {
    return;
  }

  const { behavior = "smooth" } = options;
  const activeElement = document.activeElement;

  const scrollContainer = cartFlow || cartDrawer;

  if (!isEditableElement(activeElement) || !scrollContainer.contains(activeElement)) {
    return;
  }

  const visualViewport = window.visualViewport;
  const drawerRect = scrollContainer.getBoundingClientRect();
  const fieldRect = activeElement.getBoundingClientRect();
  const viewportTop = visualViewport?.offsetTop || 0;
  const viewportBottom = visualViewport
    ? visualViewport.offsetTop + visualViewport.height
    : window.innerHeight;
  const keyboardOverlap = Math.max(0, window.innerHeight - viewportBottom);
  const keyboardIsOpen = keyboardOverlap > 80;
  const keyboardAccessoryInset = keyboardIsOpen ? 72 : 0;
  const visibleTop = Math.max(drawerRect.top + 12, viewportTop + 12);
  const visibleBottom = Math.min(drawerRect.bottom - 22, viewportBottom - (12 + keyboardAccessoryInset));
  const shouldCenterField = activeElement === customerNameInput || activeElement === customerPhoneInput;

  if (visibleBottom <= visibleTop) {
    return;
  }

  let delta = 0;
  let targetScrollTop = null;

  if (shouldCenterField) {
    const fieldCenter = fieldRect.top + fieldRect.height / 2;
    const visibleHeight = visibleBottom - visibleTop;
    const preferredCenter = visibleTop + (visibleHeight * (keyboardIsOpen ? 0.36 : 0.5));
    const visibleCenter = preferredCenter;
    delta = fieldCenter - visibleCenter;
    const maxScrollTop = Math.max(0, scrollContainer.scrollHeight - scrollContainer.clientHeight);
    targetScrollTop = Math.max(0, Math.min(maxScrollTop, scrollContainer.scrollTop + delta));

    if (Math.abs(delta) < 5) {
      return;
    }
  } else if (fieldRect.bottom > visibleBottom) {
    delta = fieldRect.bottom - visibleBottom;
  } else if (fieldRect.top < visibleTop) {
    delta = fieldRect.top - visibleTop;
  }

  if (!delta) {
    return;
  }

  if (typeof targetScrollTop === "number") {
    scrollContainer.scrollTo({
      top: targetScrollTop,
      left: 0,
      behavior
    });
    return;
  }

  const maxStep = behavior === "smooth" ? 180 : 260;
  const boundedDelta = Math.max(-maxStep, Math.min(maxStep, delta));

  scrollContainer.scrollBy({
    top: boundedDelta,
    left: 0,
    behavior
  });
}

function queueFocusedFieldReveal() {
  window.clearTimeout(focusRevealTimerId);

  revealFocusedFieldInBuilder({ behavior: "auto" });

  focusRevealTimerId = window.setTimeout(() => {
    revealFocusedFieldInBuilder({ behavior: "smooth" });
  }, 180);
}

function queueCartFocusedFieldReveal() {
  window.clearTimeout(cartFocusRevealTimerId);
  window.clearTimeout(cartFocusRevealRetryTimerId);
  window.clearTimeout(cartFocusRevealFinalRetryTimerId);

  revealFocusedFieldInCart({ behavior: "auto" });

  cartFocusRevealTimerId = window.setTimeout(() => {
    revealFocusedFieldInCart({ behavior: "smooth" });
  }, 140);

  cartFocusRevealRetryTimerId = window.setTimeout(() => {
    revealFocusedFieldInCart({ behavior: "auto" });
  }, 320);

  cartFocusRevealFinalRetryTimerId = window.setTimeout(() => {
    revealFocusedFieldInCart({ behavior: "auto" });
  }, 540);
}

function moveCartTriggerToDesktopSlot() {
  if (!cartTriggerDesktopParent || !isCartTriggerPortaled) {
    return;
  }

  if (cartTriggerDesktopNextSibling && cartTriggerDesktopNextSibling.parentNode === cartTriggerDesktopParent) {
    cartTriggerDesktopParent.insertBefore(cartTrigger, cartTriggerDesktopNextSibling);
  } else {
    cartTriggerDesktopParent.appendChild(cartTrigger);
  }

  cartTrigger.classList.remove("is-floating-mobile");
  isCartTriggerPortaled = false;
}

function moveCartTriggerToBody() {
  if (isCartTriggerPortaled) {
    return;
  }

  document.body.appendChild(cartTrigger);
  cartTrigger.classList.add("is-floating-mobile");
  isCartTriggerPortaled = true;
}

function syncCartTriggerMount() {
  if (cartTriggerMediaQuery.matches) {
    moveCartTriggerToBody();
    return;
  }

  moveCartTriggerToDesktopSlot();
}

function moveBuilderSheetToDesktopSlot() {
  if (!builderSheetDesktopParent || !isBuilderSheetPortaled) {
    return;
  }

  if (builderSheetDesktopNextSibling && builderSheetDesktopNextSibling.parentNode === builderSheetDesktopParent) {
    builderSheetDesktopParent.insertBefore(builderSheet, builderSheetDesktopNextSibling);
  } else {
    builderSheetDesktopParent.appendChild(builderSheet);
  }

  isBuilderSheetPortaled = false;
}

function moveBuilderSheetToBody() {
  if (isBuilderSheetPortaled) {
    return;
  }

  document.body.appendChild(builderSheet);
  isBuilderSheetPortaled = true;
}

function syncBuilderSheetMount() {
  if (isMobileBuilderMode()) {
    moveBuilderSheetToBody();
    return;
  }

  moveBuilderSheetToDesktopSlot();
}

function openCartDrawer() {
  if (state.isCartOpen) {
    return;
  }

  if (isMobileBuilderMode() && builderSheet.classList.contains("is-open")) {
    closeBuilderSheet();
  }

  state.isCartOpen = true;
  window.clearTimeout(cartOverlayHideTimeoutId);
  cartDrawer.classList.add("is-open");
  cartDrawer.setAttribute("aria-hidden", "false");
  cartOverlay.hidden = false;
  cartOverlay.setAttribute("aria-hidden", "false");
  cartTrigger.setAttribute("aria-expanded", "true");
  cartTrigger.hidden = true;
  cartTrigger.setAttribute("aria-hidden", "true");
  document.body.classList.add("drawer-open");

  window.requestAnimationFrame(() => {
    cartOverlay.classList.add("is-visible");
    cartCloseButton?.focus();
    queueCartFocusedFieldReveal();
    spotlightPanel(cartSummary);
  });
}

function closeCartDrawer() {
  if (!state.isCartOpen) {
    return;
  }

  window.clearTimeout(cartFocusRevealTimerId);
  window.clearTimeout(cartFocusRevealRetryTimerId);
  window.clearTimeout(cartFocusRevealFinalRetryTimerId);

  state.isCartOpen = false;
  cartDrawer.classList.remove("is-open");
  cartDrawer.setAttribute("aria-hidden", "true");
  cartOverlay.classList.remove("is-visible");
  cartOverlay.setAttribute("aria-hidden", "true");
  cartTrigger.setAttribute("aria-expanded", "false");
  cartTrigger.hidden = false;
  cartTrigger.removeAttribute("aria-hidden");
  document.body.classList.remove("drawer-open");

  cartOverlayHideTimeoutId = window.setTimeout(() => {
    if (!state.isCartOpen) {
      cartOverlay.hidden = true;
    }
  }, prefersReducedMotion() ? 0 : DRAWER_TRANSITION_MS);
}

function toggleCartDrawer() {
  if (state.isCartOpen) {
    closeCartDrawer();
    return;
  }

  openCartDrawer();
}

function openBuilderSheet(options = {}) {
  const { focusTarget = false } = options;

  if (!isMobileBuilderMode()) {
    return;
  }

  if (state.isCartOpen) {
    closeCartDrawer();
  }

  builderSheet.classList.add("is-open");
  builderSheet.setAttribute("aria-hidden", "false");
  document.body.classList.add("sheet-open");

  if (builderCard) {
    builderCard.scrollTop = 0;
  }

  if (focusTarget) {
    window.requestAnimationFrame(() => {
      const target = builderCloseButton || builderCard || (state.selectedProduct ? quantityInput : selectedProductInput);

      if (target) {
        target.focus();
      }
    });
  }
}

function openBuilderFromNav(event) {
  lastSelectionTrigger = event.currentTarget;

  if (!isMobileBuilderMode()) {
    return;
  }

  event.preventDefault();
  openBuilderSheet({ focusTarget: true });
}

function openBuilderFromHero(event) {
  lastSelectionTrigger = event.currentTarget;

  if (!isMobileBuilderMode()) {
    return;
  }

  event.preventDefault();
  openBuilderSheet({ focusTarget: false });
}

function closeBuilderSheet(options = {}) {
  const { restoreFocus = false } = options;

  const activeElement = document.activeElement;

  if (isMobileBuilderMode() && isEditableElement(activeElement) && builderCard.contains(activeElement)) {
    activeElement.blur();
  }

  builderSheet.classList.remove("is-open");
  builderSheet.setAttribute("aria-hidden", isMobileBuilderMode() ? "true" : "false");
  document.body.classList.remove("sheet-open");

  if (restoreFocus && lastSelectionTrigger) {
    window.requestAnimationFrame(() => {
      lastSelectionTrigger.focus();
    });
  }
}

function syncResponsivePanels() {
  scheduleViewportMetricsUpdate();
  syncCartTriggerMount();
  syncBuilderSheetMount();

  if (!isMobileBuilderMode()) {
    builderSheet.classList.remove("is-open");
    builderSheet.setAttribute("aria-hidden", "false");
    document.body.classList.remove("sheet-open");
  } else if (!state.selectedProduct) {
    closeBuilderSheet();
  }

  if (!state.isCartOpen) {
    closeCartDrawer();
  }
}

function getMetricsSnapshot() {
  const metrics = readMetrics();
  const conversionRate = getConversionRate(metrics);

  return {
    ...metrics,
    conversionRate
  };
}

function renderAdminMetrics() {
  if (!adminMetricsContent) {
    return;
  }

  const snapshot = getMetricsSnapshot();
  const updatedAt = snapshot.lastUpdatedAt
    ? new Date(snapshot.lastUpdatedAt).toLocaleString("es-PE")
    : "sin datos";

  adminMetricsContent.innerHTML = [
    `<p><strong>Visitas de sesion:</strong> ${snapshot.sessionVisits}</p>`,
    `<p><strong>Productos seleccionados:</strong> ${snapshot.productSelections}</p>`,
    `<p><strong>Add-to-cart exitosos:</strong> ${snapshot.addToCartSuccess}</p>`,
    `<p><strong>Clicks a WhatsApp:</strong> ${snapshot.whatsappClicks}</p>`,
    `<p><strong>Conversion local:</strong> ${snapshot.conversionRate}%</p>`,
    `<p><strong>Ultima actualizacion:</strong> ${escapeHtml(updatedAt)}</p>`
  ].join("");
}

function toggleAdminMetricsPanel(forceState) {
  if (!state.isAdminMode || !adminMetricsPanel || !adminMetricsToggle) {
    return;
  }

  state.isAdminPanelOpen = typeof forceState === "boolean" ? forceState : !state.isAdminPanelOpen;
  adminMetricsPanel.classList.toggle("hidden", !state.isAdminPanelOpen);
  adminMetricsToggle.setAttribute("aria-expanded", state.isAdminPanelOpen ? "true" : "false");
  adminMetricsPanel.setAttribute("aria-hidden", state.isAdminPanelOpen ? "false" : "true");

  if (state.isAdminPanelOpen) {
    renderAdminMetrics();
  }
}

function exportMetricsAsJson() {
  const snapshot = getMetricsSnapshot();
  const payload = {
    exportedAt: new Date().toISOString(),
    metrics: snapshot
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `metricas-perro-loco-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function resetMetrics() {
  writeMetrics(getDefaultMetrics());
  removeFromStorage("sessionStorage", SESSION_VISIT_STORAGE_KEY);
  registerSessionVisit();
  renderAdminMetrics();
}

function initAdminMetricsMode() {
  if (!adminMetricsToggle || !adminMetricsPanel) {
    return;
  }

  const params = new URLSearchParams(window.location.search);
  state.isAdminMode = params.get("admin") === "1";
  adminMetricsToggle.classList.toggle("hidden", !state.isAdminMode);

  if (state.isAdminMode) {
    renderAdminMetrics();
  }

  adminMetricsToggle.addEventListener("click", () => {
    toggleAdminMetricsPanel();
  });

  adminMetricsRefresh?.addEventListener("click", renderAdminMetrics);
  adminMetricsExport?.addEventListener("click", () => {
    exportMetricsAsJson();
    showToast("Metricas exportadas en JSON.");
  });
  adminMetricsReset?.addEventListener("click", () => {
    const shouldReset = window.confirm("Esto reinicia las metricas locales. Quieres continuar?");

    if (!shouldReset) {
      return;
    }

    resetMetrics();
    showToast("Metricas reiniciadas.");
  });
  adminMetricsClose?.addEventListener("click", () => {
    toggleAdminMetricsPanel(false);
  });
}

function renderCategoryTabs() {
  const countsKey = categoryDefinitions
    .map((category) => `${category.id}:${(catalogData[category.id] || []).length}`)
    .join("|");
  const currentKey = `${state.activeCategory}|${countsKey}`;

  if (currentKey === lastCategoryTabsRenderKey) {
    return;
  }

  categoryTabs.innerHTML = categoryDefinitions
    .map((category) => {
      const isActive = category.id === state.activeCategory;
      const count = (catalogData[category.id] || []).length;

      return `
        <button
          type="button"
          class="button tab-button ${isActive ? "active" : ""}"
          data-category="${category.id}"
          aria-pressed="${isActive ? "true" : "false"}"
        >
          ${category.label} ${count ? `(${count})` : ""}
        </button>
      `;
    })
    .join("");

  lastCategoryTabsRenderKey = currentKey;
  setRevealSequence(categoryTabs.querySelectorAll(".tab-button"), { step: 40 });
}

function buildProductCard(product) {
  const detailTokens = product.type === "drink"
    ? ["Bebida", "Tamanos"]
    : ["Comida", `Adicionales ${formatPrice(DEFAULT_ADDITIONAL_PRICE)}`, "Cremas"];
  const isSelected = state.selectedProduct?.id === product.id;
  const isAvailable = product.is_available !== false;
  const ctaClass = isSelected ? "button-primary" : "button-secondary";
  const ctaLabel = !isAvailable
    ? "No disponible"
    : isSelected
      ? "Sigues editando este producto"
      : "Seleccionar y armar";

  return `
    <article class="product-card ${isSelected ? "is-selected" : ""} ${isAvailable ? "" : "is-unavailable"}">
      <div>
        <span class="price-tag">${formatPrice(product.price)}</span>
        <h3>${escapeHtml(product.name)}</h3>
        <p>${escapeHtml(product.description)}</p>
      </div>

      <div class="detail-list">
        ${detailTokens.map((token) => `<span class="pill">${escapeHtml(token)}</span>`).join("")}
        ${!isAvailable ? '<span class="pill is-unavailable-pill">No disponible</span>' : ""}
      </div>

      <button type="button" class="button ${ctaClass}" data-product-id="${escapeHtml(product.id)}" ${isAvailable ? "" : "disabled"}>
        ${ctaLabel}
      </button>
    </article>
  `;
}

function renderEmptyCategory(category) {
  const detail = category.type === "drink"
    ? "Pronto sumamos nuevas bebidas en esta seccion."
    : "Hoy no hay opciones disponibles en esta categoria.";

  productGrid.innerHTML = `
    <article class="category-empty">
      <h3>${escapeHtml(category.label)}</h3>
      <p>${escapeHtml(detail)}</p>
    </article>
  `;
}

function renderProducts() {
  const selectedId = state.selectedProduct?.id || "none";
  const currentKey = `${state.activeCategory}:${selectedId}`;

  if (currentKey === lastProductRenderKey) {
    return;
  }

  const products = catalogData[state.activeCategory] || [];
  const activeCategory = categoryDefinitions.find((category) => category.id === state.activeCategory);

  if (!products.length) {
    renderEmptyCategory(activeCategory);
    lastProductRenderKey = currentKey;
    setRevealSequence(productGrid.querySelectorAll(".category-empty"), { step: 0 });
    return;
  }

  productGrid.innerHTML = products.map(buildProductCard).join("");
  lastProductRenderKey = currentKey;
  setRevealSequence(productGrid.querySelectorAll(".product-card"), { step: 55 });
}

function resetDrinkFields() {
  drinkSizeSelect.innerHTML = '<option value="">Elige un tamano</option>';
  drinkStateInputs.forEach((input) => {
    input.checked = false;
  });
}

function renderSelectedProductSummary(product) {
  if (!product) {
    selectedProductSummary.classList.remove("is-active");
    selectedProductSummary.innerHTML = `
      <span class="summary-kicker">Producto seleccionado</span>
      <strong>Ningun producto elegido</strong>
      <p>Elige una opcion de la carta para empezar.</p>
    `;
    return;
  }

  const detail = product.type === "drink"
    ? "Elige tamano y temperatura antes de agregarla al carrito."
    : `Desde ${formatPrice(product.price)}. Suma extras para dejarlo a tu gusto.`;

  selectedProductSummary.classList.add("is-active");
  selectedProductSummary.innerHTML = `
    <span class="summary-kicker">Producto seleccionado</span>
    <strong>${escapeHtml(product.name)} - ${formatPrice(product.price)}</strong>
    <p>${escapeHtml(detail)}</p>
  `;

  spotlightPanel(selectedProductSummary);
}

function renderSauces(sauces) {
  saucesOptions.innerHTML = sauces
    .map((sauce, index) => {
      const inputId = `sauce-${index}`;

      return `
        <label for="${inputId}">
          <input id="${inputId}" type="checkbox" name="sauces" value="${escapeHtml(sauce)}">
          <span class="checklist-text">${escapeHtml(sauce)}</span>
        </label>
      `;
    })
    .join("");
}

function renderAdditionals(additionals) {
  if (!additionals.length) {
    additionalsOptions.innerHTML = "<p class=\"cart-meta\">Este producto no tiene extras disponibles.</p>";
    return;
  }

  additionalsOptions.innerHTML = additionals
    .map((additional, index) => {
      const inputId = `additional-${index}`;
      const price = getAdditionalPrice(additional);

      return `
        <label for="${inputId}" class="has-price">
          <input id="${inputId}" type="checkbox" name="additionals" value="${escapeHtml(additional)}" data-price="${price}">
          <span class="checklist-text">${escapeHtml(additional)}</span>
          <span class="checklist-price">+ ${formatPrice(price)}</span>
        </label>
      `;
    })
    .join("");
}

function renderDrinkSizes(sizes) {
  const options = ['<option value="">Elige un tamano</option>']
    .concat(sizes.map((size) => `<option value="${escapeHtml(size)}">${escapeHtml(size)}</option>`));

  drinkSizeSelect.innerHTML = options.join("");
}

function setSelectedProduct(product, options = {}) {
  if (product && product.is_available === false) {
    showToast("Este producto no esta disponible por ahora.");
    return;
  }

  const { openSheet = Boolean(product) } = options;
  const previousProductId = state.selectedProduct?.id || null;

  state.selectedProduct = product;
  selectedProductInput.value = product ? product.name : "Elige un producto de la carta";
  quantityInput.value = 1;
  notesInput.value = "";
  saucesOptions.innerHTML = "";
  additionalsOptions.innerHTML = "";
  resetDrinkFields();
  renderSelectedProductSummary(product);

  if (!product) {
    foodFields.classList.add("hidden");
    drinkFields.classList.add("hidden");
    closeBuilderSheet();
    renderProducts();
    return;
  }

  if (product.id !== previousProductId) {
    trackMetric("productSelections");
    trackBackendEvent("product_select", {
      product_id: product.id,
      product_name: product.name,
      category_id: state.activeCategory,
      product_type: product.type
    });
  }

  if (product.type === "drink") {
    foodFields.classList.add("hidden");
    drinkFields.classList.remove("hidden");
    renderDrinkSizes(product.sizes || []);
  } else {
    drinkFields.classList.add("hidden");
    foodFields.classList.remove("hidden");
    renderSauces(DEFAULT_SAUCES);
    renderAdditionals(product.additionals || []);
  }

  renderProducts();

  if (openSheet) {
    openBuilderSheet({ focusTarget: true });
  }
}

function getProductById(productId) {
  return productIndexById.get(productId) || null;
}

function getCheckedValues(name) {
  return Array.from(document.querySelectorAll(`input[name='${name}']:checked`)).map((input) => input.value);
}

function getCheckedAdditionals() {
  return Array.from(document.querySelectorAll("input[name='additionals']:checked")).map((input) => ({
    name: input.value,
    price: Number(input.dataset.price) || DEFAULT_ADDITIONAL_PRICE
  }));
}

function createCartItemFromForm() {
  if (!state.selectedProduct) {
    window.alert("Elige un producto antes de agregarlo al carrito.");
    return null;
  }

  if (state.selectedProduct.is_available === false) {
    window.alert("Este producto no esta disponible por ahora.");
    return null;
  }

  const quantity = Number(quantityInput.value);

  if (!Number.isInteger(quantity) || quantity < 1) {
    window.alert("La cantidad debe ser un numero entero mayor o igual a 1.");
    return null;
  }

  if (state.selectedProduct.type === "drink") {
    const selectedState = drinkStateInputs.find((input) => input.checked)?.value || "";

    if (!drinkSizeSelect.value || !selectedState) {
      window.alert("Para bebidas debes elegir tamano y estado.");
      return null;
    }

    return {
      id: `${state.selectedProduct.id}-${Date.now()}`,
      type: "drink",
      name: state.selectedProduct.name,
      quantity,
      price: state.selectedProduct.price,
      size: drinkSizeSelect.value,
      drinkState: selectedState
    };
  }

  const selectedSauces = getCheckedValues("sauces");

  if (selectedSauces.length === 0) {
    window.alert("Elige al menos una crema o la opcion 'Sin cremas'.");
    return null;
  }

  return {
    id: `${state.selectedProduct.id}-${Date.now()}`,
    type: "food",
    name: state.selectedProduct.name,
    quantity,
    price: state.selectedProduct.price,
    sauces: selectedSauces,
    additionals: getCheckedAdditionals(),
    notes: notesInput.value.trim()
  };
}

function buildFoodSummary(item) {
  const sauces = item.sauces.length ? item.sauces.join(", ") : "Sin cremas";
  const additionals = item.additionals.length
    ? item.additionals.map(formatAdditionalLabel).join(", ")
    : "Sin extras";
  const notes = item.notes || "Sin observaciones";

  return { sauces, additionals, notes };
}

function updateCartTrigger() {
  const { totalItems } = getCartTotals();

  if (totalItems !== lastCartTotalItems) {
    bumpCartCount();
    lastCartTotalItems = totalItems;
  }

  cartTriggerCount.textContent = String(totalItems);
}

function renderCartSummary() {
  const { totalItems, totalAmount } = getCartTotals();
  const productLabel = totalItems === 1 ? "producto" : "productos";

  cartSummary.innerHTML = `
    <span class="summary-kicker">Resumen</span>
    <strong>${totalItems} ${productLabel}</strong>
    <p>Total estimado ${formatPrice(totalAmount)}</p>
  `;

  updateCartTrigger();
}

function ensureCartFlowStructure() {
  if (!cartFlow || !cartSummary || !cartItemsBlock || !cartCustomerBlock || !cartActionsBlock) {
    return;
  }

  [cartSummary, cartItemsBlock, cartCustomerBlock, cartActionsBlock].forEach((node) => {
    cartFlow.appendChild(node);
  });
}

function renderCart() {
  ensureCartFlowStructure();
  renderCartSummary();

  if (state.cart.length === 0) {
    cartItems.innerHTML = `
      <div class="empty-state">
        <h3>Tu carrito esta vacio</h3>
        <p>Agrega tus favoritos y envia el pedido por WhatsApp en segundos.</p>
      </div>
    `;
    setRevealSequence(cartItems.querySelectorAll(".empty-state"), { step: 0 });
    return;
  }

  cartItems.innerHTML = state.cart
    .map((item) => {
      const details = item.type === "drink"
        ? [
            `Cantidad: ${item.quantity}`,
            `Tamano: ${item.size}`,
            `Estado: ${item.drinkState}`,
            `Total item: ${formatPrice(getCartItemTotal(item))}`
          ]
        : (() => {
            const summary = buildFoodSummary(item);

            return [
              `Cantidad: ${item.quantity}`,
              `Cremas: ${summary.sauces}`,
              `Adicionales: ${summary.additionals}`,
              `Observacion: ${summary.notes}`,
              `Total item: ${formatPrice(getCartItemTotal(item))}`
            ];
          })();

      return `
        <article class="cart-item">
          <div class="cart-top">
            <div>
              <h3>${escapeHtml(item.name)}</h3>
              <p class="cart-meta">${item.type === "drink" ? "Bebida" : "Comida"} - Base ${formatPrice(item.price)} - Unitario ${formatPrice(getCartItemUnitPrice(item))}</p>
            </div>
            <div class="cart-controls">
              <button type="button" class="button button-secondary" data-quantity-action="decrease" data-item-id="${item.id}">-1</button>
              <button type="button" class="button button-secondary" data-quantity-action="increase" data-item-id="${item.id}">+1</button>
              <button type="button" class="button button-secondary" data-remove-id="${item.id}">Eliminar</button>
            </div>
          </div>
          <div class="detail-list">
            ${details.map((detail) => `<span class="detail-chip">${escapeHtml(detail)}</span>`).join("")}
          </div>
        </article>
      `;
    })
    .join("");

  setRevealSequence(cartItems.querySelectorAll(".cart-item"), { step: 45 });
}

function formatFoodBlock(item, index) {
  const summary = buildFoodSummary(item);

  return [
    `Producto ${index}: ${item.name}`,
    `Cantidad: ${item.quantity}`,
    `Precio base: ${formatPrice(item.price)}`,
    `Precio unitario final: ${formatPrice(getCartItemUnitPrice(item))}`,
    `Cremas: ${summary.sauces}`,
    `Adicionales: ${summary.additionals}`,
    `Observacion: ${summary.notes}`,
    `Subtotal: ${formatPrice(getCartItemTotal(item))}`
  ].join("\n");
}

function formatDrinkBlock(item, index) {
  return [
    `Producto ${index}: ${item.name}`,
    `Cantidad: ${item.quantity}`,
    `Precio unitario: ${formatPrice(item.price)}`,
    `Tamano: ${item.size}`,
    `Estado: ${item.drinkState}`,
    `Subtotal: ${formatPrice(getCartItemTotal(item))}`
  ].join("\n");
}

function sanitizeCartItem(item) {
  if (!item || typeof item !== "object") {
    return null;
  }

  const quantity = Number(item.quantity);
  const price = Number(item.price);
  const name = typeof item.name === "string" ? item.name.trim() : "";

  if (!name || !Number.isInteger(quantity) || quantity < 1 || !Number.isFinite(price) || price < 0) {
    return null;
  }

  if (item.type === "drink") {
    const size = typeof item.size === "string" ? item.size.trim() : "";
    const drinkState = typeof item.drinkState === "string" ? item.drinkState.trim() : "";

    if (!size || !drinkState) {
      return null;
    }

    return {
      ...item,
      name,
      quantity,
      price,
      size,
      drinkState,
      type: "drink"
    };
  }

  const sauces = Array.isArray(item.sauces)
    ? item.sauces.map((sauce) => String(sauce).trim()).filter(Boolean)
    : [];

  if (!sauces.length) {
    return null;
  }

  const additionals = Array.isArray(item.additionals)
    ? item.additionals
        .map((additional) => ({
          name: String(additional?.name || "").trim(),
          price: Number(additional?.price)
        }))
        .filter((additional) => additional.name && Number.isFinite(additional.price) && additional.price >= 0)
    : [];

  return {
    ...item,
    name,
    quantity,
    price,
    sauces,
    additionals,
    notes: typeof item.notes === "string" ? item.notes.trim() : "",
    type: "food"
  };
}

function formatCartForWhatsApp() {
  const validItems = state.cart.map(sanitizeCartItem).filter(Boolean);
  const foodItems = validItems.filter((item) => item.type === "food");
  const drinkItems = validItems.filter((item) => item.type === "drink");

  if (!validItems.length) {
    return "";
  }

  const customerName = String(state.customerName || "").trim();
  const customerPhone = String(state.customerPhone || "").trim();

  if (!customerName || !customerPhone) {
    return "";
  }

  if (validItems.length !== state.cart.length) {
    showToast("Algunos productos estaban incompletos y no se incluyeron en el mensaje.");
  }

  const cartBackup = state.cart;
  state.cart = validItems;
  const { totalAmount } = getCartTotals();
  state.cart = cartBackup;
  const blocks = [
    BRAND_NAME,
    BRAND_SLOGAN,
    "----",
    "PEDIDO",
    `Cliente: ${customerName}`,
    `Telefono: ${customerPhone}`
  ];

  if (foodItems.length) {
    blocks.push(
      "___",
      "COMIDAS",
      ...foodItems.map((item, index) => formatFoodBlock(item, index + 1)).join("\n----\n").split("\n")
    );
  }

  if (drinkItems.length) {
    blocks.push(
      "___",
      "BEBIDAS",
      ...drinkItems.map((item, index) => formatDrinkBlock(item, index + 1)).join("\n----\n").split("\n")
    );
  }

  blocks.push("___", `Total a pagar: ${formatPrice(totalAmount)}`);
  blocks.push("___", `Metodo de pago: ${PAYMENT_METHOD}`);

  return blocks.join("\n");
}

function getValidCartItems() {
  return state.cart.map(sanitizeCartItem).filter(Boolean);
}

function updateCartItemQuantity(itemId, delta) {
  const item = state.cart.find((cartItem) => cartItem.id === itemId);

  if (!item) {
    return;
  }

  item.quantity = Math.max(1, item.quantity + delta);
  renderCart();
  spotlightPanel(cartSummary);
}

async function handleCheckout() {
  if (state.cart.length === 0) {
    window.alert("El carrito esta vacio.");
    return;
  }

  const customerName = String(customerNameInput?.value || "").trim();
  const customerPhone = String(customerPhoneInput?.value || "").trim();

  if (!customerName) {
    window.alert("El nombre del cliente es obligatorio para enviar el pedido.");
    customerNameInput?.focus();
    return;
  }

  if (!customerPhone) {
    window.alert("El telefono del cliente es obligatorio para enviar el pedido.");
    customerPhoneInput?.focus();
    return;
  }

  if (!isValidPhoneNumber(customerPhone)) {
    window.alert("Ingresa un telefono valido (entre 7 y 15 digitos).");
    customerPhoneInput?.focus();
    return;
  }

  const normalizedPhone = normalizePhoneNumber(customerPhone);

  state.customerName = customerName;
  state.customerPhone = normalizedPhone;

  if (isActionLocked("checkout")) {
    showToast("Estamos preparando tu mensaje, espera un segundo.");
    return;
  }

  lockAction("checkout", CHECKOUT_COOLDOWN_MS);

  let preOpenedWindow = null;

  try {
    preOpenedWindow = window.open("about:blank", "_blank");
  } catch {
    preOpenedWindow = null;
  }

  const closePreOpenedWindow = () => {
    if (!preOpenedWindow) {
      return;
    }

    try {
      if (!preOpenedWindow.closed) {
        preOpenedWindow.close();
      }
    } catch {
      // noop
    }

    preOpenedWindow = null;
  };

  const isStoreOpen = await ensureStoreOpenBeforeAction();

  if (!isStoreOpen) {
    closePreOpenedWindow();
    unlockAction("checkout");
    return;
  }

  const validItems = getValidCartItems();

  if (!validItems.length) {
    showToast("No encontramos productos listos para enviar. Revisa tu carrito.");
    closePreOpenedWindow();
    unlockAction("checkout");
    return;
  }

  const { totalAmount, totalItems } = getCartTotalsFromItems(validItems);

  const formattedMessage = formatCartForWhatsApp();

  if (!formattedMessage) {
    showToast("No pudimos armar tu mensaje. Revisa el carrito e intenta de nuevo.");
    closePreOpenedWindow();
    unlockAction("checkout");
    return;
  }

  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(formattedMessage)}`;
  let newWindow = preOpenedWindow;
  let whatsappOpened = false;

  if (newWindow && !newWindow.closed) {
    try {
      newWindow.location.replace(whatsappUrl);
      whatsappOpened = true;
    } catch {
      newWindow = null;
    }
  }

  if (!whatsappOpened) {
    try {
      newWindow = window.open(whatsappUrl, "_blank", "noopener,noreferrer");
      whatsappOpened = Boolean(newWindow);
    } catch {
      newWindow = null;
    }
  }

  if (!whatsappOpened) {
    closePreOpenedWindow();
    unlockAction("checkout");
    showToast("No pudimos abrir WhatsApp. Habilita pop-ups e intenta otra vez; tu carrito sigue intacto.");
    return;
  }

  trackMetric("whatsappClicks");
  trackBackendEvent("checkout_click", {
    total_amount: totalAmount,
    total_items: totalItems,
    line_items: validItems.length
  });

  createOrderAttempt({
    customer_name: customerName,
    customer_phone: normalizedPhone,
    order_payload: {
      customer_name: customerName,
      customer_phone: normalizedPhone,
      items: validItems,
      totals: {
        total_amount: totalAmount,
        total_items: totalItems,
        line_items: validItems.length
      },
      payment_method: PAYMENT_METHOD,
      source: "web",
      whatsapp_delivery_status: "opened"
    },
    total_amount: totalAmount,
    whatsapp_url: whatsappUrl,
    status: "nuevo"
  });

  state.cart = [];
  renderCart();
}

addListener(categoryTabs, "click", (event) => {
  const button = getClosestFromEventTarget(event, "[data-category]");

  if (!button) {
    return;
  }

  state.activeCategory = button.dataset.category;
  setSelectedProduct(null);
  renderCategoryTabs();
  renderProducts();
});

addListener(productGrid, "click", (event) => {
  const button = getClosestFromEventTarget(event, "[data-product-id]");

  if (!button) {
    return;
  }

  lastSelectionTrigger = button;
  const product = getProductById(button.dataset.productId);

  if (product?.is_available === false) {
    showToast("Producto temporalmente no disponible.");
    return;
  }

  setSelectedProduct(product);
});

addListener(productForm, "submit", async (event) => {
  event.preventDefault();

  const isStoreOpen = await ensureStoreOpenBeforeAction();

  if (!isStoreOpen) {
    return;
  }

  if (isActionLocked("addToCart")) {
    showToast("Un segundo, ya estamos agregando tu producto.");
    return;
  }

  lockAction("addToCart", ADD_TO_CART_COOLDOWN_MS);

  const cartItem = createCartItemFromForm();

  if (!cartItem) {
    unlockAction("addToCart");
    return;
  }

  state.cart.push(cartItem);
  trackMetric("addToCartSuccess");
  trackBackendEvent("add_to_cart", {
    item_name: cartItem.name,
    quantity: cartItem.quantity,
    item_type: cartItem.type,
    cart_size: state.cart.length
  });
  renderCart();
  spotlightPanel(cartSummary);
  setSelectedProduct(state.selectedProduct, { openSheet: false });

  if (isMobileBuilderMode()) {
    closeBuilderSheet({ restoreFocus: false });
  }

  showToast(`${cartItem.name} agregado. Revisa tu carrito.`);
});

addListener(cartItems, "click", (event) => {
  const quantityButton = getClosestFromEventTarget(event, "[data-quantity-action]");

  if (quantityButton) {
    const delta = quantityButton.dataset.quantityAction === "increase" ? 1 : -1;
    updateCartItemQuantity(quantityButton.dataset.itemId, delta);
    return;
  }

  const removeButton = getClosestFromEventTarget(event, "[data-remove-id]");

  if (!removeButton) {
    return;
  }

  state.cart = state.cart.filter((item) => item.id !== removeButton.dataset.removeId);
  renderCart();
  spotlightPanel(cartSummary);
});

addListener(saucesOptions, "change", (event) => {
  const sauceInput = getClosestFromEventTarget(event, "input[name='sauces']");

  if (!sauceInput) {
    return;
  }

  const sauceInputs = Array.from(saucesOptions.querySelectorAll("input[name='sauces']"));

  if (sauceInput.value === SAUCE_NONE_OPTION && sauceInput.checked) {
    sauceInputs.forEach((input) => {
      if (input !== sauceInput) {
        input.checked = false;
      }
    });
    return;
  }

  if (sauceInput.checked) {
    sauceInputs.forEach((input) => {
      if (input.value === SAUCE_NONE_OPTION) {
        input.checked = false;
      }
    });
  }
});

async function initializeApp() {
  if (requiredDomNodes.some((node) => !node)) {
    console.error("No se pudo iniciar: faltan nodos DOM requeridos para la app.");
    return;
  }

  addListener(clearCartButton, "click", () => {
    state.cart = [];
    renderCart();
  });

  addListener(checkoutButton, "click", handleCheckout);

  addListener(cartTrigger, "click", toggleCartDrawer);
  addListener(cartCloseButton, "click", closeCartDrawer);
  addListener(cartOverlay, "click", closeCartDrawer);

  addListener(builderBackdrop, "click", () => {
    closeBuilderSheet({ restoreFocus: true });
  });

  addListener(builderCloseButton, "click", () => {
    closeBuilderSheet({ restoreFocus: true });
  });

  addListener(navBuildLink, "click", openBuilderFromNav);
  addListener(heroBuildButton, "click", openBuilderFromHero);

  addListener(window, "keydown", (event) => {
    if (event.ctrlKey && event.shiftKey && event.key.toLowerCase() === "m") {
      state.isAdminMode = true;
      adminMetricsToggle?.classList.remove("hidden");
      toggleAdminMetricsPanel();
      return;
    }

    if (event.key === "Escape") {
      if (state.isAdminPanelOpen) {
        toggleAdminMetricsPanel(false);
        return;
      }

      if (builderSheet.classList.contains("is-open")) {
        closeBuilderSheet({ restoreFocus: true });
      }

      if (state.isCartOpen) {
        closeCartDrawer();
        cartTrigger.focus();
      }
    }
  });

  addListener(window, "resize", scheduleResponsivePanelsSync);
  addListener(window, "orientationchange", scheduleViewportMetricsUpdate);
  addListener(reducedMotionMediaQuery, "change", initializeMotionPolish);
  addListener(window.visualViewport, "resize", scheduleViewportMetricsUpdate);
  addListener(window.visualViewport, "scroll", scheduleViewportMetricsUpdate);
  addListener(builderCard, "focusin", () => {
    queueFocusedFieldReveal();
  });
  addListener(cartDrawer, "focusin", () => {
    queueCartFocusedFieldReveal();
  });
  addListener(customerNameInput, "focus", () => {
    queueCartFocusedFieldReveal();
  });
  addListener(customerPhoneInput, "focus", () => {
    queueCartFocusedFieldReveal();
  });
  addListener(customerNameInput, "blur", () => {
    window.setTimeout(scheduleViewportMetricsUpdate, 120);
  });
  addListener(customerPhoneInput, "blur", () => {
    window.setTimeout(scheduleViewportMetricsUpdate, 120);
  });

  syncFooterYear();

  await Promise.all([loadCatalogFromBackend(), refreshStoreSettings()]);

  ensureCartFlowStructure();
  renderCategoryTabs();
  renderSelectedProductSummary(null);
  renderProducts();
  renderCart();
  syncResponsivePanels();
  initializeMotionPolish();
  state.analyticsSessionId = getOrCreateAnalyticsSessionId();
  registerSessionVisit();
  initAdminMetricsMode();
}

initializeApp().catch((error) => {
  console.error("No se pudo inicializar la aplicacion.", error);
});
