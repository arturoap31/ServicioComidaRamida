const ADMIN_TOKEN_KEY = "perroLocoAdminToken";
const API_BASE = "/.netlify/functions";

const loginCard = document.querySelector("#loginCard");
const dashboardCard = document.querySelector("#dashboardCard");
const loginForm = document.querySelector("#loginForm");
const loginError = document.querySelector("#loginError");
const metricsGrid = document.querySelector("#metricsGrid");
const ordersTableBody = document.querySelector("#ordersTableBody");
const ordersMobileList = document.querySelector("#ordersMobileList");
const refreshButton = document.querySelector("#refreshButton");
const logoutButton = document.querySelector("#logoutButton");
const lastRefreshText = document.querySelector("#lastRefreshText");
const adminRealtimeNotice = document.querySelector("#adminRealtimeNotice");
const adminRealtimeNoticeText = document.querySelector("#adminRealtimeNoticeText");
const ordersLimit = document.querySelector("#ordersLimit");
const reportsSummaryGrid = document.querySelector("#reportsSummaryGrid");
const reportsByDayBody = document.querySelector("#reportsByDayBody");
const reportsWeekdayBody = document.querySelector("#reportsWeekdayBody");

const storeSettingsForm = document.querySelector("#storeSettingsForm");
const storeOpenToggle = document.querySelector("#storeOpenToggle");
const storeClosedMessage = document.querySelector("#storeClosedMessage");
const saveStoreSettingsButton = document.querySelector("#saveStoreSettingsButton");
const storeSettingsFeedback = document.querySelector("#storeSettingsFeedback");

const productFormAdmin = document.querySelector("#productFormAdmin");
const productCategory = document.querySelector("#productCategory");
const productType = document.querySelector("#productType");
const productIsAvailable = document.querySelector("#productIsAvailable");
const saveProductButton = document.querySelector("#saveProductButton");
const cancelEditProductButton = document.querySelector("#cancelEditProductButton");
const productFormTitle = document.querySelector("#productFormTitle");
const productFormFeedback = document.querySelector("#productFormFeedback");
const productsTableBody = document.querySelector("#productsTableBody");
const productsMobileList = document.querySelector("#productsMobileList");
const adminSectionNav = document.querySelector(".admin-section-nav");
const ordersSectionTab = document.querySelector('[data-section-target="pedidos"]');
const ordersUnreadBadge = document.querySelector("#ordersUnreadBadge");
const adminSectionTabs = Array.from(document.querySelectorAll("[data-section-target]"));
const adminSections = Array.from(document.querySelectorAll("[data-section]"));

const ORDER_STATUSES = ["nuevo", "en_preparacion", "listo", "entregado", "pagado", "cancelado"];
const ORDER_PROGRESS_FLOW = ["nuevo", "en_preparacion", "listo", "entregado", "pagado"];
const ADMIN_SECTION_KEY = "perroLocoAdminSection";
const DEFAULT_ADMIN_SECTION = "metricas";
const INVOICE_PRINT_FRAME_ID = "invoicePrintFrame";
const ADMIN_FALLBACK_POLL_MS = 3000;
const ADMIN_NOTICE_DURATION_MS = 5200;
const ADMIN_STREAM_WAIT_MS = 7000;
const ADMIN_STREAM_REQUEST_TIMEOUT_MS = 12000;
const ADMIN_STREAM_RETRY_BASE_MS = 1200;
const ADMIN_STREAM_RETRY_MAX_MS = 20000;
const ADMIN_STREAM_WATCHDOG_WINDOW_MS = 20000;
const ADMIN_STATUS_EDIT_AUTO_RELEASE_MS = 10000;
const ADMIN_REALTIME_LOG_PREFIX = "[admin-realtime]";

const adminState = {
  ordersById: new Map(),
  openOrderDetailIds: new Set(),
  productsById: new Map(),
  editingProductId: null,
  orderStatusEditingOrderIds: new Set(),
  orderStatusEditingStartedAtByOrderId: new Map(),
  orderStatusEditingCount: 0,
  refreshPromise: null,
  autoRefreshTimerId: 0,
  autoRefreshActive: false,
  knownOrderKeys: new Set(),
  hasOrderSnapshot: false,
  noticeHideTimerId: 0,
  notificationAudioContext: null,
  ordersUnreadCount: 0,
  streamCursorId: 0,
  streamConnected: false,
  streamMode: "fallback",
  streamRetryCount: 0,
  streamRetryTimerId: 0,
  streamAbortController: null,
  streamRequestTimeoutId: 0,
  streamLastUsefulAt: 0,
  storeSettingsEditing: false
};

function logRealtimeDebug(message, details) {
  if (details === undefined) {
    console.debug(`${ADMIN_REALTIME_LOG_PREFIX} ${message}`);
    return;
  }

  console.debug(`${ADMIN_REALTIME_LOG_PREFIX} ${message}`, details);
}

function readToken() {
  return window.localStorage.getItem(ADMIN_TOKEN_KEY) || "";
}

function saveToken(token) {
  window.localStorage.setItem(ADMIN_TOKEN_KEY, token);
}

function clearToken() {
  window.localStorage.removeItem(ADMIN_TOKEN_KEY);
}

function formatPrice(value) {
  return `S/ ${Number(value || 0).toFixed(2)}`;
}

