// Simple routing system
export class Router {
  constructor() {
    this.routes = [];
    this.currentRoute = null;
    this.notFoundHandler = null;
    
    // Handle browser navigation events
    window.addEventListener('popstate', () => this.handleRouteChange());
    
    // Intercept link clicks for SPA navigation
    document.addEventListener('click', (e) => {
      if (e.target.tagName === 'A' && e.target.getAttribute('href')) {
        const href = e.target.getAttribute('href');
        
        // Only handle internal links
        if (href.startsWith('/') || href.startsWith('#')) {
          e.preventDefault();
          this.navigate(href);
        }
      }
    });
  }
  
  // Add a route
  addRoute(path, handler) {
    this.routes.push({ path, handler });
    return this;
  }
  
  // Set 404 handler
  setNotFound(handler) {
    this.notFoundHandler = handler;
    return this;
  }
  
  // Navigate to a route
  navigate(path, replace = false) {
    const method = replace ? 'replaceState' : 'pushState';
    window[history][method]({}, '', path);
    this.handleRouteChange();
  }
  
  // Handle route change
  handleRouteChange() {
    const path = window.location.pathname + window.location.hash;
    
    // Find matching route
    const route = this.routes.find(route => {
      if (route.path === '*') return true;
      
      // Simple path matching (could be enhanced with params)
      if (route.path === path) return true;
      
      // Support for hash routes
      if (route.path === window.location.hash) return true;
      
      return false;
    });
    
    if (route) {
      this.currentRoute = route;
      route.handler(path);
    } else if (this.notFoundHandler) {
      this.notFoundHandler(path);
    }
  }
  
  // Initialize router
  init() {
    this.handleRouteChange();
    return this;
  }
}