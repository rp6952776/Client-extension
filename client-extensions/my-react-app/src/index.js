import React from 'react';
import ReactDOM from 'react-dom/client';
import AppComponent from './AppComponent';

class MyReactApp extends HTMLElement {
  connectedCallback() {
    const root = ReactDOM.createRoot(this);
    root.render(<AppComponent />);
  }

  disconnectedCallback() {
      if (this.root) {
        this.root.unmount();
      }
    }
}

const ELEMENT_ID = 'my-react-app';

if (!customElements.get(ELEMENT_ID)) {
  customElements.define(ELEMENT_ID, MyReactApp);
}