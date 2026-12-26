const search = document.querySelector('.search');
const field = search.querySelector('input');
const rows = [...document.querySelectorAll('.shows li')];
const normalize = text => text.toLowerCase().replace(/[^a-z0-9]/g, '');
function filterShows() {
  const query = normalize(field.value);
  let count = 0;
  for (const row of rows) {
    row.hidden = !normalize(row.textContent + ' ' + row.dataset.name).includes(query);
    if (!row.hidden) count++;
  }
  search.querySelector('output').textContent = count ? count + ' of ' + rows.length : 'No matches';
}
field.addEventListener('input', filterShows);
window.addEventListener('pageshow', filterShows);
search.hidden = false;
filterShows();
