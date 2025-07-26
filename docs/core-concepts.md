# Core Concepts

Deep dive into the fundamental concepts that power the Vanilla JS Framework.

## Virtual DOM

### What is Virtual DOM?

The Virtual DOM is a JavaScript representation of the actual DOM. Instead of directly manipulating the DOM, you create a virtual tree of elements that the framework uses to efficiently update the real DOM.

### VNode Structure

Every element is represented as a VNode (Virtual Node):

```javascript
const vnode = {
  tag: 'div',
  props: { class: 'container', id: 'main' },
  children: [
    { tag: 'h1', props: {}, children: ['Hello World'] },
    { tag: 'p', props: {}, children: ['Welcome to our app'] }
  ],
  key: null,
  el: null // Reference to real DOM element
};
```

### Creating Virtual Elements

Use `createElement` (aliased as `h`) to create virtual elements:

```javascript
import { createElement } from './src/framework.js';

// Text content
const heading = createElement('h1', {}, ['Hello World']);

// With attributes
const input = createElement('input', {
  type: 'email',
  placeholder: 'Enter email',
  required: true,
  class: 'form-input'
});

// Nested structure
const form = createElement('form', { class: 'login-form' }, [
  createElement('div', { class: 'field' }, [
    createElement('label', {}, ['Email:']),
    createElement('input', { type: 'email', name: 'email' })
  ]),
  createElement('button', { type: 'submit' }, ['Login'])
]);
```

### Diffing Algorithm

The framework compares (diffs) old and new virtual trees to determine minimal DOM changes:

1. **Same tag**: Update props and recursively diff children
2. **Different tag**: Replace entire element
3. **Text nodes**: Update text content if changed
4. **Keyed elements**: Use keys for efficient list updates

```javascript
// Efficient list updates with keys
const todoList = todos.map(todo => 
  createElement('li', { key: todo.id }, [todo.text])
);
```

### Performance Benefits

- **Batched Updates**: Multiple changes are batched into single DOM update
- **Minimal Changes**: Only changed elements are updated
- **Predictable**: Declarative approach makes updates predictable

## State Management

### Store Architecture

The `Store` class provides centralized state management with reactive updates:

```javascript
const store = new Store({
  user: { name: 'John', email: 'john@example.com' },
  todos: [],
  ui: { loading: false, error: null }
});
```

### State Updates

#### Immutable Updates

Always create new state objects to trigger re-renders:

```javascript
// ✅ Correct - creates new object
store.updateState(state => ({
  ...state,
  todos: [...state.todos, newTodo]
}));

// ❌ Wrong - mutates existing state
store.updateState(state => {
  state.todos.push(newTodo);
  return state;
});
```

#### Nested State Updates

Handle nested state carefully:

```javascript
// Update nested user data
store.updateState(state => ({
  ...state,
  user: {
    ...state.user,
    name: 'Jane'
  }
}));

// Complex nested update
store.updateState(state => ({
  ...state,
  todos: state.todos.map(todo =>
    todo.id === targetId
      ? { ...todo, completed: !todo.completed }
      : todo
  )
}));
```

### Reactive Components

Components automatically re-render when connected to store:

```javascript
function TodoApp(state) {
  const { todos, filter } = state;
  
  return createElement('div', {}, [
    createElement('h1', {}, [`${todos.length} todos`]),
    // Component re-renders when todos change
  ]);
}

const ConnectedApp = connect(TodoApp, store);
```

### State Flow

1. **Action** → User interaction or external event
2. **Update** → Call `store.updateState()` or `store.setState()`
3. **Notify** → Store notifies all subscribers
4. **Re-render** → Connected components re-render with new state

## Event System

### Event Delegation

The framework uses global event delegation for performance:

```javascript
// Single listener on document for all clicks
document.addEventListener('click', globalClickHandler);

function globalClickHandler(event) {
  let target = event.target;
  
  // Bubble up to find handlers
  while (target) {
    if (target._handlerId) {
      const handlers = eventRegistry.get(target._handlerId);
      if (handlers.click) {
        handlers.click(event);
      }
    }
    target = target.parentNode;
  }
}
```

### Event Handler Registration

Event handlers are processed during virtual DOM creation:

```javascript
// Props with event handlers
const button = createElement('button', {
  onclick: (e) => console.log('Clicked!'),
  onkeydown: (e) => {
    if (e.key === 'Enter') {
      console.log('Enter pressed');
    }
  }
});

// Framework processes these into:
// 1. Clean props (without event handlers)
// 2. Event registry entry
// 3. Handler ID on DOM element
```

### Event Bubbling

Events bubble naturally through the DOM:

```javascript
const container = createElement('div', {
  onclick: () => console.log('Container clicked')
}, [
  createElement('button', {
    onclick: (e) => {
      console.log('Button clicked');
      // e.stopPropagation() to prevent bubbling
    }
  }, ['Click me'])
]);
```

### Custom Event Patterns

```javascript
// Form handling
const form = createElement('form', {
  onsubmit: (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    handleSubmit(Object.fromEntries(formData));
  }
});

// Keyboard shortcuts
const input = createElement('input', {
  onkeydown: (e) => {
    if (e.ctrlKey && e.key === 's') {
      e.preventDefault();
      saveDocument();
    }
  }
});
```

## Routing System

### Hash-Based Routing

The router uses hash-based routing for SPA navigation:

```javascript
const router = new Router();

router
  .addRoute('#/', () => showHome())
  .addRoute('#/about', () => showAbout())
  .addRoute('#/contact', () => showContact());
```

### Route Parameters

Extract parameters from routes:

```javascript
router.addRoute('#/users/:id', (path) => {
  const segments = path.split('/');
  const userId = segments[segments.length - 1];
  showUser(userId);
});

// Navigate to: #/users/123
// userId will be '123'
```

### Navigation

#### Programmatic Navigation

```javascript
// Navigate to route
router.navigate('#/about');

// Replace current history entry
router.navigate('#/home', true);
```

#### Link Handling

The router automatically intercepts internal links:

```javascript
// These links are handled by the router
createElement('a', { href: '#/about' }, ['About']);
createElement('a', { href: '#/contact' }, ['Contact']);

// External links work normally
createElement('a', { href: 'https://example.com' }, ['External']);
```

### Route Guards

Implement route guards with custom logic:

```javascript
router.addRoute('#/admin', (path) => {
  if (!user.isAdmin) {
    router.navigate('#/login');
    return;
  }
  showAdminPanel();
});
```

### Integration with State

Connect routing to state management:

```javascript
router
  .addRoute('#/', () => store.setState({ currentPage: 'home' }))
  .addRoute('#/about', () => store.setState({ currentPage: 'about' }));

function App(state) {
  switch (state.currentPage) {
    case 'home': return HomePage(state);
    case 'about': return AboutPage(state);
    default: return NotFoundPage();
  }
}
```

## Component Patterns

### Functional Components

Components are pure functions that return virtual DOM:

```javascript
function UserCard(props) {
  const { user, onEdit, onDelete } = props;
  
  return createElement('div', { class: 'user-card' }, [
    createElement('h3', {}, [user.name]),
    createElement('p', {}, [user.email]),
    createElement('div', { class: 'actions' }, [
      createElement('button', { onclick: onEdit }, ['Edit']),
      createElement('button', { onclick: onDelete }, ['Delete'])
    ])
  ]);
}
```

### Component Composition

Build complex UIs by composing components:

```javascript
function UserList(props) {
  const { users, onUserEdit, onUserDelete } = props;
  
  return createElement('div', { class: 'user-list' }, [
    createElement('h2', {}, ['Users']),
    ...users.map(user => 
      UserCard({
        user,
        onEdit: () => onUserEdit(user.id),
        onDelete: () => onUserDelete(user.id)
      })
    )
  ]);
}
```

### Higher-Order Components

Create reusable component logic:

```javascript
function withLoading(Component) {
  return function LoadingWrapper(props) {
    if (props.loading) {
      return createElement('div', { class: 'loading' }, ['Loading...']);
    }
    return Component(props);
  };
}

const UserListWithLoading = withLoading(UserList);
```

### Conditional Rendering

Handle conditional rendering patterns:

```javascript
function ConditionalComponent(props) {
  const { user, isLoggedIn } = props;
  
  return createElement('div', {}, [
    // Conditional elements
    isLoggedIn ? 
      createElement('p', {}, [`Welcome, ${user.name}!`]) :
      createElement('p', {}, ['Please log in']),
    
    // Conditional with null
    user.isAdmin ? 
      createElement('button', {}, ['Admin Panel']) : 
      null,
    
    // Array filtering
    ...menuItems
      .filter(item => item.visible)
      .map(item => MenuItem(item))
  ]);
}
```

## Best Practices

### State Management

- Keep state flat when possible
- Use immutable updates
- Separate UI state from business logic
- Batch related state updates

### Component Design

- Keep components pure and predictable
- Use props for data flow
- Avoid side effects in render functions
- Compose small, focused components

### Performance

- Use keys for list items
- Avoid creating objects in render functions
- Minimize state subscriptions
- Use `connect()` strategically

### Event Handling

- Use event delegation benefits
- Prevent default behavior when needed
- Handle errors in event handlers
- Clean up resources in unmount

**See also:** 
- [API Reference](./api-reference.md) for detailed method documentation
- [Examples](./examples.md) for practical implementations
- [Architecture](./architecture.md) for technical details