function escapeHtml(value) {
  return String(value || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function setAuthState(loggedIn) {
  loginCard.classList.toggle("hidden", loggedIn);
  dashboardCard.classList.toggle("hidden", !loggedIn);
}

function resolveSectionName(sectionName) {
  const normalized = String(sectionName || "").trim().toLowerCase();

  if (!normalized) {
    return "";
  }

  const match = adminSections.find((section) => section.dataset.section === normalized);
  return match ? normalized : "";
}

function getDefaultSection() {
  return resolveSectionName(DEFAULT_ADMIN_SECTION) || adminSections[0]?.dataset.section || "";
}

function setActiveSection(sectionName, options = {}) {
  if (!adminSections.length || !adminSectionTabs.length) {
    return;
  }

  const { persist = true, updateHash = true } = options;
  const targetSection = resolveSectionName(sectionName) || getDefaultSection();

  if (!targetSection) {
    return;
  }

  adminSections.forEach((section) => {
    const isActive = section.dataset.section === targetSection;
    section.classList.toggle("is-section-hidden", !isActive);
  });

  adminSectionTabs.forEach((tab) => {
    const isActive = tab.dataset.sectionTarget === targetSection;
    tab.classList.toggle("is-active", isActive);

    if (isActive) {
      tab.setAttribute("aria-current", "page");
    } else {
      tab.removeAttribute("aria-current");
    }
  });

  if (persist) {
    window.localStorage.setItem(ADMIN_SECTION_KEY, targetSection);
  }

  if (updateHash && window.location.hash !== `#${targetSection}`) {
    window.history.replaceState(null, "", `#${targetSection}`);
  }

  if (targetSection === "pedidos") {
    resetUnreadOrdersBadge();
  }
}

function setOrdersTabStreamState(isConnected) {
  if (!ordersSectionTab) {
    return;
  }

  ordersSectionTab.classList.toggle("is-realtime-active", Boolean(isConnected));
}

function setStreamMode(mode, reason = "") {
  const normalizedMode = mode === "active" ? "active" : "fallback";

  if (adminState.streamMode === normalizedMode) {
    return;
  }

  adminState.streamMode = normalizedMode;
  adminState.streamConnected = normalizedMode === "active";
  setOrdersTabStreamState(adminState.streamConnected);

  if (ordersSectionTab) {
    ordersSectionTab.dataset.channelMode = normalizedMode;
    ordersSectionTab.title = normalizedMode === "active"
      ? "Realtime activo"
      : "Modo fallback (polling 3s)";
  }

  const reasonSuffix = reason ? ` (${reason})` : "";
  logRealtimeDebug(`canal -> ${normalizedMode}${reasonSuffix}`);
}

function markStreamUseful(eventName) {
  adminState.streamLastUsefulAt = Date.now();

  if (adminState.streamMode !== "active") {
    setStreamMode("active", `evento ${eventName}`);
  }
}

function evaluateStreamWatchdog(origin = "watchdog") {
  if (!readToken()) {
    return false;
  }

  const elapsedMs = adminState.streamLastUsefulAt ? Date.now() - adminState.streamLastUsefulAt : Number.POSITIVE_INFINITY;

  if (elapsedMs > ADMIN_STREAM_WATCHDOG_WINDOW_MS) {
    setStreamMode("fallback", `${origin}: sin heartbeat/eventos > ${ADMIN_STREAM_WATCHDOG_WINDOW_MS}ms`);
    return false;
  }

  if (adminState.streamMode !== "active") {
    setStreamMode("active", `${origin}: heartbeat vigente`);
  }

  return true;
}

function renderUnreadOrdersBadge() {
  if (!ordersUnreadBadge) {
    return;
  }

  const count = Number(adminState.ordersUnreadCount || 0);
  const safeCount = Number.isFinite(count) && count > 0 ? Math.floor(count) : 0;

  if (!safeCount) {
    ordersUnreadBadge.textContent = "0";
    ordersUnreadBadge.classList.add("hidden");
    ordersUnreadBadge.setAttribute("aria-label", "Sin pedidos nuevos sin revisar");
    return;
  }

  const displayCount = safeCount > 99 ? "99+" : String(safeCount);
  ordersUnreadBadge.textContent = displayCount;
  ordersUnreadBadge.classList.remove("hidden");
  ordersUnreadBadge.setAttribute("aria-label", `${displayCount} pedidos nuevos sin revisar`);
}

function incrementUnreadOrdersBadge(byCount = 1) {
  const parsedCount = Number(byCount);

  if (!Number.isFinite(parsedCount) || parsedCount <= 0) {
    return;
  }

  adminState.ordersUnreadCount += Math.floor(parsedCount);
  renderUnreadOrdersBadge();
}

function resetUnreadOrdersBadge() {
  if (!adminState.ordersUnreadCount) {
    renderUnreadOrdersBadge();
    return;
  }

  adminState.ordersUnreadCount = 0;
  renderUnreadOrdersBadge();
}

function getInitialSection() {
  const hashSection = resolveSectionName(window.location.hash.replace("#", ""));

  if (hashSection) {
    return hashSection;
  }

  const savedSection = resolveSectionName(window.localStorage.getItem(ADMIN_SECTION_KEY));

  if (savedSection) {
    return savedSection;
  }

  return getDefaultSection();
}

function handleSectionNavigation(event) {
  const button = event.target.closest("[data-section-target]");

  if (!button) {
    return;
  }

  setActiveSection(button.dataset.sectionTarget);
}

function handleSectionHashChange() {
  const hashSection = resolveSectionName(window.location.hash.replace("#", ""));

  if (!hashSection) {
    return;
  }

  setActiveSection(hashSection, { updateHash: false });
}

function showFeedback(node, message, kind = "success") {
  if (!node) {
    return;
  }

  node.textContent = message;
  node.classList.remove("hidden", "is-error", "is-success");
  node.classList.add(kind === "error" ? "is-error" : "is-success");
}

function clearFeedback(node) {
  if (!node) {
    return;
  }

  node.textContent = "";
  node.classList.add("hidden");
  node.classList.remove("is-error", "is-success");
}

function hideRealtimeNotice() {
  if (!adminRealtimeNotice) {
    return;
  }

  window.clearTimeout(adminState.noticeHideTimerId);
  adminState.noticeHideTimerId = 0;
  adminRealtimeNotice.classList.remove("is-visible");
  adminRealtimeNotice.classList.add("hidden");

  if (adminRealtimeNoticeText) {
    adminRealtimeNoticeText.textContent = "";
  }
}

function showRealtimeNotice(message) {
  if (!adminRealtimeNotice || !adminRealtimeNoticeText) {
    return;
  }

  adminRealtimeNoticeText.textContent = message;
  adminRealtimeNotice.classList.remove("hidden");

  window.requestAnimationFrame(() => {
    adminRealtimeNotice.classList.add("is-visible");
  });

  window.clearTimeout(adminState.noticeHideTimerId);
  adminState.noticeHideTimerId = window.setTimeout(() => {
    hideRealtimeNotice();
  }, ADMIN_NOTICE_DURATION_MS);
}

function resetRealtimeOrderSnapshot() {
  adminState.knownOrderKeys = new Set();
  adminState.hasOrderSnapshot = false;
  adminState.streamCursorId = 0;
  adminState.streamLastUsefulAt = 0;
  setStreamMode("fallback", "snapshot reset");
}

function getOrderFingerprint(order) {
  const id = Number(order?.id);
  const code = String(order?.order_code || "").trim();
  const createdAt = String(order?.created_at || "").trim();

  if (Number.isInteger(id) && id > 0) {
    return `id:${id}|code:${code}|created:${createdAt}`;
  }

  if (code || createdAt) {
    return `code:${code}|created:${createdAt}`;
  }

  return "";
}

function resolveOrderNumericId(order) {
  const parsedId = Number(order?.id);

  if (!Number.isInteger(parsedId) || parsedId <= 0) {
    return 0;
  }

  return parsedId;
}

function updateStreamCursorFromOrders(orders) {
  if (!Array.isArray(orders) || !orders.length) {
    return;
  }

  const highestId = orders.reduce((maxId, order) => {
    const currentId = resolveOrderNumericId(order);
    return currentId > maxId ? currentId : maxId;
  }, 0);

  if (highestId > adminState.streamCursorId) {
    adminState.streamCursorId = highestId;
  }
}

function detectNewOrders(orders) {
  const currentFingerprints = new Set();
  const newOrders = [];

  orders.forEach((order) => {
    const fingerprint = getOrderFingerprint(order);

    if (!fingerprint) {
      return;
    }

    currentFingerprints.add(fingerprint);

    if (adminState.hasOrderSnapshot && !adminState.knownOrderKeys.has(fingerprint)) {
      newOrders.push(order);
    }
  });

  adminState.knownOrderKeys = currentFingerprints;

  if (!adminState.hasOrderSnapshot) {
    adminState.hasOrderSnapshot = true;
    return [];
  }

  return newOrders;
}

async function playRealtimeNotificationSound() {
  const AudioContextCtor = window.AudioContext || window.webkitAudioContext;

  if (!AudioContextCtor) {
    return false;
  }

  if (!adminState.notificationAudioContext) {
    adminState.notificationAudioContext = new AudioContextCtor();
  }

  const audioContext = adminState.notificationAudioContext;

  if (audioContext.state === "suspended") {
    await audioContext.resume().catch(() => undefined);
  }

  if (audioContext.state !== "running") {
    return false;
  }

  const now = audioContext.currentTime;
  const gain = audioContext.createGain();
  const oscillatorA = audioContext.createOscillator();
  const oscillatorB = audioContext.createOscillator();

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.12, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);

  oscillatorA.type = "sine";
  oscillatorA.frequency.setValueAtTime(880, now);
  oscillatorA.frequency.exponentialRampToValueAtTime(990, now + 0.12);
  oscillatorB.type = "triangle";
  oscillatorB.frequency.setValueAtTime(660, now + 0.03);
  oscillatorB.frequency.exponentialRampToValueAtTime(740, now + 0.16);

  oscillatorA.connect(gain);
  oscillatorB.connect(gain);
  gain.connect(audioContext.destination);

  oscillatorA.start(now);
  oscillatorB.start(now + 0.03);
  oscillatorA.stop(now + 0.2);
  oscillatorB.stop(now + 0.2);

  return true;
}

function notifyNewOrders(newOrders) {
  if (!Array.isArray(newOrders) || !newOrders.length) {
    return;
  }

  const latestOrder = newOrders[0];
  const latestCode = resolveOrderCode(latestOrder);
  const message = newOrders.length === 1
    ? `Nuevo pedido detectado: ${latestCode}.`
    : `${newOrders.length} pedidos nuevos detectados. Ultimo: ${latestCode}.`;

  showRealtimeNotice(message);

  playRealtimeNotificationSound().catch(() => undefined);
}

async function apiRequest(path, options = {}) {
  const token = readToken();
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {})
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}/${path}`, {
    ...options,
    headers
  });

  const payload = await response.json().catch(() => ({}));

  if (response.status === 401) {
    const isLoginRequest = path === "admin-login" || path.startsWith("admin-login?");

    if (!isLoginRequest) {
      clearToken();
      setAuthState(false);
      throw new Error("Sesion vencida. Inicia sesion otra vez.");
    }

    throw new Error("Credenciales invalidas");
  }

  if (!response.ok) {
    const details = Array.isArray(payload.details) ? ` (${payload.details.join("; ")})` : "";
    throw new Error((payload.error || `Error ${response.status}`) + details);
  }

  return payload;
}

function renderMetrics(metricsPayload) {
  const metrics = metricsPayload.metrics || {};
  const windowMinutes = metricsPayload.window_minutes || 30;

  const rows = [
    ["Visitas", metrics.visits || 0],
    ["Selecciones", metrics.product_select_events || 0],
    ["Add to cart", metrics.add_to_cart_events || 0],
    ["Clicks a WhatsApp", metrics.checkout_click_events || 0],
    ["Pedidos", metrics.orders || 0],
    ["Abandonos estimados", metrics.abandoned_sessions || 0],
    ["Conversion", `${Number(metrics.conversion_rate || 0).toFixed(2)}%`],
    ["Ventana abandono", `${windowMinutes} min`]
  ];

  metricsGrid.innerHTML = rows
    .map(
      ([label, value]) => `
        <article class="metric-item">
          <span>${escapeHtml(label)}</span>
          <strong>${escapeHtml(value)}</strong>
        </article>
      `
    )
    .join("");
}

function renderReports(reportsPayload) {
  const reports = reportsPayload?.reports || {};
  const ordersByDay = Array.isArray(reports.orders_by_day) ? reports.orders_by_day : [];
  const topProduct = reports.top_product || null;
  const leastProduct = reports.least_product || null;
  const bestWeekday = reports.best_weekday || null;
  const topProductByWeekday = Array.isArray(reports.top_product_by_weekday) ? reports.top_product_by_weekday : [];

  if (reportsSummaryGrid) {
    const summaryRows = [
      ["Producto mas vendido", topProduct ? `${topProduct.product_name} (${Number(topProduct.quantity || 0)})` : "Sin datos"],
      ["Producto menos vendido", leastProduct ? `${leastProduct.product_name} (${Number(leastProduct.quantity || 0)})` : "Sin datos"],
      ["Dia con mas ventas", bestWeekday ? `${bestWeekday.weekday_name} (${formatPrice(bestWeekday.total_amount)})` : "Sin datos"]
    ];

    reportsSummaryGrid.innerHTML = summaryRows
      .map(
        ([label, value]) => `
          <article class="metric-item">
            <span>${escapeHtml(label)}</span>
            <strong>${escapeHtml(value)}</strong>
          </article>
        `
      )
      .join("");
  }

  if (reportsByDayBody) {
    if (!ordersByDay.length) {
      reportsByDayBody.innerHTML = '<tr><td colspan="3">No hay suficiente data para construir este reporte.</td></tr>';
    } else {
      reportsByDayBody.innerHTML = ordersByDay
        .map((row) => {
          const day = String(row.day || "-");
          const ordersCount = Number(row.orders_count || 0);
          const totalAmount = Number(row.total_amount || 0);
          return `
            <tr>
              <td>${escapeHtml(day)}</td>
              <td>${ordersCount}</td>
              <td>${escapeHtml(formatPrice(totalAmount))}</td>
            </tr>
          `;
        })
        .join("");
    }
  }

  if (reportsWeekdayBody) {
    if (!topProductByWeekday.length) {
      reportsWeekdayBody.innerHTML = '<tr><td colspan="3">No hay suficiente data para construir este reporte.</td></tr>';
    } else {
      reportsWeekdayBody.innerHTML = topProductByWeekday
        .map((row) => `
          <tr>
            <td>${escapeHtml(String(row.weekday_name || "sin dato"))}</td>
            <td>${escapeHtml(String(row.product_name || "sin dato"))}</td>
            <td>${Number(row.quantity || 0)}</td>
          </tr>
        `)
        .join("");
    }
  }
}

function getOrderItemsCount(order) {
  const items = order?.order_payload?.items;

  if (!Array.isArray(items)) {
    return 0;
  }

  return items.reduce((total, item) => total + (Number(item?.quantity) || 0), 0);
}

function formatOrderTotal(order) {
  const payloadTotal = Number(order?.order_payload?.totals?.total_amount);

  if (Number.isFinite(payloadTotal) && payloadTotal >= 0) {
    return formatPrice(payloadTotal);
  }

  return formatPrice(order?.total_amount);
}

function formatOrderDateTime(order) {
  if (!order?.created_at) {
    return "-";
  }

  const createdAt = new Date(order.created_at);
  return Number.isNaN(createdAt.getTime()) ? "-" : createdAt.toLocaleString("es-PE");
}

function resolveOrderCustomerName(order) {
  return String(order?.customer_name || order?.order_payload?.customer_name || "-").trim() || "-";
}

function resolveOrderCustomerPhone(order) {
  return String(order?.customer_phone || order?.order_payload?.customer_phone || "-").trim() || "-";
}

function resolveOrderCode(order) {
  return String(order?.order_code || "-").trim() || "-";
}

function normalizeOrderStatus(status) {
  const normalized = String(status || "").trim();

  if (normalized === "attempted" || normalized === "popup_blocked") {
    return "nuevo";
  }

  if (ORDER_STATUSES.includes(normalized)) {
    return normalized;
  }

  return "nuevo";
}

function getAllowedOrderStatusOptions(order) {
  const currentStatus = normalizeOrderStatus(order?.status);
  const currentFlowIndex = ORDER_PROGRESS_FLOW.indexOf(currentStatus);

  if (currentStatus === "cancelado") {
    return ["cancelado"];
  }

  if (currentFlowIndex === -1) {
    return ORDER_PROGRESS_FLOW.concat("cancelado");
  }

  const forwardStatuses = ORDER_PROGRESS_FLOW.slice(currentFlowIndex);
  const canCancel = currentStatus !== "pagado";
  return canCancel ? forwardStatuses.concat("cancelado") : forwardStatuses;
}

function formatOrderAdditionals(additionals) {
  if (!Array.isArray(additionals) || !additionals.length) {
    return "Sin adicionales";
  }

  return additionals
    .map((additional) => {
      const name = String(additional?.name || "").trim();

      if (!name) {
        return "";
      }

      const price = Number(additional?.price);
      return Number.isFinite(price) ? `${name} (+${formatPrice(price)})` : name;
    })
    .filter(Boolean)
    .join(", ");
}

function renderOrderDetailRow(order) {
  const items = Array.isArray(order?.order_payload?.items) ? order.order_payload.items : [];
  const customerName = resolveOrderCustomerName(order);
  const customerPhone = resolveOrderCustomerPhone(order);

  if (!items.length) {
    return `
      <div class="order-detail-panel">
        <p class="order-detail-summary"><strong>Cliente:</strong> ${escapeHtml(customerName)} - <strong>Telefono:</strong> ${escapeHtml(customerPhone)} - <strong>Total:</strong> ${escapeHtml(formatOrderTotal(order))}</p>
        <p class="order-detail-empty">Este pedido no tiene productos cargados correctamente.</p>
      </div>
    `;
  }

  const itemsHtml = items
    .map((item, index) => {
      const itemType = String(item?.type || "food").toLowerCase();
      const quantity = Number(item?.quantity) || 0;
      const lines = itemType === "drink"
        ? [
            `Cantidad: ${quantity || "-"}`,
            `Tamano: ${String(item?.size || "-").trim() || "-"}`,
            `Estado: ${String(item?.drinkState || "-").trim() || "-"}`
          ]
        : [
            `Cantidad: ${quantity || "-"}`,
            `Cremas: ${Array.isArray(item?.sauces) && item.sauces.length ? item.sauces.join(", ") : "Sin cremas"}`,
            `Adicionales: ${formatOrderAdditionals(item?.additionals)}`,
            `Observacion: ${String(item?.notes || "").trim() || "Sin observacion"}`
          ];

      return `
        <article class="order-detail-item">
          <p class="order-detail-item-title">Item ${index + 1}: ${escapeHtml(String(item?.name || "Sin nombre"))}</p>
          <ul>
            ${lines.map((line) => `<li>${escapeHtml(line)}</li>`).join("")}
          </ul>
        </article>
      `;
    })
    .join("");

  return `
    <div class="order-detail-panel">
      <p class="order-detail-summary"><strong>Cliente:</strong> ${escapeHtml(customerName)} - <strong>Telefono:</strong> ${escapeHtml(customerPhone)} - <strong>Total:</strong> ${escapeHtml(formatOrderTotal(order))}</p>
      <div class="order-detail-items">${itemsHtml}</div>
    </div>
  `;
}

function renderOrderStatusSelect(order) {
  const currentStatus = normalizeOrderStatus(order?.status);
  const statusOptions = getAllowedOrderStatusOptions(order);

  return `
    <select data-order-status-id="${order.id}">
      ${statusOptions
        .map(
          (status) =>
            `<option value="${escapeHtml(status)}" ${status === currentStatus ? "selected" : ""}>${escapeHtml(status)}</option>`
        )
        .join("")}
    </select>
  `;
}

function setOrderDetailOpenState(orderId, shouldOpen) {
  if (!Number.isInteger(orderId) || orderId <= 0) {
    return;
  }

  const detailPanels = Array.from(document.querySelectorAll(`[data-order-detail-id="${orderId}"]`));
  const buttons = Array.from(document.querySelectorAll(`[data-toggle-order-detail-id="${orderId}"]`));

  detailPanels.forEach((panel) => {
    panel.classList.toggle("hidden", !shouldOpen);
  });

  buttons.forEach((button) => {
    button.setAttribute("aria-expanded", shouldOpen ? "true" : "false");
    button.textContent = shouldOpen ? "Ocultar detalle" : "Ver detalle";
  });
}

function syncOpenOrderDetailIdsWithOrders(orders) {
  const availableOrderIds = new Set(
    orders
      .map((order) => Number(order?.id))
      .filter((orderId) => Number.isInteger(orderId) && orderId > 0)
  );

  adminState.openOrderDetailIds.forEach((orderId) => {
    if (!availableOrderIds.has(orderId)) {
      adminState.openOrderDetailIds.delete(orderId);
    }
  });
}

function restoreOpenOrderDetails() {
  adminState.openOrderDetailIds.forEach((orderId) => {
    setOrderDetailOpenState(orderId, true);
  });
}

function renderOrdersMobile(orders) {
  if (!ordersMobileList) {
    return;
  }

  if (!orders.length) {
    adminState.openOrderDetailIds.clear();
    ordersMobileList.innerHTML = '<p class="mobile-list-empty">Aun no hay pedidos registrados.</p>';
    return;
  }

  ordersMobileList.innerHTML = orders
    .map((order) => {
      const createdAt = formatOrderDateTime(order);
      const customerName = resolveOrderCustomerName(order);
      const customerPhone = resolveOrderCustomerPhone(order);
      const orderCode = resolveOrderCode(order);
      const itemsCount = getOrderItemsCount(order);
      const detailId = `order-detail-card-${order.id}`;

      return `
        <article class="mobile-card order-mobile-card" data-order-surface-id="${order.id}">
          <div class="mobile-card-head">
            <p><strong>Hora:</strong> ${escapeHtml(createdAt)}</p>
            <p><strong>Codigo:</strong> ${escapeHtml(orderCode)}</p>
            <p><strong>Cliente:</strong> ${escapeHtml(customerName)}</p>
            <p><strong>Telefono:</strong> ${escapeHtml(customerPhone)}</p>
          </div>

          <div class="order-mobile-status">
            <label for="order-status-mobile-${order.id}">Estado</label>
            ${renderOrderStatusSelect(order).replace(
              "<select",
              `<select id=\"order-status-mobile-${order.id}\"`
            )}
          </div>

          <div class="mobile-card-meta">
            <p><strong>Total:</strong> ${escapeHtml(formatOrderTotal(order))}</p>
            <p><strong>Items:</strong> ${itemsCount}</p>
          </div>

          <div class="order-mobile-actions">
            <button type="button" class="button button-secondary" data-update-order-id="${order.id}">Guardar estado</button>
            <button type="button" class="button button-secondary" data-toggle-order-detail-id="${order.id}" aria-expanded="false" aria-controls="${detailId}">Ver detalle</button>
            <button type="button" class="button button-invoice" data-generate-invoice-id="${order.id}">Generar factura</button>
          </div>

          <div id="${detailId}" class="order-mobile-detail hidden" data-order-detail-id="${order.id}">
            ${renderOrderDetailRow(order)}
          </div>
        </article>
      `;
    })
    .join("");
}

function renderOrders(ordersPayload) {
  const orders = Array.isArray(ordersPayload.orders) ? ordersPayload.orders : [];
  updateStreamCursorFromOrders(orders);
  adminState.ordersById = new Map(
    orders
      .filter((order) => Number.isInteger(Number(order?.id)))
      .map((order) => [Number(order.id), order])
  );

  if (!orders.length) {
    adminState.openOrderDetailIds.clear();
    ordersTableBody.innerHTML = '<tr><td colspan="9">Aun no hay pedidos registrados.</td></tr>';
    renderOrdersMobile([]);
    return;
  }

  syncOpenOrderDetailIdsWithOrders(orders);

  ordersTableBody.innerHTML = orders
    .map((order) => {
      const createdAt = formatOrderDateTime(order);
      const itemsCount = getOrderItemsCount(order);
      const customerName = resolveOrderCustomerName(order);
      const customerPhone = resolveOrderCustomerPhone(order);

      const detailRowId = `order-detail-row-${order.id}`;

      return `
        <tr data-order-surface-id="${order.id}">
          <td>${escapeHtml(createdAt)}</td>
          <td>${escapeHtml(resolveOrderCode(order))}</td>
          <td>${escapeHtml(customerName)}</td>
          <td>${escapeHtml(customerPhone)}</td>
          <td>
            <div class="order-status-cell">
              ${renderOrderStatusSelect(order)}
            </div>
          </td>
          <td>${escapeHtml(formatOrderTotal(order))}</td>
          <td>${itemsCount}</td>
          <td class="order-actions-cell">
            <button type="button" class="button button-secondary" data-update-order-id="${order.id}">Guardar estado</button>
            <button type="button" class="button button-secondary" data-toggle-order-detail-id="${order.id}" aria-expanded="false" aria-controls="${detailRowId}">Ver detalle</button>
          </td>
          <td class="order-invoice-cell">
            <button type="button" class="button button-invoice" data-generate-invoice-id="${order.id}">Generar factura</button>
          </td>
        </tr>
        <tr id="${detailRowId}" class="order-detail-row hidden" data-order-detail-row-id="${order.id}" data-order-detail-id="${order.id}">
          <td colspan="9" class="order-detail-cell">${renderOrderDetailRow(order)}</td>
        </tr>
      `;
    })
    .join("");

  renderOrdersMobile(orders);
  restoreOpenOrderDetails();
}

function buildOrderItemInvoiceDetails(item) {
  const itemType = String(item?.type || "food").toLowerCase();
  const quantity = Number(item?.quantity) || 0;

  if (itemType === "drink") {
    return [
      `Cantidad: ${quantity || "-"}`,
      `Tamano: ${String(item?.size || "-").trim() || "-"}`,
      `Estado: ${String(item?.drinkState || "-").trim() || "-"}`
    ];
  }

  return [
    `Cantidad: ${quantity || "-"}`,
    `Cremas: ${Array.isArray(item?.sauces) && item.sauces.length ? item.sauces.join(", ") : "Sin cremas"}`,
    `Adicionales: ${formatOrderAdditionals(item?.additionals)}`,
    `Observacion: ${String(item?.notes || "").trim() || "Sin observacion"}`
  ];
}

function waitForDocumentAssets(documentNode, timeoutMs = 1800) {
  if (!documentNode) {
    return Promise.resolve();
  }

  const images = Array.from(documentNode.images || []);
  const imagesReady = Promise.all(
    images.map((image) => {
      if (image.complete) {
        return Promise.resolve();
      }

      return new Promise((resolve) => {
        const finish = () => {
          image.removeEventListener("load", finish);
          image.removeEventListener("error", finish);
          resolve();
        };

        image.addEventListener("load", finish, { once: true });
        image.addEventListener("error", finish, { once: true });
      });
    })
  );

  const fontsReady = documentNode.fonts?.ready?.catch?.(() => undefined) || Promise.resolve();
  const timeoutPromise = new Promise((resolve) => {
    window.setTimeout(resolve, timeoutMs);
  });

  return Promise.race([Promise.all([imagesReady, fontsReady]), timeoutPromise]);
}

function buildInvoiceHtml(order, options = {}) {
  const { autoPrint = false, closeAfterPrint = false } = options;
  const customerName = resolveOrderCustomerName(order);
  const customerPhone = resolveOrderCustomerPhone(order);
  const orderCode = resolveOrderCode(order);
  const createdAt = formatOrderDateTime(order);
  const totalText = formatOrderTotal(order);
  const logoSrc = new URL("assets/logo-perro-loco.png", window.location.href).href;
  const items = Array.isArray(order?.order_payload?.items) ? order.order_payload.items : [];

  const itemsHtml = items.length
    ? items
        .map((item, index) => {
          const itemName = String(item?.name || "Sin nombre");
          const detailLines = buildOrderItemInvoiceDetails(item)
            .map((line) => `<li>${escapeHtml(line)}</li>`)
            .join("");

          return `
            <article class="invoice-item">
              <h3>${escapeHtml(`Item ${index + 1}: ${itemName}`)}</h3>
              <ul>${detailLines}</ul>
            </article>
          `;
        })
        .join("")
    : '<p class="invoice-empty">Este pedido no tiene items validos.</p>';

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Factura ${escapeHtml(orderCode)}</title>
  <style>
    :root {
      color-scheme: light;
      --ink: #1f1a12;
      --ink-soft: #5b4f3a;
      --line: #e2d5bb;
      --surface: #fffdf8;
      --accent: #c79111;
    }

    * {
      box-sizing: border-box;
    }

    body {
      margin: 0;
      font-family: "Trebuchet MS", "Segoe UI", sans-serif;
      color: var(--ink);
      background: var(--surface);
      padding: 24px;
    }

    .invoice {
      max-width: 780px;
      margin: 0 auto;
      border: 1px solid var(--line);
      border-radius: 14px;
      padding: 20px;
      background: #ffffff;
    }

    .invoice-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      border-bottom: 2px solid var(--line);
      padding-bottom: 14px;
      margin-bottom: 14px;
    }

    .invoice-brand {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .invoice-brand img {
      width: 66px;
      height: 66px;
      object-fit: contain;
      border-radius: 12px;
    }

    .invoice-brand h1 {
      margin: 0;
      font-size: 1.35rem;
    }

    .invoice-meta {
      display: grid;
      gap: 6px;
      text-align: right;
      color: var(--ink-soft);
      font-size: 0.92rem;
    }

    .invoice-block {
      margin-bottom: 14px;
    }

    .invoice-block strong {
      display: inline-block;
      min-width: 120px;
      color: var(--ink-soft);
    }

    .invoice-items {
      display: grid;
      gap: 10px;
      margin-top: 10px;
    }

    .invoice-item {
      border: 1px solid var(--line);
      border-radius: 10px;
      padding: 10px 12px;
      background: #fffcf5;
    }

    .invoice-item h3 {
      margin: 0 0 6px;
      font-size: 1rem;
    }

    .invoice-item ul {
      margin: 0;
      padding-left: 18px;
      display: grid;
      gap: 3px;
    }

    .invoice-empty {
      margin: 8px 0 0;
      color: var(--ink-soft);
    }

    .invoice-total {
      margin-top: 16px;
      border-top: 2px solid var(--line);
      padding-top: 12px;
      font-size: 1.1rem;
      font-weight: 700;
      color: #235e36;
    }

    .invoice-note {
      margin: 14px 0 0;
      font-size: 0.9rem;
      color: var(--ink-soft);
    }

    @media print {
      body {
        padding: 0;
      }

      .invoice {
        border: none;
        border-radius: 0;
      }
    }
  </style>
</head>
<body>
  <main class="invoice">
    <header class="invoice-head">
      <div class="invoice-brand">
        <img src="${escapeHtml(logoSrc)}" alt="Logo Perro Loco">
        <h1>Perro Loco</h1>
      </div>
      <div class="invoice-meta">
        <span><strong>Codigo:</strong> ${escapeHtml(orderCode)}</span>
        <span><strong>Fecha:</strong> ${escapeHtml(createdAt)}</span>
      </div>
    </header>

    <section class="invoice-block">
      <p><strong>Cliente:</strong> ${escapeHtml(customerName)}</p>
      <p><strong>Telefono:</strong> ${escapeHtml(customerPhone)}</p>
    </section>

    <section class="invoice-block">
      <p><strong>Detalle:</strong></p>
      <div class="invoice-items">${itemsHtml}</div>
    </section>

    <footer class="invoice-total">Total: ${escapeHtml(totalText)}</footer>
    <p class="invoice-note">Para descargar en PDF: en el dialogo de impresion, elegi "Guardar como PDF".</p>
  </main>
  ${autoPrint
    ? `<script>
      (function autoPrintInvoice() {
        const waitImages = Promise.all(Array.from(document.images || []).map((image) => {
          if (image.complete) {
            return Promise.resolve();
          }

          return new Promise((resolve) => {
            const finish = () => {
              image.removeEventListener("load", finish);
              image.removeEventListener("error", finish);
              resolve();
            };

            image.addEventListener("load", finish, { once: true });
            image.addEventListener("error", finish, { once: true });
          });
        }));
        const waitFonts = document.fonts && document.fonts.ready ? document.fonts.ready.catch(() => undefined) : Promise.resolve();
        const maxWait = new Promise((resolve) => setTimeout(resolve, 1800));

        Promise.race([Promise.all([waitImages, waitFonts]), maxWait]).then(() => {
          window.focus();
          window.print();
        });

        ${closeAfterPrint ? "window.addEventListener(\"afterprint\", () => window.close(), { once: true });" : ""}
      })();
    </script>`
    : ""}
</body>
</html>`;
}

