import '@testing-library/jest-dom/vitest'

// jsdom has no <dialog> modal support
HTMLDialogElement.prototype.showModal = function () { this.open = true }
HTMLDialogElement.prototype.close = function () { this.open = false; this.dispatchEvent(new Event('close')) }
