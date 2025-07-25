# Examples and Tutorials

Practical examples and tutorials to help you master the Vanilla JS Framework.

## Basic Examples

### Hello World

The simplest possible application:

```javascript
import { createElement, createApp, Store } from './src/framework.js';

function HelloWorld() {
  return createElement('h1', {}, ['Hello, World!']);
}

const app = createApp(HelloWorld);
app.mount('#app');
```

### Counter with State

A simple counter demonstrating state management:

```javascript
import { createElement, createApp, Store } from './src/framework.js';

function Counter(state) {
  return createElement('div', { class: 'counter' }, [
    createElement('h2', {}, [`Count: ${state.count}`]),
    createElement('div', { class: 'buttons' }, [
      createElement('button', {
        onclick: () => store.updateState(s => ({ ...s, count: s.count - 1 }))
      }, ['-']),
      createElement('button', {
        onclick: () => store.updateState(s => ({ ...s, count: 0 }))
      }, ['Reset']),
      createElement('button', {
        onclick: () => store.updateState(s => ({ ...s, count: s.count + 1 }))
      }, ['+'])
    ])
  ]);
}

const store = new Store({ count: 0 });
const app = createApp(Counter, { store });
app.mount('#app');
```

## Form Handling

### Contact Form

Complete form with validation:

```javascript
import { createElement, createApp, Store } from './src/framework.js';

function ContactForm(state) {
  const { form, errors, submitting } = state;
  
  return createElement('form', {
    class: 'contact-form',
    onsubmit: handleSubmit
  }, [
    createElement('h2', {}, ['Contact Us']),
    
    // Name field
    createElement('div', { class: 'field' }, [
      createElement('label', {}, ['Name:']),
      createElement('input', {
        type: 'text',
        name: 'name',
        value: form.name,
        class: errors.name ? 'error' : '',
        oninput: (e) => updateField('name', e.target.value)
      }),
      errors.name ? createElement('span', { class: 'error-msg' }, [errors.name]) : null
    ]),
    
    // Email field
    createElement('div', { class: 'field' }, [
      createElement('label', {}, ['Email:']),
      createElement('input', {
        type: 'email',
        name: 'email',
        value: form.email,
        class: errors.email ? 'error' : '',
        oninput: (e) => updateField('email', e.target.value)
      }),
      errors.email ? createElement('span', { class: 'error-msg' }, [errors.email]) : null
    ]),
    
    // Message field
    createElement('div', { class: 'field' }, [
      createElement('label', {}, ['Message:']),
      createElement('textarea', {
        name: 'message',
        value: form.message,
        rows: 4,
        class: errors.message ? 'error' : '',
        oninput: (e) => updateField('message', e.target.value)
      }),
      errors.message ? createElement('span', { class: 'error-msg' }, [errors.message]) : null
    ]),
    
    // Submit button
    createElement('button', {
      type: 'submit',
      disabled: submitting,
      class: submitting ? 'loading' : ''
    }, [submitting ? 'Sending...' : 'Send Message'])
  ]);
}

// Actions
function updateField(field, value) {
  store.updateState(state => ({
    ...state,
    form: { ...state.form, [field]: value },
    errors: { ...state.errors, [field]: null }
  }));
}

function validateForm(form) {
  const errors = {};
  
  if (!form.name.trim()) errors.name = 'Name is required';
  if (!form.email.trim()) errors.email = 'Email is required';
  else if (!/\S+@\S+\.\S+/.test(form.email)) errors.email = 'Email is invalid';
  if (!form.message.trim()) errors.message = 'Message is required';
  
  return errors;
}

async function handleSubmit(e) {
  e.preventDefault();
  
  const state = store.getState();
  const errors = validateForm(state.form);
  
  if (Object.keys(errors).length > 0) {
    store.setState({ errors });
    return;
  }
  
  store.setState({ submitting: true, errors: {} });
  
  try {
    await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(state.form)
    });
    
    // Reset form on success
    store.setState({
      form: { name: '', email: '', message: '' },
      submitting: false
    });
    
    alert('Message sent successfully!');
  } catch (error) {
    store.setState({ 
      submitting: false,
      errors: { submit: 'Failed to send message. Please try again.' }
    });
  }
}

const store = new Store({
  form: { name: '', email: '', message: '' },
  errors: {},
  submitting: false
});

const app = createApp(ContactForm, { store });
app.mount('#app');
```

## List Management

### Dynamic Todo List

Advanced todo list with filtering and persistence:

```javascript
import { createElement, createApp, Store, Router } from './src/framework.js';

function TodoApp(state) {
  const { todos, filter, newTodo } = state;
  const filteredTodos = getFilteredTodos(todos, filter);
  const stats = getTodoStats(todos);
  
  return createElement('div', { class: 'todo-app' }, [
    // Header
    createElement('header', {}, [
      createElement('h1', {}, ['Advanced Todo List']),
      createElement('div', { class: 'add-todo' }, [
        createElement('input', {
          type: 'text',
          placeholder: 'What needs to be done?',
          value: newTodo,
          oninput: (e) => store.setState({ newTodo: e.target.value }),
          onkeydown: (e) => {
            if (e.key === 'Enter' && newTodo.trim()) {
              addTodo(newTodo.trim());
              store.setState({ newTodo: '' });
            }
          }
        }),
        createElement('button', {
          onclick: () => {
            if (newTodo.trim()) {
              addTodo(newTodo.trim());
              store.setState({ newTodo: '' });
            }
          }
        }, ['Add'])
      ])
    ]),
    
    // Filters
    createElement('nav', { class: 'filters' }, [
      createElement('button', {
        class: filter === 'all' ? 'active' : '',
        onclick: () => setFilter('all')
      }, ['All']),
      createElement('button', {
        class: filter === 'active' ? 'active' : '',
        onclick: () => setFilter('active')
      }, ['Active']),
      createElement('button', {
        class: filter === 'completed' ? 'active' : '',
        onclick: () => setFilter('completed')
      }, ['Completed'])
    ]),
    
    // Todo list
    createElement('ul', { class: 'todo-list' }, 
      filteredTodos.map(todo => TodoItem(todo))
    ),
    
    // Stats
    createElement('footer', { class: 'stats' }, [
      createElement('span', {}, [`${stats.active} active, ${stats.completed} completed`]),
      stats.completed > 0 ? createElement('button', {
        onclick: clearCompleted
      }, ['Clear Completed']) : null
    ])
  ]);
}

function TodoItem(todo) {
  return createElement('li', {
    key: todo.id,
    class: todo.completed ? 'completed' : ''
  }, [
    createElement('input', {
      type: 'checkbox',
      checked: todo.completed,
      onchange: () => toggleTodo(todo.id)
    }),
    createElement('span', {
      class: 'todo-text',
      ondblclick: () => startEdit(todo.id)
    }, [todo.text]),
    createElement('button', {
      class: 'delete',
      onclick: () => deleteTodo(todo.id)
    }, ['×'])
  ]);
}

// Actions
function addTodo(text) {
  store.updateState(state => ({
    ...state,
    todos: [...state.todos, {
      id: Date.now(),
      text,
      completed: false,
      createdAt: new Date().toISOString()
    }]
  }));
  saveTodos();
}

function toggleTodo(id) {
  store.updateState(state => ({
    ...state,
    todos: state.todos.map(todo =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    )
  }));
  saveTodos();
}

function deleteTodo(id) {
  store.updateState(state => ({
    ...state,
    todos: state.todos.filter(todo => todo.id !== id)
  }));
  saveTodos();
}

function setFilter(filter) {
  store.setState({ filter });
  router.navigate(`#/${filter}`);
}

function clearCompleted() {
  store.updateState(state => ({
    ...state,
    todos: state.todos.filter(todo => !todo.completed)
  }));
  saveTodos();
}

// Utilities
function getFilteredTodos(todos, filter) {
  switch (filter) {
    case 'active': return todos.filter(todo => !todo.completed);
    case 'completed': return todos.filter(todo => todo.completed);
    default: return todos;
  }
}

function getTodoStats(todos) {
  return {
    total: todos.length,
    active: todos.filter(todo => !todo.completed).length,
    completed: todos.filter(todo => todo.completed).length
  };
}

function saveTodos() {
  const state = store.getState();
  localStorage.setItem('todos', JSON.stringify(state.todos));
}

