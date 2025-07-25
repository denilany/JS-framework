# Vanilla JS Framework

A lightweight, custom JavaScript frontend framework built from scratch without any external dependencies. This framework provides a complete solution for building modern single-page applications with virtual DOM, state management, routing, and custom event handling.

## Features

- ✅ **Virtual DOM**: Efficient DOM manipulation with diffing algorithm
- ✅ **State Management**: Centralized store with reactive updates
- ✅ **Routing System**: Hash-based routing with browser history support
- ✅ **Custom Event System**: Event delegation without direct `addEventListener` usage
- ✅ **Component System**: Functional components with props and state
- ✅ **TodoMVC Implementation**: Complete example application

## Quick Start

1. Clone the repository
2. Open `example/index.html` in your browser
3. Start building with the framework!

## Core Concepts

### 1. Creating Elements

Use the `createElement` function (aliased as `h`) to create virtual DOM elements:

```javascript
import { createElement } from './src/framework.js';

// Simple element
const heading = createElement('h1', {}, ['Hello World']);

// Element with attributes
const input = createElement('input', {
  type: 'text',
  placeholder: 'Enter text...',
  class: 'my-input'
});

// Nested elements
const container = createElement('div', { class: 'container' }, [
  createElement('h2', {}, ['Title']),
  createElement('p', {}, ['This is a paragraph'])
]);
```

### 2. Event Handling

Attach event handlers using the `on*` props pattern:

```javascript
const button = createElement('button', {
  onclick: (e) => {
    console.log('Button clicked!');
  },
  onkeydown: (e) => {
    if (e.key === 'Enter') {
      console.log('Enter pressed!');
    }
  }
}, ['Click me']);
```

Supported events:
- `onclick` - Click events
- `onkeydown` - Key down events
- `onkeyup` - Key up events
- `onchange` - Change events
- `oninput` - Input events
- `onsubmit` - Form submit events

### 3. State Management

Create and manage application state with the `Store` class:

```javascript
import { Store } from './src/framework.js';

// Create store with initial state
const store = new Store({
  count: 0,
  user: { name: 'John' }
});

// Get current state
const currentState = store.getState();

// Update state (merge)
store.setState({ count: 1 });

// Update state (function)
store.updateState(state => ({
  ...state,
  count: state.count + 1
}));

// Subscribe to changes
const unsubscribe = store.subscribe((newState) => {
  console.log('State updated:', newState);
});
```

### 4. Components

Create functional components that receive props:

```javascript
function Counter(props) {
  const { count, onIncrement } = props;
  
  return createElement('div', {}, [
    createElement('h2', {}, [`Count: ${count}`]),
    createElement('button', {
      onclick: onIncrement
    }, ['Increment'])
  ]);
}

// Connect component to store
import { connect } from './src/framework.js';

const ConnectedCounter = connect(Counter, store, (state) => ({
  count: state.count,
  onIncrement: () => store.updateState(s => ({ ...s, count: s.count + 1 }))
}));
```

### 5. Routing

Set up client-side routing with the `Router` class:

```javascript
import { Router } from './src/framework.js';

const router = new Router();

// Add routes
router
  .addRoute('#/', () => {
    console.log('Home page');
  })
  .addRoute('#/about', () => {
    console.log('About page');
  })
  .addRoute('#/contact', () => {
    console.log('Contact page');
  });

// Handle 404
router.setNotFound((path) => {
  console.log('Page not found:', path);
});

// Initialize router
router.init();

// Navigate programmatically
router.navigate('#/about');
```

### 6. Creating Applications

Use `createApp` to bootstrap your application:

```javascript
import { createApp, Store, Router } from './src/framework.js';

function App(state) {
  return createElement('div', {}, [
    createElement('h1', {}, ['My App']),
    createElement('p', {}, [`Current route: ${state.currentRoute}`])
  ]);
}

const store = new Store({ currentRoute: 'home' });
const router = new Router();

const app = createApp(App, { store, router });
app.mount('#app');
```

## Architecture

### Virtual DOM System

The framework uses a lightweight virtual DOM implementation:

- **VNode**: Virtual node representation with tag, props, and children
- **Diffing**: Compares old and new virtual trees to minimize DOM updates
- **Patching**: Applies only necessary changes to the real DOM

### Event System

Custom event delegation system:

- **Global Delegation**: Single event listeners on document for each event type
- **Event Registry**: Maps DOM elements to their event handlers
- **Bubbling Support**: Events bubble up through the DOM tree naturally

### State Management

Reactive state system:

- **Centralized Store**: Single source of truth for application state
- **Subscriptions**: Components automatically re-render on state changes
- **Immutable Updates**: State updates create new state objects

### Routing

Hash-based routing system:

- **History API**: Uses browser history for navigation
- **Route Matching**: Simple string matching for routes
- **Link Interception**: Automatically handles internal link clicks

## TodoMVC Example

The included TodoMVC implementation demonstrates all framework features:

- **Components**: `TodoApp`, `TodoItem`
- **State**: Todos list and current filter
- **Events**: Add, toggle, delete todos
- **Routing**: Filter todos by status (all/active/completed)

### Running the Example

1. Open `example/index.html` in a web browser
2. Add todos by typing and pressing Enter
3. Toggle completion by clicking checkboxes
4. Filter todos using the footer links
5. Clear completed todos with the "Clear completed" button

## API Reference

### createElement(tag, props, children)

Creates a virtual DOM element.

- `tag` (string): HTML tag name
- `props` (object): Element attributes and event handlers
- `children` (array): Child elements or text

### Store

#### Constructor
- `new Store(initialState)`: Creates a new store

#### Methods
- `getState()`: Returns current state
- `setState(newState)`: Merges new state with current state
- `updateState(fn)`: Updates state using a function
- `subscribe(listener)`: Subscribes to state changes

### Router

#### Constructor
- `new Router()`: Creates a new router

#### Methods
- `addRoute(path, handler)`: Adds a route
- `setNotFound(handler)`: Sets 404 handler
- `navigate(path, replace)`: Navigates to a route
- `init()`: Initializes the router

### connect(component, store, mapStateToProps)

Connects a component to the store.

- `component` (function): Component function
- `store` (Store): Store instance
- `mapStateToProps` (function): Maps state to component props

### createApp(rootComponent, options)

Creates an application instance.

- `rootComponent` (function): Root component
- `options` (object): Configuration with `store` and `router`

## Browser Support

- Modern browsers with ES6+ support
- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## Performance

The framework is designed for performance:

- **Minimal Bundle Size**: ~5KB minified
- **Efficient Diffing**: Only updates changed DOM nodes
- **Event Delegation**: Single event listeners for better performance
- **Immutable State**: Prevents unnecessary re-renders

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - feel free to use this framework in your projects!

## Why This Framework?

This framework was built to demonstrate:

- **Understanding of Frontend Concepts**: Virtual DOM, state management, routing
- **Vanilla JavaScript Skills**: No external dependencies
- **Architecture Design**: Clean, modular code structure
- **Performance Optimization**: Efficient DOM updates and event handling

Perfect for learning how modern frameworks work under the hood!