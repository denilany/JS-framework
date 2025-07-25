# Getting Started

Welcome to the Vanilla JS Framework! This guide will help you set up and create your first application.

## Installation

### Option 1: Clone the Repository
```bash
git clone https://learn.zone01kisumu.ke/git/danyonyi/mini-framework.git
cd vanilla-js-framework
```

### Option 2: Download and Include
Download the framework files and include them in your project:
```javascript
import { createElement, createApp, Store, Router } from './src/framework.js';
```

## Quick Setup

### 1. Basic HTML Structure
Create an `index.html` file:

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>My App</title>
</head>
<body>
  <div id="app"></div>
  <script type="module" src="app.js"></script>
</body>
</html>
```

### 2. Create Your First Component
Create an `app.js` file:

```javascript
import { createElement, createApp, Store } from './src/framework.js';

// Simple component
function HelloWorld(state) {
  return createElement('div', {}, [
    createElement('h1', {}, ['Hello, World!']),
    createElement('p', {}, [`Count: ${state.count}`]),
    createElement('button', {
      onclick: () => store.updateState(s => ({ ...s, count: s.count + 1 }))
    }, ['Increment'])
  ]);
}

// Create store and app
const store = new Store({ count: 0 });
const app = createApp(HelloWorld, { store });
app.mount('#app');
```

### 3. Run Your Application
Open `index.html` in your browser or use a local server:

```bash
# Using Node.js http-server
npm install -g http-server
http-server . -p 3000

# Using Python
python3 -m http.server 3000
```

## Development Server

For development, use the included server configuration:

```bash
npm install
npm run dev  # Opens browser automatically
# or
npm start    # Starts server without opening browser
```

## Project Structure

```
your-project/
├── src/
│   ├── framework.js    # Main framework exports
│   ├── dom.js         # Virtual DOM implementation
│   ├── state.js       # State management
│   ├── router.js      # Routing system
│   └── events.js      # Event handling
├── docs/              # Documentation
├── example/           # TodoMVC example
├── counter/           # Simple counter example
└── index.html         # Your app entry point
```

## Next Steps

- Read [Core Concepts](./core-concepts.md) to understand the framework architecture
- Check the [API Reference](./api-reference.md) for detailed function documentation
- Explore [Examples](./examples.md) for more complex use cases
- Review the [TodoMVC implementation](../example/app.js) for a complete application

## Browser Support

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

Requires ES6+ support (modules, arrow functions, destructuring, spread operator).

## Troubleshooting

### Common Issues

**Module not found errors:**
- Ensure you're using a local server (not `file://` protocol)
- Check that import paths are correct

**Events not working:**
- Verify event handlers use the `on*` prop pattern
- Check browser console for JavaScript errors

**State not updating:**
- Use `updateState()` or `setState()` methods
- Ensure state updates return new objects (immutability)

### Getting Help

- Check the [API Reference](./api-reference.md) for method signatures
- Review [Examples](./examples.md) for common patterns
- See [Contributing](./contributing.md) for development setup