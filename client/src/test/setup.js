import '@testing-library/jest-dom/vitest'

// jsdom has no <dialog> modal support
HTMLDialogElement.prototype.showModal = function () {
  this.open = true
  // like browsers: focus the [autofocus] element, else the first focusable control
  ;(this.querySelector('[autofocus]') ?? this.querySelector('button, input, select, textarea, a[href]'))?.focus()
}
HTMLDialogElement.prototype.close = function () { this.open = false; this.dispatchEvent(new Event('close')) }