function printInvoiceWithHiddenFrame(order) {
  let frame = document.getElementById(INVOICE_PRINT_FRAME_ID);

  if (!frame) {
    frame = document.createElement("iframe");
    frame.id = INVOICE_PRINT_FRAME_ID;
    frame.setAttribute("aria-hidden", "true");
    frame.style.position = "fixed";
    frame.style.width = "0";
    frame.style.height = "0";
    frame.style.border = "0";
    frame.style.right = "0";
    frame.style.bottom = "0";
    frame.style.opacity = "0";
    document.body.appendChild(frame);
  }

  frame.onload = async () => {
    try {
      const frameDocument = frame.contentDocument;
      const frameWindow = frame.contentWindow;

      if (!frameDocument || !frameWindow) {
        throw new Error("No se pudo acceder al documento de impresion.");
      }

      await waitForDocumentAssets(frameDocument);
      frameWindow.focus();
      frameWindow.print();
      lastRefreshText.textContent = "Factura lista. En el dialogo, elegi Guardar como PDF.";
    } catch (error) {
      lastRefreshText.textContent = "No se pudo imprimir la factura desde el fallback.";
    }
  };

  frame.srcdoc = buildInvoiceHtml(order, { autoPrint: false, closeAfterPrint: false });
}

function handleGenerateInvoice(event) {
  const button = event.target.closest("[data-generate-invoice-id]");

  if (!button) {
    return;
  }

  const orderId = Number(button.dataset.generateInvoiceId);

  if (!Number.isInteger(orderId)) {
    lastRefreshText.textContent = "ID de pedido invalido para factura.";
    return;
  }

  const order = adminState.ordersById.get(orderId);

  if (!order) {
    lastRefreshText.textContent = `No se encontro el pedido ${orderId} para facturar.`;
    return;
  }

  const invoiceWindow = window.open("", "_blank");
  const invoiceHtml = buildInvoiceHtml(order, { autoPrint: true, closeAfterPrint: true });

  if (!invoiceWindow) {
    printInvoiceWithHiddenFrame(order);
    return;
  }

  try {
    invoiceWindow.document.open();
    invoiceWindow.document.write(invoiceHtml);
    invoiceWindow.document.close();
    lastRefreshText.textContent = "Factura abierta. Usa Guardar como PDF en el dialogo de impresion.";
  } catch (error) {
    try {
      invoiceWindow.close();
    } catch (_) {
      // noop
    }

    printInvoiceWithHiddenFrame(order);
  }
}

