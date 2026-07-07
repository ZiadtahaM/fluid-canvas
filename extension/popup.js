// Fluid Canvas Extension – Popup Script
const API_BASE = "http://localhost:5000";

const els = {
  status: document.getElementById("connection-status"),
  disconnected: document.getElementById("disconnected-state"),
  capturePanel: document.getElementById("capture-panel"),
  successState: document.getElementById("success-state"),
  pageTitle: document.getElementById("page-title"),
  pageUrl: document.getElementById("page-url"),
  captureBtn: document.getElementById("capture-btn"),
  highlightBtn: document.getElementById("highlight-btn"),
  captureLabel: document.getElementById("capture-label"),
  captureSpinner: document.getElementById("capture-spinner"),
  retryBtn: document.getElementById("retry-btn"),
  openCanvasBtn: document.getElementById("open-canvas-btn"),
  successTitle: document.getElementById("success-title"),
  countText: document.getElementById("count-text"),
  modeBookmark: document.getElementById("mode-bookmark"),
  modeFulltext: document.getElementById("mode-fulltext"),
};

let captureMode = "bookmark";
let pageData = null;

// ─── Init ───
document.addEventListener("DOMContentLoaded", async () => {
  checkConnection();
  setupModeToggle();

  els.captureBtn.addEventListener("click", handleCapture);
  els.highlightBtn?.addEventListener("click", handleHighlight);
  els.retryBtn.addEventListener("click", checkConnection);
  els.openCanvasBtn.addEventListener("click", () => {
    chrome.tabs.create({ url: `${API_BASE}` });
    window.close();
  });
});

async function handleHighlight() {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    chrome.tabs.sendMessage(tabs[0].id, { action: "startHighlightMode" });
    window.close();
  });
}

// ─── Connection Check ───
async function checkConnection() {
  els.status.className = "status-dot checking";

  try {
    const res = await fetch(`${API_BASE}/api/status`, {
      signal: AbortSignal.timeout(3000),
    });
    const data = await res.json();

    if (data.status === "ok") {
      showConnected();
      loadPageInfo();
      loadNodeCount();
    } else {
      showDisconnected();
    }
  } catch {
    showDisconnected();
  }
}

function showConnected() {
  els.status.className = "status-dot connected";
  els.status.title = "Connected to Fluid Canvas";
  els.disconnected.style.display = "none";
  els.capturePanel.style.display = "flex";
  els.successState.style.display = "none";
}

function showDisconnected() {
  els.status.className = "status-dot disconnected";
  els.status.title = "Not connected";
  els.disconnected.style.display = "flex";
  els.capturePanel.style.display = "none";
  els.successState.style.display = "none";
}

// ─── Page Info ───
async function loadPageInfo() {
  chrome.runtime.sendMessage({ action: "getPageContent" }, (response) => {
    if (response) {
      pageData = response;
      els.pageTitle.textContent = response.title || "Untitled Page";
      try {
        const url = new URL(response.url);
        els.pageUrl.textContent = url.hostname + url.pathname.slice(0, 40);
      } catch {
        els.pageUrl.textContent = response.url?.slice(0, 50) || "—";
      }
    }
  });
}

// ─── Node Count ───
async function loadNodeCount() {
  try {
    const res = await fetch(`${API_BASE}/api/nodes`);
    const nodes = await res.json();
    els.countText.textContent = `${nodes.length} nodes on canvas`;
  } catch {
    els.countText.textContent = "— nodes";
  }
}

// ─── Mode Toggle ───
function setupModeToggle() {
  [els.modeBookmark, els.modeFulltext].forEach((btn) => {
    btn.addEventListener("click", () => {
      captureMode = btn.dataset.mode;
      els.modeBookmark.classList.toggle("active", captureMode === "bookmark");
      els.modeFulltext.classList.toggle("active", captureMode === "fulltext");
    });
  });
}

// ─── Capture ───
async function handleCapture() {
  if (!pageData) return;

  els.captureBtn.disabled = true;
  els.captureLabel.style.display = "none";
  els.captureSpinner.style.display = "block";

  try {
    let content, type, sourceUrl;

    if (captureMode === "bookmark") {
      content = pageData.title || pageData.url;
      type = "link";
      sourceUrl = pageData.url;
    } else {
      content = pageData.content || pageData.title;
      type = "note";
      sourceUrl = pageData.url;
    }

    chrome.runtime.sendMessage(
      {
        action: "capture",
        data: { content, type, sourceUrl, tabTitle: pageData.title },
      },
      (response) => {
        if (response?.success) {
          showSuccess(response.node?.title || pageData.title);
        } else {
          resetCaptureBtn();
          alert("Capture failed: " + (response?.error || "Unknown error"));
        }
      }
    );
  } catch (err) {
    resetCaptureBtn();
    alert("Capture failed: " + err.message);
  }
}

function resetCaptureBtn() {
  els.captureBtn.disabled = false;
  els.captureLabel.style.display = "inline";
  els.captureSpinner.style.display = "none";
}

function showSuccess(title) {
  els.capturePanel.style.display = "none";
  els.successState.style.display = "flex";
  els.successTitle.textContent = title;
}