function loadTodos() {
  try {
    const saved = localStorage.getItem('todos');
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

// Setup
const store = new Store({
  todos: loadTodos(),
  filter: 'all',
  newTodo: ''
});

const router = new Router();
router
  .addRoute('#/all', () => setFilter('all'))
  .addRoute('#/active', () => setFilter('active'))
  .addRoute('#/completed', () => setFilter('completed'))
  .addRoute('#/', () => setFilter('all'));

const app = createApp(TodoApp, { store, router });
app.mount('#app');
router.init();
```

## Routing Examples

### Multi-Page Application

Complete SPA with multiple pages and navigation:

```javascript
import { createElement, createApp, Store, Router } from './src/framework.js';

function App(state) {
  const { currentPage, user } = state;
  
  return createElement('div', { class: 'app' }, [
    Navigation(state),
    createElement('main', {}, [
      renderPage(currentPage, state)
    ])
  ]);
}

function Navigation(state) {
  const { currentPage, user } = state;
  
  return createElement('nav', { class: 'navigation' }, [
    createElement('div', { class: 'nav-brand' }, [
      createElement('a', { href: '#/' }, ['My App'])
    ]),
    createElement('ul', { class: 'nav-links' }, [
      createElement('li', {}, [
        createElement('a', {
          href: '#/',
          class: currentPage === 'home' ? 'active' : ''
        }, ['Home'])
      ]),
      createElement('li', {}, [
        createElement('a', {
          href: '#/about',
          class: currentPage === 'about' ? 'active' : ''
        }, ['About'])
      ]),
      user ? createElement('li', {}, [
        createElement('a', {
          href: '#/profile',
          class: currentPage === 'profile' ? 'active' : ''
        }, ['Profile'])
      ]) : createElement('li', {}, [
        createElement('a', {
          href: '#/login',
          class: currentPage === 'login' ? 'active' : ''
        }, ['Login'])
      ])
    ])
  ]);
}

function renderPage(page, state) {
  switch (page) {
    case 'home': return HomePage(state);
    case 'about': return AboutPage(state);
    case 'login': return LoginPage(state);
    case 'profile': return ProfilePage(state);
    default: return NotFoundPage();
  }
}

function HomePage(state) {
  return createElement('div', { class: 'page home' }, [
    createElement('h1', {}, ['Welcome Home']),
    createElement('p', {}, ['This is the home page of our application.']),
    state.user ? 
      createElement('p', {}, [`Hello, ${state.user.name}!`]) :
      createElement('p', {}, [
        'Please ',
        createElement('a', { href: '#/login' }, ['login']),
        ' to continue.'
      ])
  ]);
}

function AboutPage() {
  return createElement('div', { class: 'page about' }, [
    createElement('h1', {}, ['About Us']),
    createElement('p', {}, ['Learn more about our company and mission.']),
    createElement('div', { class: 'team' }, [
      createElement('h2', {}, ['Our Team']),
      createElement('div', { class: 'team-grid' }, [
        TeamMember({ name: 'John Doe', role: 'CEO' }),
        TeamMember({ name: 'Jane Smith', role: 'CTO' }),
        TeamMember({ name: 'Bob Johnson', role: 'Designer' })
      ])
    ])
  ]);
}

function TeamMember({ name, role }) {
  return createElement('div', { class: 'team-member' }, [
    createElement('h3', {}, [name]),
    createElement('p', {}, [role])
  ]);
}

function LoginPage(state) {
  const { loginForm, loginError } = state;
  
  return createElement('div', { class: 'page login' }, [
    createElement('h1', {}, ['Login']),
    createElement('form', {
      class: 'login-form',
      onsubmit: handleLogin
    }, [
      createElement('div', { class: 'field' }, [
        createElement('label', {}, ['Username:']),
        createElement('input', {
          type: 'text',
          value: loginForm.username,
          oninput: (e) => updateLoginForm('username', e.target.value)
        })
      ]),
      createElement('div', { class: 'field' }, [
        createElement('label', {}, ['Password:']),
        createElement('input', {
          type: 'password',
          value: loginForm.password,
          oninput: (e) => updateLoginForm('password', e.target.value)
        })
      ]),
      loginError ? createElement('div', { class: 'error' }, [loginError]) : null,
      createElement('button', { type: 'submit' }, ['Login'])
    ])
  ]);
}

function ProfilePage(state) {
  const { user } = state;
  
  if (!user) {
    router.navigate('#/login');
    return null;
  }
  
  return createElement('div', { class: 'page profile' }, [
    createElement('h1', {}, ['Profile']),
    createElement('div', { class: 'user-info' }, [
      createElement('p', {}, [`Name: ${user.name}`]),
      createElement('p', {}, [`Email: ${user.email}`]),
      createElement('p', {}, [`Member since: ${user.joinDate}`])
    ]),
    createElement('button', {
      onclick: logout
    }, ['Logout'])
  ]);
}

function NotFoundPage() {
  return createElement('div', { class: 'page not-found' }, [
    createElement('h1', {}, ['404 - Page Not Found']),
    createElement('p', {}, ['The page you are looking for does not exist.']),
    createElement('a', { href: '#/' }, ['Go Home'])
  ]);
}

// Actions
function updateLoginForm(field, value) {
  store.updateState(state => ({
    ...state,
    loginForm: { ...state.loginForm, [field]: value }
  }));
}

async function handleLogin(e) {
  e.preventDefault();
  const { loginForm } = store.getState();
  
  try {
    // Simulate API call
    const response = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(loginForm)
    });
    
    if (response.ok) {
      const user = await response.json();
      store.setState({
        user,
        loginForm: { username: '', password: '' },
        loginError: null
      });
      router.navigate('#/profile');
    } else {
      store.setState({ loginError: 'Invalid credentials' });
    }
  } catch (error) {
    store.setState({ loginError: 'Login failed. Please try again.' });
  }
}

