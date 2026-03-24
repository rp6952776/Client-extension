import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

class EmployeeManagementApp extends HTMLElement {
  connectedCallback() {
    const root = ReactDOM.createRoot(this);
    root.render(
      <React.StrictMode>
        <App />
      </React.StrictMode>
    );
  }
}

const ELEMENT_NAME = 'employee-management-app';
if (!customElements.get(ELEMENT_NAME)) {
  customElements.define(ELEMENT_NAME, EmployeeManagementApp);
}
