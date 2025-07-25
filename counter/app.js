import { createElement, createApp, Store } from '../src/framework.js';

// Storage utilities
const storage = {
  save(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
      console.warn('Failed to save to localStorage:', error);
    }
  },
  
  load(key, defaultValue = null) {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
      console.warn('Failed to load from localStorage:', error);
      return defaultValue;
    }
  }
};

// Initial state
const initialState = {
  count: storage.load('count', 0),
};

// Create store
const store = new Store(initialState);

// Actions
const actions = {
  increment() {
    store.updateState(state => ({
      ...state,
      count: state.count + 1
    }));

    const newState = store.getState();
    storage.save('count', newState.count);
  },
  
  decrement() {
    store.updateState(state => ({
      ...state,
      count: state.count - 1
    }));

    const newState = store.getState();
    storage.save('count', newState.count);
  },
  
  reset() {
    store.updateState(state => ({
      ...state,
      count: 0
    }));

    const newState = store.getState();
    storage.save('count', newState.count);
  }
};

// Counter component
function Counter(state) {
  const { count } = state;
  
  return createElement('div', { class: 'counter-app' }, [
    createElement('h1', {}, ['Counter App']),
    createElement('div', { class: 'counter-display' }, [
      createElement('span', { class: 'count' }, [count.toString()])
    ]),
    createElement('div', { class: 'counter-controls' }, [
      createElement('button', {
        class: 'btn btn-decrement',
        onclick: () => actions.decrement()
      }, ['-']),
      createElement('button', {
        class: 'btn btn-reset',
        onclick: () => actions.reset()
      }, ['Reset']),
      createElement('button', {
        class: 'btn btn-increment',
        onclick: () => actions.increment()
      }, ['+'])
    ])
  ]);
}

// Create and mount app
const app = createApp(Counter, { store });
app.mount('#app');