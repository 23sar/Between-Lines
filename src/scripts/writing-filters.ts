export function setupWritingFilters() {
  const search = document.querySelector<HTMLInputElement>('[data-search]');
  const language = document.querySelector<HTMLSelectElement>('[data-language-filter]');
  const type = document.querySelector<HTMLSelectElement>('[data-type-filter]');
  const cards = Array.from(document.querySelectorAll<HTMLElement>('[data-writing-card]'));
  const emptyState = document.querySelector<HTMLElement>('[data-empty-state]');

  if (!cards.length) return;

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
  };

  search?.addEventListener('input', applyFilters);
  language?.addEventListener('change', applyFilters);
  type?.addEventListener('change', applyFilters);
}
