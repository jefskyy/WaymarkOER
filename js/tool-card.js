const notice = document.querySelector('#home dialog');
for (const button of document.querySelectorAll('.selection .actions button')) {
  button.addEventListener('click', () => notice.showModal());
  button.hidden = false;
}
