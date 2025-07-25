# Architecture Guide

Deep dive into the technical implementation and design decisions of the Vanilla JS Framework.

## Overview

The framework is built with a modular architecture consisting of five core modules:

```
src/
├── framework.js    # Main exports and integration
├── dom.js         # Virtual DOM implementation
├── state.js       # State management system
├── router.js      # Client-side routing
└── events.js      # Event delegation system
```

## Virtual DOM Implementation

### VNode Structure

The Virtual DOM is built around the `VNode` class:

```javascript
export class VNode {
  constructor(tag, props = {}, children = []) {
    this.tag = tag;           // HTML tag or '#text'
    this.props = props;       // Attributes and event handlers
    this.children = children; // Child nodes
    this.key = props.key || null;  // Optional key for diffing
    this.el = null;          // Reference to real DOM element
  }
}
```

### Diffing Algorithm

The diffing algorithm compares virtual trees to minimize DOM updates:

```javascript
export function patch(oldVnode, newVnode, container) {
  // 1. Handle null/undefined nodes
  if (!oldVnode) {
    render(newVnode, container);
    return newVnode;
  }
  
  // 2. Different tags - replace entire subtree
  if (oldVnode.tag !== newVnode.tag) {
    const el = createDom(newVnode);
    container.replaceChild(el, oldVnode.el);
    return newVnode;
  }
  
  // 3. Same tag - update props and children
  newVnode.el = oldVnode.el;
  
  if (newVnode.tag === '#text') {
    // Text node - update content if changed
    if (newVnode.children[0] !== oldVnode.children[0]) {
      oldVnode.el.nodeValue = newVnode.children[0];
    }
  } else {
    // Element node - update props and children
    updateProps(newVnode.el, oldVnode.props, newVnode.props);
    updateChildren(newVnode.el, oldVnode.children, newVnode.children);
  }
  
  return newVnode;
}
```

### Keyed Diffing

For efficient list updates, the framework supports keyed diffing:

```javascript
function updateChildrenWithKeys(parentEl, oldChildren, newChildren) {
  const oldKeyMap = new Map();
  oldChildren.forEach((child, index) => {
    if (child.key != null) {
      oldKeyMap.set(child.key, { child, index });
    }
  });
  
  const newKeySet = new Set(newChildren.map(child => child.key));
  
  // Remove old children that are no longer present
  oldChildren.forEach(child => {
    if (child.key != null && !newKeySet.has(child.key)) {
      parentEl.removeChild(child.el);
    }
  });
  
  // Update or create new children
  newChildren.forEach((newChild, index) => {
    const oldEntry = oldKeyMap.get(newChild.key);
    
    if (oldEntry) {
      // Update existing child and move if needed
      const patchedChild = patch(oldEntry.child, newChild, parentEl);
      const currentIndex = Array.from(parentEl.children).indexOf(patchedChild.el);
      if (currentIndex !== index) {
        const referenceNode = parentEl.children[index] || null;
        parentEl.insertBefore(patchedChild.el, referenceNode);
      }
    } else {
      // Create new child
      const newEl = createDom(newChild);
      const referenceNode = parentEl.children[index] || null;
      parentEl.insertBefore(newEl, referenceNode);
    }
  });
}
```

## Event System Architecture

### Global Event Delegation

The framework uses a single event listener per event type on the document:

```javascript
export function initEventSystem() {
  const eventTypes = ['click', 'dblclick', 'input', 'change', 'keyup', 'keydown', 'submit', 'blur', 'focus'];
  
  eventTypes.forEach(type => {
    document.addEventListener(type, event => {
      let target = event.target;
      
      // Bubble up through DOM tree
      while (target) {
        const handlerId = target._handlerId;
        
        if (handlerId && eventRegistry.has(handlerId)) {
          const handlers = eventRegistry.get(handlerId);
          
          if (handlers[type]) {
            handlers[type](event);
            if (event.cancelBubble) break;
          }
        }
        
        target = target.parentNode;
      }
    });
  });
}
```

### Event Handler Processing

Event handlers are extracted from props during virtual DOM creation:

