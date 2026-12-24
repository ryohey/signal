export const isTextField = (target: EventTarget | null) =>
  target instanceof Element &&
  target.matches(
    "textarea, [contenteditable], input:not([type=range], [type=checkbox], [type=radio], [type=button])",
  )
