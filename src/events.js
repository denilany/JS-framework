// Custom event handling system
const eventRegistry = new Map();
let nextHandlerId = 1;

// Initialize global event delegation
export function initEventSystem() {
  const eventTypes = ['click', 'dblclick', 'input', 'change', 'keyup', 'keydown', 'submit', 'blur', 'focus'];
  
  eventTypes.forEach(type => {
    document.addEventListener(type, event => {
      let target = event.target;
      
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

// Register event handlers for a DOM element
export function registerEvents(el, events) {
  if (!events || Object.keys(events).length === 0) return;
  
  const handlerId = nextHandlerId++;
  el._handlerId = handlerId;
  
  eventRegistry.set(handlerId, events);
  
  return handlerId;
}

// Remove event handlers for a DOM element
export function unregisterEvents(el) {
  if (el._handlerId) {
    eventRegistry.delete(el._handlerId);
    delete el._handlerId;
  }
}

// Process event handlers in virtual DOM props
export function processEventHandlers(props) {
  const events = {};
  const cleanProps = { ...props };
  
  Object.keys(props).forEach(key => {
    if (key.startsWith('on') && typeof props[key] === 'function') {
      const eventName = key.slice(2).toLowerCase();
      events[eventName] = props[key];
      delete cleanProps[key];
    }
  });
  
  if (Object.keys(events).length > 0) {
    cleanProps._handler = events;
  }
  
  return { cleanProps, events };
}