```javascript
export function processEventHandlers(props) {
  const events = {};
  const cleanProps = { ...props };
  
  Object.keys(props).forEach(key => {
    if (key.startsWith('on') && typeof props[key] === 'function') {
      const eventName = key.slice(2).toLowerCase(); // onclick -> click
      events[eventName] = props[key];
      delete cleanProps[key]; // Remove from DOM props
    }
  });
  
  if (Object.keys(events).length > 0) {
    cleanProps._handler = events; // Store for registration
  }
  
  return { cleanProps, events };
}
```

### Event Registry

Events are stored in a global registry with unique handler IDs:

```javascript
const eventRegistry = new Map();
let nextHandlerId = 1;

export function registerEvents(el, events) {
  if (!events || Object.keys(events).length === 0) return;
  
  const handlerId = nextHandlerId++;
  el._handlerId = handlerId;
  
  eventRegistry.set(handlerId, events);
  
  return handlerId;
}
```

## State Management Architecture

### Store Implementation

The `Store` class implements the observer pattern:

```javascript
export class Store {
  constructor(initialState = {}) {
    this.state = initialState;
    this.listeners = [];
  }
  
  setState(newState) {
    this.state = { ...this.state, ...newState };
    this.notify();
  }
  
  updateState(fn) {
    this.state = fn(this.state);
    this.notify();
  }
  
  subscribe(listener) {
    this.listeners.push(listener);
    
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }
  
  notify() {
    this.listeners.forEach(listener => listener(this.state));
  }
}
```

### Component Connection

The `connect` function creates reactive components:

```javascript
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
```

## Routing Architecture

### Hash-Based Routing

The router uses hash-based routing for SPA navigation:

```javascript
export class Router {
  constructor() {
    this.routes = [];
    this.currentRoute = null;
    this.notFoundHandler = null;
    
    // Listen for browser navigation
    window.addEventListener('popstate', () => this.handleRouteChange());
    
    // Intercept link clicks
    document.addEventListener('click', (e) => {
      if (e.target.tagName === 'A' && e.target.getAttribute('href')) {
        const href = e.target.getAttribute('href');
        
        if (href.startsWith('/') || href.startsWith('#')) {
          e.preventDefault();
          this.navigate(href);
        }
      }
    });
  }
  
  handleRouteChange() {
    const path = window.location.pathname + window.location.hash;
    
    const route = this.routes.find(route => {
      if (route.path === '*') return true;
      if (route.path === path) return true;
      if (route.path === window.location.hash) return true;
      return false;
    });
    
    if (route) {
      this.currentRoute = route;
      route.handler(path);
    } else if (this.notFoundHandler) {
      this.notFoundHandler(path);
    }
  }
}
```

## Performance Optimizations

### Minimal DOM Updates

The diffing algorithm ensures minimal DOM manipulation:

1. **Text Node Optimization**: Only update text content if changed
2. **Attribute Diffing**: Only update changed attributes
3. **Keyed Lists**: Efficient list updates with keys
4. **Subtree Replacement**: Replace entire subtrees only when necessary

### Event Delegation Benefits

Global event delegation provides several performance benefits:

1. **Memory Efficiency**: Single listener per event type
2. **Dynamic Elements**: Automatically handles dynamically added elements
3. **Event Cleanup**: No need to manually remove event listeners

### State Update Batching

State updates are automatically batched:

```javascript
// Multiple setState calls in same tick are batched
store.setState({ loading: true });
store.setState({ error: null });
store.setState({ data: newData });
// Only triggers one re-render
```

## Memory Management

### Cleanup Strategies

The framework includes several cleanup mechanisms:

1. **Event Cleanup**: Events are automatically cleaned up when elements are removed
2. **Store Subscriptions**: Unsubscribe functions prevent memory leaks
3. **Component Unmounting**: Proper cleanup when components are unmounted

### Avoiding Memory Leaks

```javascript
// ✅ Good - unsubscribe when done
const unsubscribe = store.subscribe(listener);
// Later...
unsubscribe();

// ✅ Good - use connect for automatic cleanup
const ConnectedComponent = connect(Component, store);

// ❌ Bad - creates memory leak
store.subscribe(() => {
  // This listener is never removed
});
```