function renderProducts(productsPayload) {
  const products = Array.isArray(productsPayload.products) ? productsPayload.products : [];
  adminState.productsById = new Map(
    products
      .filter((product) => Number.isInteger(Number(product?.db_id)))
      .map((product) => [Number(product.db_id), product])
  );

  if (!products.length) {
    productsTableBody.innerHTML = '<tr><td colspan="6">Aun no hay productos cargados.</td></tr>';
    if (productsMobileList) {
      productsMobileList.innerHTML = '<p class="mobile-list-empty">Aun no hay productos cargados.</p>';
    }
    return;
  }

  productsTableBody.innerHTML = products
    .map(
      (product) => `
        <tr>
          <td>${escapeHtml(product.name)}</td>
          <td>${escapeHtml(product.category)}</td>
          <td>${escapeHtml(product.type)}</td>
          <td>${escapeHtml(formatPrice(product.price))}</td>
          <td>
            <span class="availability-pill ${product.is_available === false ? "is-off" : "is-on"}">
              ${product.is_available === false ? "No disponible" : "Disponible"}
            </span>
          </td>
          <td>
            <button type="button" class="button button-secondary" data-toggle-product-id="${product.db_id}" data-toggle-product-availability="${product.is_available === false ? "off" : "on"}">
              ${product.is_available === false ? "Habilitar" : "Deshabilitar"}
            </button>
            <button type="button" class="button button-secondary" data-edit-product-id="${product.db_id}">Editar</button>
            <button type="button" class="button button-secondary" data-delete-product-id="${product.db_id}">Eliminar</button>
          </td>
        </tr>
      `
    )
    .join("");

  if (!productsMobileList) {
    return;
  }

  productsMobileList.innerHTML = products
    .map(
      (product) => `
        <article class="mobile-card product-mobile-card">
          <div class="mobile-card-head">
            <p><strong>Nombre:</strong> ${escapeHtml(product.name)}</p>
            <p><strong>Categoria:</strong> ${escapeHtml(product.category)}</p>
            <p><strong>Tipo:</strong> ${escapeHtml(product.type)}</p>
          </div>

          <div class="mobile-card-meta">
            <p><strong>Precio:</strong> ${escapeHtml(formatPrice(product.price))}</p>
            <p>
              <span class="availability-pill ${product.is_available === false ? "is-off" : "is-on"}">
                ${product.is_available === false ? "No disponible" : "Disponible"}
              </span>
            </p>
          </div>

          <div class="product-mobile-actions">
            <button type="button" class="button button-secondary" data-toggle-product-id="${product.db_id}" data-toggle-product-availability="${product.is_available === false ? "off" : "on"}">
              ${product.is_available === false ? "Habilitar" : "Deshabilitar"}
            </button>
            <button type="button" class="button button-secondary" data-edit-product-id="${product.db_id}">Editar</button>
            <button type="button" class="button button-secondary" data-delete-product-id="${product.db_id}">Eliminar</button>
          </div>
        </article>
      `
    )
    .join("");
}

