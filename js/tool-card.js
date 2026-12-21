const notice = document.querySelector('#home dialog[aria-labelledby="demo-title"]');
for (const button of document.querySelectorAll('.selection .actions button')) {
  button.addEventListener('click', () => notice.showModal());
  button.hidden = false;
}
