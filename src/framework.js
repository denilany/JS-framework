// Main framework file that exports all components
import { h, VNode, render, patch, createDom as originalCreateDom } from './dom.js';
import { Store, connect } from './state.js';
import { Router } from './router.js';
import { initEventSystem, registerEvents, processEventHandlers } from './events.js';

// Initialize event system
initEventSystem();

// Make registerEvents globally available
window.registerEvents = registerEvents;

// Enhance DOM creation to handle events
function enhancedCreateDom(vnode) {
  const el = originalCreateDom(vnode);
  
  // Register event handlers if present
  if (vnode.props && vnode.props._handler) {
    registerEvents(el, vnode.props._handler);
  }
  
  return el;
}

// Enhance h function to process event handlers
const originalH = h;
function enhancedH(tag, props = {}, children = []) {
  const { cleanProps, events } = processEventHandlers(props);
  return originalH(tag, cleanProps, children);
}

// Create an application
function createApp(rootComponent, options = {}) {
  const store = options.store || new Store({});
  const router = options.router || new Router();
  
  return {
    store,
    router,
    mount(container) {
      if (typeof container === 'string') {
        container = document.querySelector(container);
      }
      
      const connectedComponent = connect(rootComponent, store);
      connectedComponent.mount(container);
      
      // Initialize router if provided
      if (options.router) {
        router.init();
      }
      
      return this;
    }
  };
}

// Export all framework components
export {
  enhancedH as createElement,
  render,
  patch,
  Store,
  connect,
  Router,
  createApp
};