function toCsv(values) {
  return Array.isArray(values) ? values.filter(Boolean).join(", ") : "";
}

function setProductFormMode(mode, product = null) {
  const isEdit = mode === "edit" && product;
  adminState.editingProductId = isEdit ? Number(product.db_id) : null;
  productFormTitle.textContent = isEdit ? `Editar producto #${product.db_id}` : "Agregar producto";
  saveProductButton.textContent = isEdit ? "Guardar cambios" : "Agregar producto";
  cancelEditProductButton.classList.toggle("hidden", !isEdit);

  if (isEdit) {
    productFormAdmin.elements.name.value = product.name || "";
    productCategory.value = product.category || "hamburguesas";
    productType.value = product.type || "food";
    productFormAdmin.elements.price.value = Number(product.price || 0).toFixed(2);
    productFormAdmin.elements.description.value = product.description || "";
    productFormAdmin.elements.sizes.value = toCsv(product.sizes);
    productFormAdmin.elements.ingredients.value = toCsv(product.ingredients);
    productIsAvailable.checked = product.is_available !== false;
    return;
  }

  productFormAdmin.reset();
  productCategory.value = "hamburguesas";
  productType.value = "food";
  productIsAvailable.checked = true;
}

function renderStoreSettings(payload) {
  const settings = payload?.settings || {};
  storeOpenToggle.checked = Boolean(settings.store_open);
  storeClosedMessage.value = String(settings.store_closed_message || "");
}

function isStoreSettingsEditorTarget(target) {
  return target === storeClosedMessage || target === storeOpenToggle;
}

