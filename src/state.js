// State management system
export class Store {
  constructor(initialState = {}) {
    this.state = initialState;
    this.listeners = [];
  }
  
  // Get current state
  getState() {
    return this.state;
  }
  
  // Update state
  setState(newState) {
    this.state = { ...this.state, ...newState };
    this.notify();
  }
  
  // Update state using a function
  updateState(fn) {
    this.state = fn(this.state);
    this.notify();
  }
  
  // Subscribe to state changes
  subscribe(listener) {
    this.listeners.push(listener);
    
    // Return unsubscribe function
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }
  
  // Notify all listeners of state change
  notify() {
    this.listeners.forEach(listener => listener(this.state));
  }
}

// Create a component connected to the store
export function connect(component, store, mapStateToProps) {
  let currentVNode = null;
  let container = null;
  
  const render = (state) => {
    const props = mapStateToProps ? mapStateToProps(state) : state;
    const newVNode = component(props);
    
    if (currentVNode && container) {
      currentVNode = patch(currentVNode, newVNode, container);
    } else if (container) {
      container.appendChild(createDom(newVNode));
      currentVNode = newVNode;
    }
    
    return newVNode;
  };
  
  // Subscribe to store updates
  const unsubscribe = store.subscribe(() => {
    render(store.getState());
  });
  
  // Return a component that can be mounted
  return {
    mount: (containerEl) => {
      container = containerEl;
      currentVNode = render(store.getState());
      return currentVNode;
    },
    unmount: () => {
      unsubscribe();
      if (container && currentVNode && currentVNode.el) {
        container.removeChild(currentVNode.el);
      }
      currentVNode = null;
      container = null;
    }
  };
}

// Import patch and createDom functions from dom.js
import { patch, createDom } from './dom.js';
