export function setupWritingFilters(singular = 'piece', plural = 'pieces') {
  const search = document.querySelector<HTMLInputElement>('[data-search]');
  const language = document.querySelector<HTMLSelectElement>('[data-language-filter]');
  const type = document.querySelector<HTMLSelectElement>('[data-type-filter]');
  const cards = Array.from(document.querySelectorAll<HTMLElement>('[data-writing-card]'));
  const emptyState = document.querySelector<HTMLElement>('[data-empty-state]');
  const resultCount = document.querySelector<HTMLElement>('[data-result-count]');
  const resetBtn = document.querySelector<HTMLButtonElement>('[data-reset-filters]');

  if (!cards.length) return;

  const total = cards.length;

  const applyFilters = () => {
    const query = search?.value.trim().toLocaleLowerCase() ?? '';
    const selectedLanguage = language?.value ?? 'all';
    const selectedType = type?.value ?? 'all';
    let visibleCount = 0;

    for (const card of cards) {
      const searchableText = [
        card.dataset.title,
        card.dataset.tags,
        card.dataset.body,
        card.textContent,
      ]
        .join(' ')
        .toLocaleLowerCase();
      const matchesQuery = !query || searchableText.includes(query);
      const matchesLanguage = selectedLanguage === 'all' || card.dataset.language === selectedLanguage;
      const matchesType = selectedType === 'all' || card.dataset.type === selectedType;
      const visible = matchesQuery && matchesLanguage && matchesType;
      card.hidden = !visible;
      if (visible) visibleCount += 1;
    }

    if (emptyState) emptyState.hidden = visibleCount !== 0;
    if (resultCount) {
      const noun = total === 1 ? singular : plural;
      resultCount.textContent = `Showing ${visibleCount} of ${total} ${noun}`;
    }
  };

  resetBtn?.addEventListener('click', () => {
    if (search) search.value = '';
    if (language) language.value = 'all';
    if (type) type.value = 'all';
    applyFilters();
    search?.focus();
  });

  search?.addEventListener('input', applyFilters);
  language?.addEventListener('change', applyFilters);
  type?.addEventListener('change', applyFilters);
}
