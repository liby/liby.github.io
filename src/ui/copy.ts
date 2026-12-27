export async function copy(text: string, status: HTMLElement) {
  if (status.dataset.busy) return;
  status.dataset.busy = "true";
  const label = status.textContent;
  try {
    await navigator.clipboard.writeText(text);
    status.textContent = "Copied";
  } catch {
    status.textContent = "Copy failed";
  }
  setTimeout(() => {
    status.textContent = label;
    delete status.dataset.busy;
  }, 1500);
}
