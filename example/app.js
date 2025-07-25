import { createElement, createApp, Store, Router } from '../src/framework.js';

// Storage utilities
const storage = {
  save(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
      console.warn('Failed to save to localStorage:', error);
    }
  },
  
  load(key, defaultValue = 'all') {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
      console.warn('Failed to load from localStorage:', error);
      return defaultValue;
    }
  }
};

// Initial state with localStorage
const initialState = {
  todos: storage.load('todos', []),
  filter: storage.load('filter', 'all')
};

// Create store
const store = new Store(initialState);

// Create router
const router = new Router();

// Actions with persistence
const actions = {
  addTodo(text) {
    if (!text.trim()) return;
    
    store.updateState(state => ({
      ...state,
      todos: [
        ...state.todos,
        {
          id: Date.now(),
          text,
          completed: false,
          editing: false
        }
      ]
    }));
       
    // Save to localStorage
    const newState = store.getState();
    storage.save('todos', newState.todos);
  },
  
  toggleTodo(id) {
    store.updateState(state => ({
      ...state,
      todos: state.todos.map(todo => 
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    }));

    const newState = store.getState();
    storage.save('todos', newState.todos);
  },
  
  removeTodo(id) {
    store.updateState(state => ({
      ...state,
      todos: state.todos.filter(todo => todo.id !== id)
    }));
    
    const newState = store.getState();
    storage.save('todos', newState.todos);
  },
  
  editTodo(id) {
    store.updateState(state => ({
      ...state,
      todos: state.todos.map(todo => 
        todo.id === id ? { ...todo, editing: true } : { ...todo, editing: false }
      )
    }));
    
    const newState = store.getState();
    storage.save('todos', newState.todos);
  },
  
  updateTodo(id, text) {
    if (!text.trim()) {
      actions.removeTodo(id);
      return;
    }
    
    store.updateState(state => ({
      ...state,
      todos: state.todos.map(todo => 
        todo.id === id ? { ...todo, text, editing: false } : todo
      )
    }));
    
    const newState = store.getState();
    storage.save('todos', newState.todos);
  },
  
  cancelEdit(id) {
    store.updateState(state => ({
      ...state,
      todos: state.todos.map(todo => 
        todo.id === id ? { ...todo, editing: false } : todo
      )
    }));
    
    const newState = store.getState();
    storage.save('todos', newState.todos);
  },
  
  clearCompleted() {
    store.updateState(state => ({
      ...state,
      todos: state.todos.filter(todo => !todo.completed)
    }));
    
    const newState = store.getState();
    storage.save('todos', newState.todos);
  },
  
  setFilter(filter) {
    store.updateState(state => ({
      ...state,
      filter
    }));
    
    storage.save('filter', filter);
    
    storage.save('filter', filter);
  }
};

// Components
function TodoApp(state) {
  const { todos, filter } = state;
  const activeTodos = todos.filter(todo => !todo.completed);
  const filteredTodos = filterTodos(todos, filter);
  
  return createElement('section', { class: 'todoapp' }, [
    createElement('header', { class: 'header' }, [
      createElement('h1', {}, ['todos']),
      createElement('input', {
        class: 'new-todo',
        placeholder: 'What needs to be done?',
        autofocus: true,
        onkeydown: (e) => {
          if (e.key === 'Enter') {
            actions.addTodo(e.target.value);
            e.target.value = '';
          }
        }
      })
    ]),
    
    todos.length > 0 ? createElement('section', { class: 'main' }, [
      createElement('input', {
        id: 'toggle-all',
        class: 'toggle-all',
        type: 'checkbox',
        checked: activeTodos.length === 0,
        onchange: (e) => {
          const setCompleted = e.target.checked;
          todos.forEach(todo => {
            if (todo.completed !== setCompleted) {
              actions.toggleTodo(todo.id);
            }
          });
        }
      }),
      createElement('label', { 
        onclick: (e) => {
          // Get fresh state data
          const currentState = store.getState();
          const currentTodos = currentState.todos;
          const currentActiveTodos = currentTodos.filter(todo => !todo.completed);
          
          // Determine if we should mark all complete
          const shouldMarkAllComplete = currentActiveTodos.length > 0;
          
          // Toggle todos that need to change state
          currentTodos.forEach(todo => {
            if (todo.completed !== shouldMarkAllComplete) {
              actions.toggleTodo(todo.id);
            }
          });
        }
      }, ['Mark all as complete']),
      createElement('ul', { class: 'todo-list' }, 
        filteredTodos.map(todo => TodoItem(todo))
      )
    ]) : null,
    
    todos.length > 0 ? createElement('footer', { class: 'footer' }, [
      createElement('span', { class: 'todo-count' }, [
        createElement('strong', {}, [activeTodos.length.toString()]),
        ` item${activeTodos.length !== 1 ? 's' : ''} left`
      ]),
      createElement('ul', { class: 'filters' }, [
        createElement('li', {}, [
          createElement('a', { 
            href: '#/',
            class: filter === 'all' ? 'selected' : '',
            onclick: () => actions.setFilter('all')
          }, ['All'])
        ]),
        createElement('li', {}, [
          createElement('a', { 
            href: '#/active',
            class: filter === 'active' ? 'selected' : '',
            onclick: () => actions.setFilter('active')
          }, ['Active'])
        ]),
        createElement('li', {}, [
          createElement('a', { 
            href: '#/completed',
            class: filter === 'completed' ? 'selected' : '',
            onclick: () => actions.setFilter('completed')
          }, ['Completed'])
        ])
      ]),
      todos.some(todo => todo.completed) ? 
        createElement('button', { 
          class: 'clear-completed',
          onclick: () => actions.clearCompleted()
        }, ['Clear completed']) : null
    ]) : null
  ]);
}

function TodoItem(todo) {
  const classes = [todo.completed && 'completed', todo.editing && 'editing'].filter(Boolean).join(' ');
  
  return createElement('li', { 
    class: classes,
    key: todo.id
  }, [
    createElement('div', { class: 'view' }, [
      createElement('input', { 
        class: 'toggle', 
        type: 'checkbox', 
        checked: todo.completed,
        onchange: () => actions.toggleTodo(todo.id)
      }),
      createElement('label', {
        ondblclick: () => actions.editTodo(todo.id)
      }, [todo.text]),
      createElement('button', { 
        class: 'destroy',
        onclick: () => actions.removeTodo(todo.id)
      })
    ]),
    todo.editing ? createElement('input', {
      class: 'edit',
      value: todo.text,
      focus: true,
      onkeydown: (e) => {
        if (e.key === 'Enter') {
          actions.updateTodo(todo.id, e.target.value);
        } else if (e.key === 'Escape') {
          actions.cancelEdit(todo.id);
        }
      },
      onblur: (e) => {
        actions.updateTodo(todo.id, e.target.value);
      }
    }) : null
  ]);
}

// Helper functions
function filterTodos(todos, filter) {
  switch (filter) {
    case 'active':
      return todos.filter(todo => !todo.completed);
    case 'completed':
      return todos.filter(todo => todo.completed);
    default:
      return todos;
  }
}

// Set up routes
router
  .addRoute('#/', () => actions.setFilter('all'))
  .addRoute('#/active', () => actions.setFilter('active'))
  .addRoute('#/completed', () => actions.setFilter('completed'));

// Create and mount app
const app = createApp(TodoApp, { store, router });
app.mount('#app');
