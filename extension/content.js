// Fluid Canvas – Content Script
// Extracts page content and handles "Highlight Mode" selection

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.action === "extractPageContent") {
    sendResponse(extractPageContent());
  } else if (msg.action === "startHighlightMode") {
    startHighlightMode();
    sendResponse({ started: true });
  }
  return true;
});

function extractPageContent() {
  // Simplified readability: find the element with the most text density
  const article = document.querySelector('article') || document.body;
  
  return {
    title: document.title,
    url: window.location.href,
    text: article.innerText.slice(0, 10000),
    description: document.querySelector('meta[name="description"]')?.content || "",
    favicon: getFavicon(),
    selection: window.getSelection()?.toString() || ""
  };
}

function getFavicon() {
  const icon = document.querySelector('link[rel="icon"], link[rel="shortcut icon"]');
  if (icon) return icon.href;
  return window.location.origin + '/favicon.ico';
}

function startHighlightMode() {
  const overlay = document.createElement('div');
  overlay.id = 'fluid-canvas-highlight-overlay';
  Object.assign(overlay.style, {
    position: 'fixed',
    top: '0',
    left: '0',
    width: '100vw',
    height: '100vh',
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    cursor: 'crosshair',
    zIndex: '2147483647',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  });

  const tip = document.createElement('div');
  tip.textContent = 'Drag to select area to capture';
  Object.assign(tip.style, {
    padding: '8px 16px',
    backgroundColor: '#00E5FF',
    color: '#000',
    fontWeight: 'bold',
    borderRadius: '4px',
    pointerEvents: 'none'
  });
  overlay.appendChild(tip);

  let startX, startY, selectionDiv;

  const onMouseDown = (e) => {
    startX = e.clientX;
    startY = e.clientY;
    selectionDiv = document.createElement('div');
    Object.assign(selectionDiv.style, {
      position: 'absolute',
      border: '2px solid #00E5FF',
      backgroundColor: 'rgba(0, 229, 255, 0.1)',
      left: `${startX}px`,
      top: `${startY}px`,
      pointerEvents: 'none'
    });
    overlay.appendChild(selectionDiv);
    overlay.removeEventListener('mousedown', onMouseDown);
  };

  const onMouseMove = (e) => {
    if (!selectionDiv) return;
    const currentX = e.clientX;
    const currentY = e.clientY;
    const left = Math.min(startX, currentX);
    const top = Math.min(startY, currentY);
    const width = Math.abs(startX - currentX);
    const height = Math.abs(startY - currentY);
    Object.assign(selectionDiv.style, {
      left: `${left}px`,
      top: `${top}px`,
      width: `${width}px`,
      height: `${height}px`
    });
  };

  const onMouseUp = () => {
    if (!selectionDiv) return;
    const rect = selectionDiv.getBoundingClientRect();
    document.body.removeChild(overlay);
    
    // Send coordinates to background to capture the tab
    chrome.runtime.sendMessage({
      action: "captureArea",
      area: {
        x: rect.left,
        y: rect.top,
        width: rect.width,
        height: rect.height,
        devicePixelRatio: window.devicePixelRatio
      }
    });
  };

  overlay.addEventListener('mousedown', onMouseDown);
  window.addEventListener('mousemove', onMouseMove);
  window.addEventListener('mouseup', onMouseUp, { once: true });

  document.body.appendChild(overlay);
}
