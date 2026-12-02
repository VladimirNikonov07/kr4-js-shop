export function initModal() {
  const dialog = document.querySelector('[data-fit-dialog]');
  if (dialog instanceof HTMLDialogElement) {
    document.querySelectorAll('[data-dialog-open]').forEach((button) => {
      button.addEventListener('click', () => { if (!dialog.open) { button.focus(); dialog.showModal(); } });
    });
    document.querySelectorAll('[data-dialog-close]').forEach((button) => {
      button.addEventListener('click', () => dialog.close());
    });
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close();
    });
  }
}
