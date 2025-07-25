// Virtual DOM implementation
export class VNode {
  constructor(tag, props = {}, children = []) {
    this.tag = tag;
    this.props = props;
    this.children = children;
    this.key = props.key || null;
    this.el = null; // Reference to real DOM element
  }
}

// Create a virtual node
export function h(tag, props = {}, children = []) {
  if (!Array.isArray(children)) {
    children = children != null ? [children] : [];
  }
  
  // Process children to convert strings to text nodes and filter nulls
  children = children
    .filter(child => child != null)
    .map(child => 
      typeof child === 'string' || typeof child === 'number'
        ? new VNode('#text', {}, [String(child)])
        : child
    );
  
  return new VNode(tag, props, children);
}

// Render virtual DOM to real DOM
export function render(vnode, container) {
  const el = createDom(vnode);
  container.appendChild(el);
  return el;
}

// Create real DOM from virtual node
export function createDom(vnode) {
  // Handle null/undefined vnodes
  if (!vnode) {
    return document.createTextNode('');
  }
  
  if (vnode.tag === '#text') {
    vnode.el = document.createTextNode(vnode.children[0]);
    return vnode.el;
  }
  
  const el = document.createElement(vnode.tag);
  vnode.el = el;
  
  // Set properties
  setProps(el, vnode.props);
  
  // Register event handlers if present
  if (vnode.props && vnode.props._handler && window.registerEvents) {
    window.registerEvents(el, vnode.props._handler);
  }
  
  // Create children, filtering out null/undefined
  vnode.children.filter(child => child != null).forEach(child => {
    el.appendChild(createDom(child));
  });
  
  return el;
}

// Update DOM with new virtual node
export function patch(oldVnode, newVnode, container) {
  if (!oldVnode) {
    render(newVnode, container);
    return newVnode;
  }
  
  if (oldVnode.tag !== newVnode.tag) {
    const el = createDom(newVnode);
    container.replaceChild(el, oldVnode.el);
    return newVnode;
  }
  
  // Same tag, update properties and children
  newVnode.el = oldVnode.el;
  
  if (newVnode.tag === '#text') {
    if (newVnode.children[0] !== oldVnode.children[0]) {
      oldVnode.el.nodeValue = newVnode.children[0];
    }
    return newVnode;
  }
  
  // Update props
  updateProps(newVnode.el, oldVnode.props, newVnode.props);
  
  // Update children
  updateChildren(newVnode.el, oldVnode.children, newVnode.children);
  
  return newVnode;
}

// Set element properties
function setProps(el, props) {
  Object.keys(props).forEach(key => {
    if (key === 'style' && typeof props[key] === 'object') {
      Object.assign(el.style, props[key]);
    } else if (key === 'class' || key === 'className') {
      el.className = props[key];
    } else if (key === 'key' || key === '_handler') {
      // Skip internal properties
    } else if (key.startsWith('on')) {
      // Event handlers are managed by our event system
    } else if (key === 'checked' || key === 'selected' || key === 'disabled') {
      // Boolean properties should be set as DOM properties, not attributes
      el[key] = props[key];
    } else if (key === 'focus' && props[key]) {
      // Custom focus management
      setTimeout(() => el.focus(), 0);
    } else {
      el.setAttribute(key, props[key]);
    }
  });
}

// Update element properties
function updateProps(el, oldProps, newProps) {
  // Remove old props
  Object.keys(oldProps).forEach(key => {
    if (!(key in newProps) && key !== 'key' && key !== '_handler') {
      if (key === 'className' || key === 'class') {
        el.className = '';
      } else if (key === 'checked' || key === 'selected' || key === 'disabled') {
        el[key] = false;
      } else if (!key.startsWith('on')) {
        el.removeAttribute(key);
      }
    }
  });
  
  // Set new props
  setProps(el, newProps);
}

// Update children elements
function updateChildren(parentEl, oldChildren, newChildren) {
  // Filter out null children
  oldChildren = oldChildren.filter(child => child != null);
  newChildren = newChildren.filter(child => child != null);
  
  // Use keyed diffing if keys are present
  const hasKeys = newChildren.some(child => child.key != null);
  
  if (hasKeys) {
    updateChildrenWithKeys(parentEl, oldChildren, newChildren);
  } else {
    updateChildrenByPosition(parentEl, oldChildren, newChildren);
  }
}

// Update children using keys for efficient diffing
function updateChildrenWithKeys(parentEl, oldChildren, newChildren) {
  const oldKeyMap = new Map();
  oldChildren.forEach((child, index) => {
    if (child.key != null) {
      oldKeyMap.set(child.key, { child, index });
    }
  });
  
  const newKeySet = new Set(newChildren.map(child => child.key));
  
  // Remove old children that are no longer present
  oldChildren.forEach(child => {
    if (child.key != null && !newKeySet.has(child.key)) {
      parentEl.removeChild(child.el);
    }
  });
  
  // Update or create new children
  newChildren.forEach((newChild, index) => {
    const oldEntry = oldKeyMap.get(newChild.key);
    
    if (oldEntry) {
      // Update existing child
      const patchedChild = patch(oldEntry.child, newChild, parentEl);
      
      // Move to correct position if needed
      const currentIndex = Array.from(parentEl.children).indexOf(patchedChild.el);
      if (currentIndex !== index) {
        const referenceNode = parentEl.children[index] || null;
        parentEl.insertBefore(patchedChild.el, referenceNode);
      }
    } else {
      // Create new child
      const newEl = createDom(newChild);
      const referenceNode = parentEl.children[index] || null;
      parentEl.insertBefore(newEl, referenceNode);
    }
  });
}

// Update children by position (fallback for non-keyed elements)
function updateChildrenByPosition(parentEl, oldChildren, newChildren) {
  const minLen = Math.min(oldChildren.length, newChildren.length);
  
  // Update existing children
  for (let i = 0; i < minLen; i++) {
    patch(oldChildren[i], newChildren[i], parentEl);
  }
  
  // Remove extra old children
  if (oldChildren.length > newChildren.length) {
    oldChildren.slice(newChildren.length).forEach(child => {
      parentEl.removeChild(child.el);
    });
  }
  
  // Add new children
  if (newChildren.length > oldChildren.length) {
    newChildren.slice(oldChildren.length).forEach(child => {
      parentEl.appendChild(createDom(child));
    });
  }
}
