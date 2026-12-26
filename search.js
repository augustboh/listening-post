const copy = document.getElementById('copy');
if (copy && navigator.clipboard) {
  copy.hidden = false;
  copy.onclick = async () => {
    const feed = document.querySelector('.feed a');
    try {
      await navigator.clipboard.writeText(feed.textContent);
      document.getElementById('feedback').textContent = 'Copied';
    } catch {
      const selection = getSelection();
      selection.selectAllChildren(feed);
      document.getElementById('feedback').textContent = 'Select Copy';
    }
  };
}
if (document.querySelector('.search')) {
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
}
