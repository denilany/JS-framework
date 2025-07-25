# API Reference

Complete reference for all framework classes, functions, and methods.

## Core Functions

### createElement(tag, props, children)

Creates a virtual DOM element.

**Parameters:**
- `tag` (string): HTML tag name or '#text' for text nodes
- `props` (object, optional): Element attributes and event handlers
- `children` (array, optional): Child elements or text content

**Returns:** `VNode` - Virtual DOM node

**Example:**
```javascript
// Simple element
const heading = createElement('h1', {}, ['Hello World']);

// With attributes and events
const button = createElement('button', {
  class: 'btn primary',
  onclick: () => console.log('clicked')
}, ['Click me']);

// Nested elements
const card = createElement('div', { class: 'card' }, [
  createElement('h2', {}, ['Title']),
  createElement('p', {}, ['Content'])
]);
```

**See also:** [Virtual DOM Concepts](./core-concepts.md#virtual-dom)

### createApp(rootComponent, options)

Creates an application instance.

**Parameters:**
- `rootComponent` (function): Root component function
- `options` (object, optional): Configuration object
  - `store` (Store): State management store
  - `router` (Router): Routing instance

**Returns:** Application instance with `mount()` method

**Example:**
```javascript
function App(state) {
  return createElement('div', {}, ['Hello App']);
}

const store = new Store({ message: 'Hello' });
const app = createApp(App, { store });
app.mount('#app');
```

## Store Class

### Constructor

#### new Store(initialState)

Creates a new state store.

**Parameters:**
- `initialState` (object, optional): Initial state object

**Example:**
```javascript
const store = new Store({
  user: { name: 'John', age: 30 },
  todos: [],
  loading: false
});
```

### Methods

#### getState()

Returns the current state.

**Returns:** Current state object

**Example:**
```javascript
const currentState = store.getState();
console.log(currentState.user.name); // 'John'
```

#### setState(newState)

Merges new state with current state.

**Parameters:**
- `newState` (object): State updates to merge

**Example:**
```javascript
store.setState({ loading: true });
// Merges with existing state
```

#### updateState(updateFunction)

Updates state using a function.

**Parameters:**
- `updateFunction` (function): Function that receives current state and returns new state

**Example:**
```javascript
store.updateState(state => ({
  ...state,
  todos: [...state.todos, newTodo],
  loading: false
}));
```

#### subscribe(listener)

Subscribes to state changes.

**Parameters:**
- `listener` (function): Callback function called on state changes

**Returns:** Unsubscribe function

**Example:**
```javascript
const unsubscribe = store.subscribe((newState) => {
  console.log('State updated:', newState);
});

// Later, unsubscribe
unsubscribe();
```

## Router Class

### Constructor

#### new Router()

Creates a new router instance.

**Example:**
```javascript
const router = new Router();
```

### Methods

#### addRoute(path, handler)

Adds a route handler.

**Parameters:**
- `path` (string): Route path (supports hash-based routing)
- `handler` (function): Function called when route matches

**Returns:** Router instance (chainable)

**Example:**
```javascript
router
  .addRoute('#/', () => console.log('Home'))
  .addRoute('#/about', () => console.log('About'))
  .addRoute('#/users/:id', (path) => {
    const id = path.split('/').pop();
    console.log('User ID:', id);
  });
```

#### setNotFound(handler)

Sets the 404 handler.

**Parameters:**
- `handler` (function): Function called when no route matches

**Returns:** Router instance (chainable)

**Example:**
```javascript
router.setNotFound((path) => {
  console.log('Page not found:', path);
});
```

#### navigate(path, replace)

Programmatically navigate to a route.

**Parameters:**
- `path` (string): Target route path
- `replace` (boolean, optional): Replace current history entry

**Example:**
```javascript
router.navigate('#/about');
router.navigate('#/users/123', true); // Replace history
```

#### init()

Initializes the router and handles current route.

**Returns:** Router instance

**Example:**
```javascript
router.init(); // Call after setting up routes
```

## Utility Functions

### connect(component, store, mapStateToProps)

Connects a component to the store for reactive updates.

**Parameters:**
- `component` (function): Component function
- `store` (Store): Store instance
- `mapStateToProps` (function, optional): Maps state to component props

**Returns:** Connected component with `mount()` and `unmount()` methods

**Example:**
```javascript
function Counter(props) {
  return createElement('div', {}, [
    createElement('span', {}, [`Count: ${props.count}`]),
    createElement('button', {
      onclick: props.onIncrement
    }, ['Increment'])
  ]);
}

const ConnectedCounter = connect(Counter, store, (state) => ({
  count: state.count,
  onIncrement: () => store.updateState(s => ({ ...s, count: s.count + 1 }))
}));

ConnectedCounter.mount(document.getElementById('app'));
```

### render(vnode, container)

Renders a virtual node to a DOM container.

**Parameters:**
- `vnode` (VNode): Virtual DOM node to render
- `container` (Element): DOM element to render into

**Returns:** Created DOM element

**Example:**
```javascript
const vnode = createElement('h1', {}, ['Hello']);
const element = render(vnode, document.body);
```

### patch(oldVnode, newVnode, container)

Updates DOM by comparing old and new virtual nodes.

**Parameters:**
- `oldVnode` (VNode): Previous virtual node
- `newVnode` (VNode): New virtual node
- `container` (Element): DOM container

**Returns:** Updated virtual node

**Example:**
```javascript
let currentVNode = createElement('div', {}, ['Old content']);
render(currentVNode, container);

const newVNode = createElement('div', {}, ['New content']);
currentVNode = patch(currentVNode, newVNode, container);
```

## Event Handling

### Supported Events

All standard DOM events are supported using the `on*` prop pattern:

- `onclick` - Click events
- `ondblclick` - Double-click events
- `onkeydown` - Key down events
- `onkeyup` - Key up events
- `onchange` - Change events
- `oninput` - Input events
- `onsubmit` - Form submit events
- `onblur` - Blur events
- `onfocus` - Focus events

**Example:**
```javascript
createElement('input', {
  type: 'text',
  oninput: (e) => console.log('Input:', e.target.value),
  onkeydown: (e) => {
    if (e.key === 'Enter') {
      console.log('Enter pressed');
    }
  },
  onblur: (e) => console.log('Input lost focus')
});
```

## VNode Structure

Virtual DOM nodes have the following structure:

```javascript
{
  tag: 'div',           // HTML tag name
  props: {              // Element properties
    class: 'container',
    onclick: () => {}
  },
  children: [],         // Child nodes
  key: 'unique-key',    // Optional key for efficient diffing
  el: null              // Reference to real DOM element
}
```

## Type Definitions

```typescript
interface VNode {
  tag: string;
  props: Record<string, any>;
  children: (VNode | string)[];
  key?: string | number;
  el?: Element | Text;
}

interface Store {
  getState(): any;
  setState(newState: object): void;
  updateState(fn: (state: any) => any): void;
  subscribe(listener: (state: any) => void): () => void;
}

interface Router {
  addRoute(path: string, handler: (path: string) => void): Router;
  setNotFound(handler: (path: string) => void): Router;
  navigate(path: string, replace?: boolean): void;
  init(): Router;
}
```

## Error Handling

The framework includes basic error handling:

- Invalid VNodes are converted to empty text nodes
- Missing event handlers fail silently
- State updates that throw errors don't crash the app

**Best Practices:**
- Always validate props in components
- Use try-catch blocks for async operations
- Check for null/undefined values before rendering

## Performance Considerations

- Use `key` props for efficient list diffing
- Avoid creating new objects in render functions
- Batch state updates when possible
- Use `connect()` to limit re-renders to affected components

**See also:** [Architecture Guide](./architecture.md#performance)