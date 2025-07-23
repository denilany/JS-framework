import { createElement, createApp, Store, Router } from '../src/framework.js';

// Initial state
const initialState = {
  todos: [],
  filter: 'all'
};

// Create store
const store = new Store(initialState);

// Create router
const router = new Router();

// Actions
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
          completed: false
        }
      ]
    }));
  },
  
  toggleTodo(id) {
    store.updateState(state => ({
      ...state,
      todos: state.todos.map(todo => 
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    }));
  },
  
  removeTodo(id) {
    store.updateState(state => ({
      ...state,
      todos: state.todos.filter(todo => todo.id !== id)
    }));
  },
  
  clearCompleted() {
    store.updateState(state => ({
      ...state,
      todos: state.todos.filter(todo => !todo.completed)
    }));
  },
  
  setFilter(filter) {
    store.updateState(state => ({
      ...state,
      filter
    }));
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
      createElement('label', { for: 'toggle-all' }, ['Mark all as complete']),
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
  return createElement('li', { 
    class: todo.completed ? 'completed' : '',
    key: todo.id
  }, [
    createElement('div', { class: 'view' }, [
      createElement('input', { 
        class: 'toggle', 
        type: 'checkbox', 
        checked: todo.completed,
        onchange: () => actions.toggleTodo(todo.id)
      }),
      createElement('label', {}, [todo.text]),
      createElement('button', { 
        class: 'destroy',
        onclick: () => actions.removeTodo(todo.id)
      })
    ])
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