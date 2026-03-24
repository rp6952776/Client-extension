import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

class CustomerManagementApp extends HTMLElement {
  connectedCallback() {
    const root = ReactDOM.createRoot(this);
    root.render(
      <React.StrictMode>
        <App />
      </React.StrictMode>
    );
  }
}

const ELEMENT_NAME = 'customer-management-app';
if (!customElements.get(ELEMENT_NAME)) {
  customElements.define(ELEMENT_NAME, CustomerManagementApp);
}
