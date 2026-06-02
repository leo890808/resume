if (typeof ResizeObserver === "undefined") {
  global.ResizeObserver = class implements ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}