function logout() {
  store.setState({ user: null });
  router.navigate('#/');
}

// Setup
const store = new Store({
  currentPage: 'home',
  user: null,
  loginForm: { username: '', password: '' },
  loginError: null
});

const router = new Router();
router
  .addRoute('#/', () => store.setState({ currentPage: 'home' }))
  .addRoute('#/about', () => store.setState({ currentPage: 'about' }))
  .addRoute('#/login', () => store.setState({ currentPage: 'login' }))
  .addRoute('#/profile', () => store.setState({ currentPage: 'profile' }))
  .setNotFound(() => store.setState({ currentPage: 'not-found' }));

const app = createApp(App, { store, router });
app.mount('#app');
router.init();
```

## Advanced Patterns

### Component with Local State

Managing component-specific state:

```javascript
function createStatefulComponent(initialState) {
  let localState = { ...initialState };
  let mounted = false;
  let container = null;
  let currentVNode = null;
  
  function setState(updates) {
    localState = { ...localState, ...updates };
    if (mounted) render();
  }
  
  function render() {
    const newVNode = Component(localState, setState);
    if (currentVNode && container) {
      currentVNode = patch(currentVNode, newVNode, container);
    }
  }
  
  function Component(state, setState) {
    return createElement('div', { class: 'stateful-component' }, [
      createElement('h3', {}, [`Local count: ${state.count}`]),
      createElement('button', {
        onclick: () => setState({ count: state.count + 1 })
      }, ['Increment Local'])
    ]);
  }
  
  return {
    mount(containerEl) {
      container = containerEl;
      mounted = true;
      currentVNode = render();
      container.appendChild(createDom(currentVNode));
    },
    unmount() {
      if (container && currentVNode) {
        container.removeChild(currentVNode.el);
      }
      mounted = false;
      container = null;
      currentVNode = null;
    }
  };
}

// Usage
const statefulComponent = createStatefulComponent({ count: 0 });
statefulComponent.mount(document.getElementById('app'));
```

### Error Boundaries

Handling component errors gracefully:

```javascript
function withErrorBoundary(Component) {
  return function ErrorBoundary(props) {
    try {
      return Component(props);
    } catch (error) {
      console.error('Component error:', error);
      return createElement('div', { class: 'error-boundary' }, [
        createElement('h3', {}, ['Something went wrong']),
        createElement('p', {}, ['Please refresh the page or try again later.']),
        createElement('details', {}, [
          createElement('summary', {}, ['Error details']),
          createElement('pre', {}, [error.toString()])
        ])
      ]);
    }
  };
}

// Usage
const SafeComponent = withErrorBoundary(RiskyComponent);
```

### Async Data Loading

Loading data with loading states:

```javascript
function DataLoader(props) {
  const { url, render } = props;
  const [state, setState] = useState({
    data: null,
    loading: true,
    error: null
  });
  
  // Simulate useEffect
  if (state.loading && !state.data && !state.error) {
    loadData(url).then(
      data => setState({ data, loading: false, error: null }),
      error => setState({ data: null, loading: false, error })
    );
  }
  
  if (state.loading) {
    return createElement('div', { class: 'loading' }, ['Loading...']);
  }
  
  if (state.error) {
    return createElement('div', { class: 'error' }, [
      'Error: ', state.error.message
    ]);
  }
  
  return render(state.data);
}

async function loadData(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }
  return response.json();
}

// Usage
function UserProfile() {
  return DataLoader({
    url: '/api/user/profile',
    render: (user) => createElement('div', {}, [
      createElement('h2', {}, [user.name]),
      createElement('p', {}, [user.email])
    ])
  });
}
```

## Testing Examples

### Component Testing

```javascript
// Simple test helper
function renderComponent(component, props = {}) {
  const container = document.createElement('div');
  const vnode = component(props);
  render(vnode, container);
  return container;
}

// Test example
function testCounter() {
  const store = new Store({ count: 0 });
  const container = renderComponent(Counter, store.getState());
  
  // Check initial render
  const countDisplay = container.querySelector('.count');
  console.assert(countDisplay.textContent === '0', 'Initial count should be 0');
  
  // Simulate button click
  const incrementButton = container.querySelector('.increment');
  incrementButton.click();
  
  // Check updated state
  console.assert(store.getState().count === 1, 'Count should increment');
  
  console.log('Counter test passed!');
}

testCounter();
```

**See also:**
- [Core Concepts](./core-concepts.md) for understanding the fundamentals
- [API Reference](./api-reference.md) for method details
- [Architecture](./architecture.md) for implementation insights