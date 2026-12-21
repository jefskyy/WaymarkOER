const controls = document.querySelector('.cite-controls');
const style = controls.querySelector('select');
const entries = document.querySelectorAll('.citation');
const statusMessage = document.querySelector('.citations [role="status"]');

function selectCitation() {
  entries.forEach((entry, index) => { entry.hidden = index !== style.selectedIndex; });
  statusMessage.textContent = '';
}

style.addEventListener('change', selectCitation);
controls.querySelector('button').addEventListener('click', async () => {
  const entry = entries[style.selectedIndex];
  const text = entry.querySelector('p');
  try {
    await navigator.clipboard.writeText(text.textContent);
    if (!entry.hidden) statusMessage.textContent = 'Citation copied.';
  } catch {
    if (entry.hidden) return;
    const range = document.createRange();
    range.selectNodeContents(text);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    statusMessage.textContent = 'Citation selected. Use your device’s Copy command.';
  }
});
selectCitation();
controls.hidden = false;