function setStoreSettingsEditing(isEditing, reason = "") {
  const nextValue = Boolean(isEditing);

  if (adminState.storeSettingsEditing === nextValue) {
    return;
  }

  adminState.storeSettingsEditing = nextValue;
  const reasonSuffix = reason ? ` (${reason})` : "";
  logRealtimeDebug(`store settings ${nextValue ? "lock" : "unlock"}${reasonSuffix}`);
}

function shouldSkipStoreSettingsAutoRender(source) {
  return source !== "manual" && adminState.storeSettingsEditing;
}

function handleStoreSettingsFocusIn(event) {
  if (!isStoreSettingsEditorTarget(event.target)) {
    return;
  }

  setStoreSettingsEditing(true, "focusin");
}

function handleStoreSettingsFocusOut(event) {
  if (!isStoreSettingsEditorTarget(event.target)) {
    return;
  }

  const nextTarget = event.relatedTarget;

  if (isStoreSettingsEditorTarget(nextTarget)) {
    return;
  }

  setStoreSettingsEditing(false, "focusout");
}

async function refreshDashboard(options = {}) {
  const { source = "manual", silentError = false, skipNewOrderDetection = false } = options;

  if (adminState.refreshPromise) {
    return adminState.refreshPromise;
  }

  const shouldDisableRefreshButton = source === "manual";

  if (shouldDisableRefreshButton) {
    refreshButton.disabled = true;
  }

  adminState.refreshPromise = (async () => {
    try {
      const limit = Number(ordersLimit.value || 50);
      const [metricsPayload, ordersPayload, productsPayload, storeSettingsPayload, reportsPayload] = await Promise.all([
        apiRequest("admin-metrics", { method: "GET" }),
        apiRequest(`admin-orders?limit=${limit}`, { method: "GET" }),
        apiRequest("admin-products", { method: "GET" }),
        apiRequest("admin-store-settings", { method: "GET" }),
        apiRequest("admin-reports", { method: "GET" })
      ]);

      const orders = Array.isArray(ordersPayload?.orders) ? ordersPayload.orders : [];
      const detectedNewOrders = detectNewOrders(orders);
      const newOrders = skipNewOrderDetection ? [] : detectedNewOrders;

      renderMetrics(metricsPayload);
      renderOrders(ordersPayload);
      renderProducts(productsPayload);
      if (!shouldSkipStoreSettingsAutoRender(source)) {
        renderStoreSettings(storeSettingsPayload);
      } else {
        logRealtimeDebug("store settings render skipped: user editing", { source });
      }
      renderReports(reportsPayload);
      lastRefreshText.textContent = `Actualizado: ${new Date().toLocaleString("es-PE")}`;

      if (source !== "initial" && !skipNewOrderDetection) {
        notifyNewOrders(newOrders);
      }
    } catch (error) {
      if (!silentError) {
        lastRefreshText.textContent = error.message;
      }

      throw error;
    } finally {
      if (shouldDisableRefreshButton) {
        refreshButton.disabled = false;
      }

      adminState.refreshPromise = null;
    }
  })();

  return adminState.refreshPromise;
}

function getAutoRefreshIntervalMs() {
  return ADMIN_FALLBACK_POLL_MS;
}

function isDashboardVisible() {
  return !dashboardCard.classList.contains("hidden");
}

function updateOrderStatusEditingCount() {
  adminState.orderStatusEditingCount = adminState.orderStatusEditingOrderIds.size;
}

function getOrderStatusSelectFromTarget(target) {
  if (!(target instanceof Element)) {
    return null;
  }

  return target.closest("[data-order-status-id]");
}

function markOrderStatusEditing(select) {
  const orderId = Number(select?.dataset.orderStatusId);

  if (!Number.isInteger(orderId)) {
    return;
  }

  const hadOrderId = adminState.orderStatusEditingOrderIds.has(orderId);
  adminState.orderStatusEditingOrderIds.add(orderId);

  if (!hadOrderId) {
    adminState.orderStatusEditingStartedAtByOrderId.set(orderId, Date.now());
  }

  updateOrderStatusEditingCount();

  if (!hadOrderId) {
    logRealtimeDebug("auto-refresh paused: estado en edicion", {
      orderId,
      activeEditors: adminState.orderStatusEditingCount
    });
  }
}

function unmarkOrderStatusEditing(select) {
  const orderId = Number(select?.dataset.orderStatusId);

  if (!Number.isInteger(orderId)) {
    return;
  }

  const wasEditing = adminState.orderStatusEditingOrderIds.delete(orderId);
  adminState.orderStatusEditingStartedAtByOrderId.delete(orderId);
  updateOrderStatusEditingCount();

  if (wasEditing) {
    logRealtimeDebug("auto-refresh resumed: estado sin foco", {
      orderId,
      activeEditors: adminState.orderStatusEditingCount
    });
  }
}

function clearOrderStatusEditing(orderId) {
  if (Number.isInteger(orderId)) {
    const hadOrderId = adminState.orderStatusEditingOrderIds.delete(orderId);
    adminState.orderStatusEditingStartedAtByOrderId.delete(orderId);
    updateOrderStatusEditingCount();

    if (hadOrderId) {
      logRealtimeDebug("auto-refresh resumed: estado guardado", {
        orderId,
        activeEditors: adminState.orderStatusEditingCount
      });
    }

    return;
  }

  if (!adminState.orderStatusEditingOrderIds.size) {
    return;
  }

  adminState.orderStatusEditingOrderIds.clear();
  adminState.orderStatusEditingStartedAtByOrderId.clear();
  updateOrderStatusEditingCount();
  logRealtimeDebug("auto-refresh resumed: estado de edicion limpiado");
}

function isOrderStatusEditing() {
  return adminState.orderStatusEditingCount > 0;
}

function releaseStaleOrderStatusEditingLocks(now = Date.now()) {
  if (!isOrderStatusEditing()) {
    return;
  }

  const staleOrderIds = [];

  adminState.orderStatusEditingStartedAtByOrderId.forEach((startedAt, orderId) => {
    if (!Number.isFinite(startedAt)) {
      staleOrderIds.push(orderId);
      return;
    }

    if (now - startedAt >= ADMIN_STATUS_EDIT_AUTO_RELEASE_MS) {
      staleOrderIds.push(orderId);
    }
  });

  if (!staleOrderIds.length) {
    return;
  }

  staleOrderIds.forEach((orderId) => {
    adminState.orderStatusEditingOrderIds.delete(orderId);
    adminState.orderStatusEditingStartedAtByOrderId.delete(orderId);
  });

  updateOrderStatusEditingCount();
  logRealtimeDebug("auto-refresh forced resume: timeout de edicion", {
    staleOrderIds,
    timeoutMs: ADMIN_STATUS_EDIT_AUTO_RELEASE_MS,
    activeEditors: adminState.orderStatusEditingCount
  });
}

function handleOrderStatusFocusIn(event) {
  const select = getOrderStatusSelectFromTarget(event.target);

  if (!select) {
    return;
  }

  markOrderStatusEditing(select);
}

function handleOrderStatusFocusOut(event) {
  const select = getOrderStatusSelectFromTarget(event.target);

  if (!select) {
    return;
  }

  unmarkOrderStatusEditing(select);
}

async function runAutoRefreshTick() {
  if (!adminState.autoRefreshActive) {
    return;
  }

  const hasToken = Boolean(readToken());
  const dashboardVisible = isDashboardVisible();

  logRealtimeDebug("auto-refresh tick", {
    hasToken,
    dashboardVisible,
    refreshInFlight: Boolean(adminState.refreshPromise),
    orderStatusEditing: isOrderStatusEditing()
  });

  if (!hasToken) {
    logRealtimeDebug("auto-refresh stop: sin token");
    stopAutoRefresh();
    return;
  }

  if (!dashboardVisible) {
    logRealtimeDebug("auto-refresh skip: dashboard oculto");
    return;
  }

  releaseStaleOrderStatusEditingLocks();

  if (isOrderStatusEditing()) {
    logRealtimeDebug("auto-refresh skip: estado en edicion", {
      activeEditors: adminState.orderStatusEditingCount
    });
    return;
  }

  if (adminState.refreshPromise) {
    logRealtimeDebug("auto-refresh skip: refresh en curso");
    return;
  }

  evaluateStreamWatchdog("poll");

  try {
    await refreshDashboard({ source: "poll", silentError: true });
    logRealtimeDebug("auto-refresh ok");
  } catch (error) {
    logRealtimeDebug("auto-refresh error", {
      message: error?.message || "Error desconocido"
    });
  }
}

function stopAdminStream() {
  if (adminState.streamRetryTimerId) {
    window.clearTimeout(adminState.streamRetryTimerId);
    adminState.streamRetryTimerId = 0;
  }

  if (adminState.streamRequestTimeoutId) {
    window.clearTimeout(adminState.streamRequestTimeoutId);
    adminState.streamRequestTimeoutId = 0;
  }

  if (adminState.streamAbortController) {
    adminState.streamAbortController.abort();
    adminState.streamAbortController = null;
  }

  adminState.streamConnected = false;
  adminState.streamRetryCount = 0;
  adminState.streamLastUsefulAt = 0;
  setStreamMode("fallback", "stream detenido");
}

