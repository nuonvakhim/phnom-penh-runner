const toCss = (hex) => `#${hex.toString(16).padStart(6, '0')}`;

/**
 * List of item cards. Pointing at, tapping or focusing a card previews it.
 * `describe(item)` returns `{ label, isDisabled, isActive }` for its button.
 */
export class ItemGrid {
  constructor(list, { items, describe, onUse, onPreview }) {
    this.describe = describe;
    this.cards = items.map((item) => this.#createCard(item, onUse, onPreview));
    list.append(...this.cards.map(({ element }) => element));
  }

  #createCard(item, onUse, onPreview) {
    const element = document.createElement('li');
    element.className = `card card-${item.type}`;
    const { shirt, shorts } = item.colors ?? { shirt: item.color, shorts: item.color };
    element.style.setProperty('--color-a', toCss(shirt));
    element.style.setProperty('--color-b', toCss(shorts));

    const swatch = document.createElement('span');
    swatch.className = 'swatch';
    const name = document.createElement('strong');
    name.textContent = item.name;
    const button = document.createElement('button');
    button.type = 'button';
    element.append(swatch, name);
    if (item.about) {
      const about = document.createElement('small');
      about.textContent = item.about;
      element.append(about);
    }
    element.append(button);

    const preview = () => onPreview(item);
    element.addEventListener('pointerenter', preview);
    element.addEventListener('focusin', preview);
    element.addEventListener('click', preview);
    button.addEventListener('click', () => {
      // aria-disabled keeps the button focusable, so it can still be previewed.
      if (button.getAttribute('aria-disabled') !== 'true') onUse(item);
    });
    return { item, element, button };
  }

  refresh() {
    for (const { item, element, button } of this.cards) {
      const { label, isDisabled, isActive } = this.describe(item);
      button.textContent = label;
      button.setAttribute('aria-label', `${item.name}: ${label}`);
      button.setAttribute('aria-disabled', String(isDisabled));
      element.classList.toggle('is-active', isActive);
    }
  }
}
