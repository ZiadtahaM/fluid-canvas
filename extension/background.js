// Fluid Canvas – Background Service Worker
const API_BASE = "http://localhost:5000";

// Create context menu on install
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "capture-to-canvas",
    title: "Capture to Fluid Canvas",
    contexts: ["page", "selection", "link", "image"],
  });
});

// Handle context menu clicks
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  let content = "";
  let type = "note";
  let sourceUrl = tab?.url || "";

  if (info.menuItemId === "capture-to-canvas") {
    if (info.selectionText) {
      content = info.selectionText;
      type = "note";
    } else if (info.linkUrl) {
      content = info.linkUrl;
      type = "link";
      sourceUrl = info.linkUrl;
    } else if (info.srcUrl) {
      content = info.srcUrl;
      type = "image";
      sourceUrl = info.srcUrl;
    } else {
      // Capture full page text
      try {
        const results = await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          func: () => document.body.innerText.slice(0, 5000),
        });
        content = results?.[0]?.result || tab.title || "Untitled";
      } catch {
        content = tab?.title || "Captured page";
      }
      type = "link";
      sourceUrl = tab?.url || "";
    }

    try {
      await captureToCanvas({ content, type, sourceUrl, tabTitle: tab?.title });
    } catch (err) {
      console.error("Fluid Canvas capture failed:", err);
    }
  }
});

// Handle messages from popup
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.action === "capture") {
    captureToCanvas(msg.data)
      .then((node) => sendResponse({ success: true, node }))
      .catch((err) => sendResponse({ success: false, error: err.message }));
    return true; // async response
  }

  if (msg.action === "captureArea") {
    chrome.tabs.captureVisibleTab(null, { format: "png" }, (dataUrl) => {
      // In a real implementation, we would crop the image using a canvas here.
      // For this prototype, we'll send the full screenshot as a node of type 'image'
      // to demonstrate the flow.
      captureToCanvas({
        content: dataUrl,
        type: "image",
        sourceUrl: sender.tab.url,
        tabTitle: sender.tab.title + " (Clip)"
      });
    });
  }

  if (msg.action === "checkConnection") {
    checkConnection()
      .then((ok) => sendResponse({ connected: ok }))
      .catch(() => sendResponse({ connected: false }));
    return true;
  }

  if (msg.action === "getPageContent") {
    chrome.tabs.query({ active: true, currentWindow: true }, async (tabs) => {
      const tab = tabs[0];
      if (!tab?.id) return sendResponse({ content: "", title: "", url: "" });

      try {
        const response = await chrome.tabs.sendMessage(tab.id, { action: "extractPageContent" });
        sendResponse(response || { content: "", title: tab.title, url: tab.url });
      } catch (err) {
        console.error("Content extraction failed", err);
        sendResponse({
          content: "",
          title: tab.title || "",
          url: tab.url || "",
        });
      }
    });
    return true;
  }
});

async function checkConnection() {
  try {
    const res = await fetch(`${API_BASE}/api/status`, { signal: AbortSignal.timeout(3000) });
    const data = await res.json();
    return data.status === "ok";
  } catch {
    return false;
  }
}

async function captureToCanvas({ content, type, sourceUrl, tabTitle }) {
  const title = extractTitle(content, type, tabTitle);
  const summary = content.length > 150
    ? content.replace(/\s+/g, " ").trim().slice(0, 147) + "..."
    : content.replace(/\s+/g, " ").trim();
  const tags = detectTags(content, title, type);

  const res = await fetch(`${API_BASE}/api/nodes`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title,
      type,
      content,
      summary,
      sourceUrl: sourceUrl || null,
      tags: JSON.stringify(tags),
      x: Math.random() * 800 + 100,
      y: Math.random() * 600 + 100,
    }),
  });

  if (!res.ok) throw new Error(`Server responded ${res.status}`);
  return res.json();
}

function extractTitle(content, type, fallback) {
  if (type === "link") {
    try {
      const url = new URL(content.trim());
      return url.hostname.replace("www.", "") + url.pathname.slice(0, 40);
    } catch {
      return fallback || content.slice(0, 50);
    }
  }
  const firstLine = content.split("\n")[0].trim();
  return firstLine.length > 50 ? firstLine.slice(0, 47) + "..." : firstLine || fallback || "Untitled";
}

function detectTags(content, title, type) {
  const tags = [type];
  const text = `${title} ${content}`.toLowerCase();
  const topicMap = {
    "AI": ["ai", "artificial intelligence", "machine learning", "deep learning", "neural", "gpt", "llm"],
    "Backend": ["api", "server", "backend", "database", "sql", "mongodb", "express", "nestjs"],
    "Frontend": ["react", "angular", "vue", "css", "html", "frontend", "ui", "ux"],
    "DevOps": ["docker", "kubernetes", "ci/cd", "deployment", "aws", "cloud"],
    "Security": ["security", "auth", "encryption", "vulnerability"],
    "Data": ["data", "analytics", "visualization", "chart", "statistics"],
    "Design": ["design", "figma", "sketch", "prototype", "wireframe"],
    "Business": ["marketing", "strategy", "revenue", "growth", "startup"],
  };
  for (const [tag, keywords] of Object.entries(topicMap)) {
    if (keywords.some((kw) => text.includes(kw))) tags.push(tag);
  }
  return tags.slice(0, 5);
}