function parseSseEnvelope(rawSseText) {
  const events = [];
  const lines = String(rawSseText || "").split(/\r?\n/);
  let eventName = "message";
  let dataLines = [];

  const flush = () => {
    if (!dataLines.length) {
      eventName = "message";
      return;
    }

    const data = dataLines.join("\n");
    events.push({ event: eventName || "message", data });
    eventName = "message";
    dataLines = [];
  };

  lines.forEach((line) => {
    if (!line.trim()) {
      flush();
      return;
    }

    if (line.startsWith(":")) {
      return;
    }

    if (line.startsWith("event:")) {
      eventName = line.slice(6).trim() || "message";
      return;
    }

    if (line.startsWith("data:")) {
      dataLines.push(line.slice(5).trimStart());
    }
  });

  flush();
  return events;
}

function safeParseJson(value, fallback = null) {
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

function scheduleNextAdminStreamAttempt(delayMs) {
  if (!readToken()) {
    return;
  }

  if (adminState.streamRetryTimerId) {
    window.clearTimeout(adminState.streamRetryTimerId);
  }

  adminState.streamRetryTimerId = window.setTimeout(() => {
    adminState.streamRetryTimerId = 0;
    startAdminStreamOnce();
  }, Math.max(0, Number(delayMs) || 0));
}

function computeStreamRetryDelayMs() {
  const exponential = ADMIN_STREAM_RETRY_BASE_MS * (2 ** adminState.streamRetryCount);
  const bounded = Math.min(ADMIN_STREAM_RETRY_MAX_MS, exponential);
  const jitter = Math.floor(Math.random() * 500);
  return bounded + jitter;
}

function notifyFromStreamPayload(streamPayload) {
  const newOrders = Array.isArray(streamPayload?.orders) ? streamPayload.orders : [];
  const totalNew = Number(streamPayload?.count || newOrders.length || 0);

  if (!Number.isFinite(totalNew) || totalNew <= 0) {
    return;
  }

  incrementUnreadOrdersBadge(totalNew);
  notifyNewOrders(newOrders);
}

function updateCursorFromStreamPayload(streamPayload) {
  const latestFromPayload = Number(streamPayload?.latest_order_id || 0);

  if (Number.isInteger(latestFromPayload) && latestFromPayload > adminState.streamCursorId) {
    adminState.streamCursorId = latestFromPayload;
  }

  const payloadOrders = Array.isArray(streamPayload?.orders) ? streamPayload.orders : [];
  updateStreamCursorFromOrders(payloadOrders);
}

async function handleAdminStreamEvents(rawSseText) {
  const events = parseSseEnvelope(rawSseText);
  let sawNewOrders = false;
  let sawUsefulSignal = false;

  events.forEach((envelope) => {
    const payload = safeParseJson(envelope.data, {});

    if (envelope.event === "new-orders") {
      sawNewOrders = true;
      sawUsefulSignal = true;
      markStreamUseful(envelope.event);
      updateCursorFromStreamPayload(payload);
      notifyFromStreamPayload(payload);
      return;
    }

    if (envelope.event === "heartbeat") {
      sawUsefulSignal = true;
      markStreamUseful(envelope.event);
      updateCursorFromStreamPayload(payload);
    }
  });

  if (sawNewOrders) {
    await refreshDashboard({ source: "stream", silentError: true, skipNewOrderDetection: true });
  }

  return { sawNewOrders, sawUsefulSignal };
}

async function startAdminStreamOnce() {
  const token = readToken();

  if (!token) {
    stopAdminStream();
    return;
  }

  adminState.streamAbortController = new AbortController();
  const signal = adminState.streamAbortController.signal;

  adminState.streamRequestTimeoutId = window.setTimeout(() => {
    adminState.streamAbortController?.abort();
  }, ADMIN_STREAM_REQUEST_TIMEOUT_MS);

  try {
    const streamUrl = new URL(`${API_BASE}/admin-stream`, window.location.origin);
    streamUrl.searchParams.set("cursor", String(adminState.streamCursorId || 0));
    streamUrl.searchParams.set("wait_ms", String(ADMIN_STREAM_WAIT_MS));
    const response = await fetch(streamUrl.toString(), {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "text/event-stream"
      },
      cache: "no-store",
      signal
    });

    if (response.status === 401) {
      throw new Error("Sesion vencida. Inicia sesion otra vez.");
    }

    if (!response.ok) {
      throw new Error(`Stream admin no disponible (${response.status}).`);
    }

    const payloadText = await response.text();
    const streamResult = await handleAdminStreamEvents(payloadText);
    const isUseful = Boolean(streamResult?.sawUsefulSignal);

    if (isUseful) {
      adminState.streamRetryCount = 0;
      evaluateStreamWatchdog("stream-response");
    } else {
      logRealtimeDebug("stream response sin heartbeat/new-orders util");
      evaluateStreamWatchdog("stream-empty");
    }

    scheduleNextAdminStreamAttempt(250);
  } catch (error) {
    const isAbortError = error?.name === "AbortError";

    if (!isAbortError && error?.message === "Sesion vencida. Inicia sesion otra vez.") {
      stopAdminStream();
      stopAutoRefresh();
      resetRealtimeOrderSnapshot();
      resetUnreadOrdersBadge();
      hideRealtimeNotice();
      clearToken();
      setAuthState(false);
      lastRefreshText.textContent = error.message;
      return;
    }

    setStreamMode("fallback", isAbortError ? "stream timeout/abort" : "stream error");
    adminState.streamRetryCount += 1;
    scheduleNextAdminStreamAttempt(computeStreamRetryDelayMs());
  } finally {
    if (adminState.streamRequestTimeoutId) {
      window.clearTimeout(adminState.streamRequestTimeoutId);
      adminState.streamRequestTimeoutId = 0;
    }

    adminState.streamAbortController = null;
  }
}

function startAdminStream() {
  stopAdminStream();
  setStreamMode("fallback", "stream iniciando");
  scheduleNextAdminStreamAttempt(50);
}

function stopAutoRefresh() {
  adminState.autoRefreshActive = false;

  if (adminState.autoRefreshTimerId) {
    window.clearInterval(adminState.autoRefreshTimerId);
    adminState.autoRefreshTimerId = 0;
  }

  clearOrderStatusEditing();
  setStoreSettingsEditing(false, "auto-refresh stop");

  logRealtimeDebug("auto-refresh detenido");
}

function startAutoRefresh() {
  stopAutoRefresh();

  if (!readToken()) {
    logRealtimeDebug("auto-refresh no inicia: sin token");
    return;
  }

  adminState.autoRefreshActive = true;
  const intervalMs = getAutoRefreshIntervalMs();

  adminState.autoRefreshTimerId = window.setInterval(() => {
    runAutoRefreshTick().catch(() => undefined);
  }, intervalMs);

  logRealtimeDebug(`auto-refresh iniciado cada ${intervalMs}ms`);
}

async function handleLogin(event) {
  event.preventDefault();
  loginError.classList.add("hidden");

  const formData = new FormData(loginForm);
  const username = String(formData.get("username") || "").trim();
  const password = String(formData.get("password") || "");

  try {
    const payload = await apiRequest("admin-login", {
      method: "POST",
      body: JSON.stringify({ username, password })
    });

    saveToken(payload.token);
    resetRealtimeOrderSnapshot();
    resetUnreadOrdersBadge();
    hideRealtimeNotice();
    setAuthState(true);
    await refreshDashboard({ source: "initial" });
    startAdminStream();
    startAutoRefresh();
  } catch (error) {
    loginError.textContent = error.message;
    loginError.classList.remove("hidden");
  }
}

function handleLogout() {
  stopAdminStream();
  stopAutoRefresh();
  resetRealtimeOrderSnapshot();
  resetUnreadOrdersBadge();
  hideRealtimeNotice();
  clearToken();
  setAuthState(false);
}

function splitCsvList(value) {
  return String(value || "")
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);
}

async function handleStoreSettingsSubmit(event) {
  event.preventDefault();
  setStoreSettingsEditing(false, "submit");
  clearFeedback(storeSettingsFeedback);
  saveStoreSettingsButton.disabled = true;

  try {
    const payload = await apiRequest("admin-store-settings", {
      method: "PUT",
      body: JSON.stringify({
        store_open: Boolean(storeOpenToggle.checked),
        store_closed_message: String(storeClosedMessage.value || "").trim()
      })
    });

    renderStoreSettings(payload);
    await refreshDashboard({ source: "manual", skipNewOrderDetection: true });
    showFeedback(storeSettingsFeedback, "Estado de tienda actualizado.", "success");
  } catch (error) {
    showFeedback(storeSettingsFeedback, error.message, "error");
  } finally {
    saveStoreSettingsButton.disabled = false;
  }
}

function syncTypeForCategory() {
  if (productCategory.value === "bebidas") {
    productType.value = "drink";
  } else if (productType.value === "drink") {
    productType.value = "food";
  }
}

