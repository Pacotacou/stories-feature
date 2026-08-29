let root: HTMLElement | null = null;
let timer: number | undefined;

export function showToast(message: string, kind: 'success' | 'error' = 'success'): void {
  if (!root) {
    root = document.querySelector<HTMLElement>('#toast-root');
  }
  if (!root) return;
  root.replaceChildren();

  const toast = document.createElement('div');
  toast.className = `toast toast--${kind}`;
  toast.setAttribute('role', kind === 'error' ? 'alert' : 'status');
  toast.textContent = message;
  root.append(toast);

  window.clearTimeout(timer);
  timer = window.setTimeout(() => toast.remove(), 4000);
}