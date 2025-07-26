# Vanilla JS Framework

A lightweight, custom JavaScript frontend framework built from scratch without any external dependencies. This framework provides a complete solution for building modern single-page applications with virtual DOM, state management, routing, and custom event handling.

## Overview

This project demonstrates how modern frontend frameworks work under the hood by implementing core features from scratch:

- **Virtual DOM** with efficient diffing and patching
- **Reactive state management** with centralized store
- **Hash-based routing** with browser history support
- **Event delegation system** without direct DOM event listeners
- **Functional components** with props and state
- **Complete TodoMVC example** showcasing all features

Built entirely in vanilla JavaScript (~5KB minified) with no external dependencies.

## Documentation

Comprehensive documentation is available in the `docs/` folder:

- **[Getting Started](docs/getting-started.md)** - Installation and basic setup
- **[Core Concepts](docs/core-concepts.md)** - Framework fundamentals
- **[API Reference](docs/api-reference.md)** - Complete API documentation
- **[Architecture](docs/architecture.md)** - Internal design and structure
- **[Examples](docs/examples.md)** - Code examples and patterns
- **[Contributing](docs/contributing.md)** - Development guidelines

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

## Basic Usage

```javascript
import { createElement, Store, createApp } from './src/framework.js';

// Create elements
const button = createElement('button', {
  onclick: () => console.log('Clicked!')
}, ['Click me']);

// Manage state
const store = new Store({ count: 0 });

// Create app
function App(state) {
  return createElement('div', {}, [
    createElement('h1', {}, [`Count: ${state.count}`]),
    button
  ]);
}

const app = createApp(App, { store });
app.mount('#app');
```

For detailed usage examples, see the [Core Concepts](docs/core-concepts.md) documentation.

## Examples

Two complete example applications are included:

- **Counter App** (`counter/`) - Simple state management example
- **TodoMVC** (`todo_mvc/`) - Full-featured todo application

Open the `index.html` files in your browser to run the examples.



## Browser Support

Modern browsers with ES6+ support (Chrome 60+, Firefox 55+, Safari 12+, Edge 79+).

## License

MIT License - feel free to use this framework in your projects!

## Why This Framework?

Built to demonstrate modern frontend concepts using vanilla JavaScript - perfect for learning how frameworks like React and Vue work under the hood!