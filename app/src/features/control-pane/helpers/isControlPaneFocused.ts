// Asks the document, because activePane is reset while a menu of the desktop app
// takes the focus of the window
export const isControlPaneFocused = () =>
  document.activeElement?.closest('[data-pane="control"]') != null