async function handleProductSubmit(event) {
  event.preventDefault();
  clearFeedback(productFormFeedback);
  saveProductButton.disabled = true;

  try {
    const formData = new FormData(productFormAdmin);
    const body = {
      name: String(formData.get("name") || "").trim(),
      category: String(formData.get("category") || "").trim(),
      type: String(formData.get("type") || "").trim(),
      price: Number(formData.get("price") || 0),
      description: String(formData.get("description") || "").trim(),
      sizes: splitCsvList(formData.get("sizes")),
      ingredients: splitCsvList(formData.get("ingredients")),
      is_available: formData.get("is_available") === "on"
    };

    if (!body.name || !body.category || !body.type || !Number.isFinite(body.price) || body.price <= 0) {
      throw new Error("Completa los campos obligatorios: nombre, categoria, tipo y precio.");
    }

    const isEditing = Number.isInteger(adminState.editingProductId) && adminState.editingProductId > 0;
    const path = isEditing ? `admin-products?id=${adminState.editingProductId}` : "admin-products";
    const method = isEditing ? "PATCH" : "POST";

    await apiRequest(path, {
      method,
      body: JSON.stringify(body)
    });

    setProductFormMode("create");
    await refreshDashboard();
    showFeedback(productFormFeedback, isEditing ? "Producto actualizado correctamente." : "Producto agregado correctamente.", "success");
  } catch (error) {
    showFeedback(productFormFeedback, error.message, "error");
  } finally {
    saveProductButton.disabled = false;
  }
}

async function handleDeleteProduct(event) {
  const button = event.target.closest("[data-delete-product-id]");

  if (!button) {
    return;
  }

  const productId = Number(button.dataset.deleteProductId);

  if (!Number.isInteger(productId)) {
    showFeedback(productFormFeedback, "ID de producto invalido.", "error");
    return;
  }

  const shouldDelete = window.confirm("Vas a eliminar este producto. Queres continuar?");

  if (!shouldDelete) {
    return;
  }

  button.disabled = true;
  clearFeedback(productFormFeedback);

  try {
    await apiRequest(`admin-products?id=${productId}`, { method: "DELETE" });

    if (adminState.editingProductId === productId) {
      setProductFormMode("create");
    }

    await refreshDashboard();
    showFeedback(productFormFeedback, "Producto eliminado.", "success");
  } catch (error) {
    showFeedback(productFormFeedback, error.message, "error");
    button.disabled = false;
  }
}

function handleEditProduct(event) {
  const button = event.target.closest("[data-edit-product-id]");

  if (!button) {
    return;
  }

  const productId = Number(button.dataset.editProductId);
  const product = adminState.productsById.get(productId);

  if (!product) {
    showFeedback(productFormFeedback, "No se encontro el producto para editar.", "error");
    return;
  }

  clearFeedback(productFormFeedback);
  setProductFormMode("edit", product);
  productFormAdmin.scrollIntoView({ behavior: "smooth", block: "start" });
}

function handleCancelEditProduct() {
  clearFeedback(productFormFeedback);
  setProductFormMode("create");
}

async function handleToggleAvailability(event) {
  const button = event.target.closest("[data-toggle-product-id]");

  if (!button) {
    return;
  }

  const productId = Number(button.dataset.toggleProductId);
  const currentAvailability = button.dataset.toggleProductAvailability === "on";

  if (!Number.isInteger(productId)) {
    showFeedback(productFormFeedback, "ID de producto invalido.", "error");
    return;
  }

  button.disabled = true;
  clearFeedback(productFormFeedback);

  try {
    await apiRequest("admin-products", {
      method: "PUT",
      body: JSON.stringify({
        id: productId,
        is_available: !currentAvailability
      })
    });

    await refreshDashboard();
    showFeedback(productFormFeedback, "Disponibilidad actualizada.", "success");
  } catch (error) {
    showFeedback(productFormFeedback, error.message, "error");
    button.disabled = false;
  }
}

async function handleOrderStatusUpdate(event) {
  const button = event.target.closest("[data-update-order-id]");

  if (!button) {
    return;
  }

  const orderId = Number(button.dataset.updateOrderId);

  if (!Number.isInteger(orderId)) {
    lastRefreshText.textContent = "ID de pedido invalido.";
    return;
  }

  const surface = button.closest(`[data-order-surface-id="${orderId}"]`);
  const select = surface?.querySelector(`[data-order-status-id="${orderId}"]`) || document.querySelector(`[data-order-status-id="${orderId}"]`);
  const nextStatus = String(select?.value || "").trim();

  if (!nextStatus) {
    lastRefreshText.textContent = "Selecciona un estado valido.";
    return;
  }

  markOrderStatusEditing(select);

  button.disabled = true;

  try {
    await apiRequest("admin-orders", {
      method: "PUT",
      body: JSON.stringify({
        id: orderId,
        status: nextStatus
      })
    });
    await refreshDashboard();
    lastRefreshText.textContent = `Pedido ${orderId} actualizado a ${nextStatus}.`;
  } catch (error) {
    lastRefreshText.textContent = error.message;
    button.disabled = false;
  } finally {
    clearOrderStatusEditing(orderId);
  }
}

function handleOrderDetailToggle(event) {
  const button = event.target.closest("[data-toggle-order-detail-id]");

  if (!button) {
    return;
  }

  const orderId = Number(button.dataset.toggleOrderDetailId);

  if (!Number.isInteger(orderId)) {
    return;
  }

  const hasDetailPanels = document.querySelector(`[data-order-detail-id="${orderId}"]`);

  if (!hasDetailPanels) {
    return;
  }

  const shouldOpen = !adminState.openOrderDetailIds.has(orderId);

  if (shouldOpen) {
    adminState.openOrderDetailIds.add(orderId);
  } else {
    adminState.openOrderDetailIds.delete(orderId);
  }

  setOrderDetailOpenState(orderId, shouldOpen);
  logRealtimeDebug("detalle toggle", {
    orderId,
    isOpen: shouldOpen,
    trackedOpenDetails: adminState.openOrderDetailIds.size
  });
}

function initialize() {
  loginForm.addEventListener("submit", handleLogin);
  refreshButton.addEventListener("click", () => {
    resetUnreadOrdersBadge();
    refreshDashboard({ source: "manual" }).catch(() => undefined);
  });
  ordersLimit.addEventListener("change", () => {
    resetUnreadOrdersBadge();
    refreshDashboard({ source: "manual" }).catch(() => undefined);
  });
  logoutButton.addEventListener("click", handleLogout);
  storeSettingsForm.addEventListener("submit", handleStoreSettingsSubmit);
  storeSettingsForm.addEventListener("focusin", handleStoreSettingsFocusIn);
  storeSettingsForm.addEventListener("focusout", handleStoreSettingsFocusOut);
  productFormAdmin.addEventListener("submit", handleProductSubmit);
  productsTableBody.addEventListener("click", handleDeleteProduct);
  productsTableBody.addEventListener("click", handleToggleAvailability);
  productsTableBody.addEventListener("click", handleEditProduct);
  productsMobileList?.addEventListener("click", handleDeleteProduct);
  productsMobileList?.addEventListener("click", handleToggleAvailability);
  productsMobileList?.addEventListener("click", handleEditProduct);
  cancelEditProductButton.addEventListener("click", handleCancelEditProduct);
  ordersTableBody.addEventListener("click", handleOrderStatusUpdate);
  ordersTableBody.addEventListener("focusin", handleOrderStatusFocusIn);
  ordersTableBody.addEventListener("focusout", handleOrderStatusFocusOut);
  ordersTableBody.addEventListener("click", handleOrderDetailToggle);
  ordersTableBody.addEventListener("click", handleGenerateInvoice);
  ordersMobileList?.addEventListener("click", handleOrderStatusUpdate);
  ordersMobileList?.addEventListener("focusin", handleOrderStatusFocusIn);
  ordersMobileList?.addEventListener("focusout", handleOrderStatusFocusOut);
  ordersMobileList?.addEventListener("click", handleOrderDetailToggle);
  ordersMobileList?.addEventListener("click", handleGenerateInvoice);
  productCategory.addEventListener("change", syncTypeForCategory);
  productType.addEventListener("change", syncTypeForCategory);

  if (adminSectionNav) {
    adminSectionNav.addEventListener("click", handleSectionNavigation);
  }

  window.addEventListener("hashchange", handleSectionHashChange);
  setActiveSection(getInitialSection());
  renderUnreadOrdersBadge();
  setStreamMode("fallback", "init");

  setProductFormMode("create");

  if (readToken()) {
    setAuthState(true);
    resetRealtimeOrderSnapshot();
    resetUnreadOrdersBadge();
    refreshDashboard({ source: "initial" })
      .then(() => {
        startAdminStream();
        startAutoRefresh();
      })
      .catch(() => {
        stopAdminStream();
        stopAutoRefresh();
        resetRealtimeOrderSnapshot();
        resetUnreadOrdersBadge();
        hideRealtimeNotice();
        setAuthState(false);
      });
    return;
  }

  stopAdminStream();
  stopAutoRefresh();
  resetRealtimeOrderSnapshot();
  resetUnreadOrdersBadge();
  hideRealtimeNotice();
  setAuthState(false);
}

initialize();