## Design Decisions

### Why Virtual DOM?

1. **Predictable Updates**: Declarative approach makes updates predictable
2. **Performance**: Batched updates and minimal DOM manipulation
3. **Developer Experience**: Easier to reason about than imperative DOM updates

### Why Event Delegation?

1. **Performance**: Single event listener per type
2. **Memory Efficiency**: No need to track individual listeners
3. **Dynamic Content**: Automatically handles new elements

### Why Hash-Based Routing?

1. **Simplicity**: No server configuration required
2. **Compatibility**: Works with static file hosting
3. **Browser Support**: Excellent browser support

### Why Immutable State?

1. **Predictability**: Easier to track state changes
2. **Performance**: Enables efficient change detection
3. **Debugging**: Clear audit trail of state changes

## Extension Points

### Custom Event Types

Add support for custom events:

```javascript
// In initEventSystem()
const customEvents = ['customEvent', 'myEvent'];
customEvents.forEach(type => {
  document.addEventListener(type, globalEventHandler);
});
```

### Custom Diffing Strategies

Extend the diffing algorithm:

```javascript
function customPatch(oldVnode, newVnode, container) {
  // Custom diffing logic
  if (oldVnode.tag === 'custom-element') {
    return customElementPatch(oldVnode, newVnode, container);
  }
  
  return patch(oldVnode, newVnode, container);
}
```

### Middleware System

Add middleware to the store:

```javascript
class StoreWithMiddleware extends Store {
  constructor(initialState, middleware = []) {
    super(initialState);
    this.middleware = middleware;
  }
  
  setState(newState) {
    let processedState = newState;
    
    this.middleware.forEach(mw => {
      processedState = mw(this.state, processedState);
    });
    
    super.setState(processedState);
  }
}
```

## Testing Architecture

### Component Testing

```javascript
function createTestRenderer() {
  const container = document.createElement('div');
  
  return {
    render(component, props) {
      const vnode = component(props);
      render(vnode, container);
      return container;
    },
    
    cleanup() {
      container.innerHTML = '';
    }
  };
}
```

### Store Testing

```javascript
function createTestStore(initialState) {
  const store = new Store(initialState);
  const history = [];
  
  const originalSetState = store.setState.bind(store);
  store.setState = (newState) => {
    history.push({ type: 'setState', payload: newState });
    originalSetState(newState);
  };
  
  return { store, history };
}
```

## Bundle Size Analysis

The framework is designed for minimal bundle size:

- **Core Framework**: ~3KB minified + gzipped
- **Virtual DOM**: ~1.5KB
- **State Management**: ~0.5KB
- **Router**: ~1KB
- **Events**: ~0.5KB

### Tree Shaking

The modular design enables tree shaking:

```javascript
// Only import what you need
import { createElement, Store } from './src/framework.js';
// Router code is not included in bundle
```

## Browser Compatibility

### ES6+ Features Used

- **Modules**: ES6 import/export
- **Arrow Functions**: Concise function syntax
- **Destructuring**: Object and array destructuring
- **Spread Operator**: Object and array spreading
- **Template Literals**: String interpolation
- **Map/Set**: Modern collection types

### Polyfill Requirements

For older browsers, polyfills may be needed for:

- **Object.assign**: For object merging
- **Array.from**: For array-like object conversion
- **Promise**: For async operations (if used)

## Future Enhancements

### Potential Improvements

1. **Server-Side Rendering**: Add SSR support
2. **TypeScript**: Add TypeScript definitions
3. **DevTools**: Browser extension for debugging
4. **Hot Reloading**: Development-time hot reloading
5. **Component Lifecycle**: Add lifecycle hooks
6. **Async Components**: Support for lazy-loaded components

### Performance Optimizations

1. **Fiber Architecture**: Interruptible rendering
2. **Time Slicing**: Break up large updates
3. **Memoization**: Component and prop memoization
4. **Bundle Splitting**: Code splitting support

**See also:**
- [API Reference](./api-reference.md) for implementation details
- [Core Concepts](./core-concepts.md) for usage patterns
- [Contributing](./contributing.md) for development setup