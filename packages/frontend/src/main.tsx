import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.tsx';
import styles from './index.css?inline';

const WIDGET_HOST_ID = 'ai-health-assistant-host';

let hostElement = document.getElementById(WIDGET_HOST_ID);

if (!hostElement) {
  hostElement = document.createElement('div');
  hostElement.id = WIDGET_HOST_ID;
  // set a high z-index on the host to ensure the widget sits on top of
  // the site's content
  hostElement.style.position = 'fixed';
  hostElement.style.zIndex = '2147483647';

  hostElement.style.bottom = '1rem';
  hostElement.style.right = '1rem';

  document.body.appendChild(hostElement);
}

const shadowRoot = hostElement.shadowRoot || hostElement.attachShadow({mode: 'open'});

// inject styles into the DOM
let styleTag = shadowRoot.querySelector('style');
if (!styleTag) {
  styleTag = document.createElement('style');
  styleTag.textContent = styles;
  shadowRoot.appendChild(styleTag);
}

let mountPoint = shadowRoot.getElementById('root');
if (!mountPoint) {
  mountPoint = document.createElement('div');
  mountPoint.id = 'root';
  shadowRoot.appendChild(mountPoint);
}

ReactDOM.createRoot(mountPoint).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
