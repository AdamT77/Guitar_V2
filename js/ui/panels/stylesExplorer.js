// Guitar Styles Explorer — renders in course content or standalone
import { kStyleFamilies, kStyleById } from '../../data/styles.js';

export function initStylesExplorer() {
  // No persistent DOM to set up — mounts on demand
}

export function mountStylesExplorer(containerEl) {
  if (!containerEl) return;

  // Build the explorer layout
  const wrap = document.createElement('div');
  wrap.className = 'styles-explorer-wrap';

  // Left panel: taxonomy tree
  const treePanel = document.createElement('div');
  treePanel.className = 'styles-tree-panel';
  treePanel.innerHTML = `<div class="styles-explorer-title">GUITAR STYLES</div>`;

  // Right panel: card detail
  const cardPanel = document.createElement('div');
  cardPanel.className = 'styles-card-panel';
  cardPanel.innerHTML = `<div style="color:var(--muted);font-size:13px;padding-top:20px">Select a style from the list to learn more.</div>`;

  // Build family accordions
  for (const family of kStyleFamilies) {
    const familyDiv = document.createElement('div');
    familyDiv.className = 'styles-family';

    const header = document.createElement('button');
    header.className = 'styles-family-header';
    header.innerHTML = `
      <svg class="styles-family-chevron" width="12" height="12" viewBox="0 0 24 24"
           fill="none" stroke="currentColor" stroke-width="2.5">
        <polyline points="9,18 15,12 9,6"/>
      </svg>
      ${family.name}
    `;

    const leaves = document.createElement('div');
    leaves.className = 'styles-leaves';

    for (const style of family.styles) {
      const leaf = document.createElement('button');
      leaf.className = 'styles-leaf';
      leaf.dataset.styleId = style.id;
      leaf.textContent = style.name;

      leaf.addEventListener('click', () => {
        // Mark active
        treePanel.querySelectorAll('.styles-leaf').forEach(l => l.classList.remove('active'));
        leaf.classList.add('active');

        // Show card
        _showStyleCard(cardPanel, style, family.name);
      });

      leaves.appendChild(leaf);
    }

    header.addEventListener('click', () => {
      const isOpen = header.classList.toggle('open');
      leaves.style.display = isOpen ? 'block' : 'none';
    });

    familyDiv.appendChild(header);
    familyDiv.appendChild(leaves);
    treePanel.appendChild(familyDiv);
  }

  wrap.appendChild(treePanel);
  wrap.appendChild(cardPanel);

  containerEl.innerHTML = '';
  containerEl.appendChild(wrap);
}

function _showStyleCard(cardPanel, style, familyName) {
  const defaultKey = style.fretboard?.key ?? 'A';

  cardPanel.innerHTML = `
    <button class="style-card-back">&#8592; Back</button>
    <div class="style-family-tag">${familyName}</div>
    <h2 class="style-name">${style.name}</h2>
    <p class="style-what"><strong>What it sounds like:</strong> ${style.what}</p>
    <div class="style-technique"><strong>Core technique:</strong> ${style.technique}</div>
    <details class="style-detail">
      <summary>More detail</summary>
      <p>${style.detail}</p>
    </details>
    <button class="style-try-btn">Try it on the fretboard &#8594;</button>
  `;

  // Back button: re-mount the explorer (just clear card panel)
  cardPanel.querySelector('.style-card-back').addEventListener('click', () => {
    // Remove active highlighting
    const treePanel = cardPanel.closest('.styles-explorer-wrap')?.querySelector('.styles-tree-panel');
    treePanel?.querySelectorAll('.styles-leaf').forEach(l => l.classList.remove('active'));
    cardPanel.innerHTML = `<div style="color:var(--muted);font-size:13px;padding-top:20px">Select a style from the list to learn more.</div>`;
  });

  // Try it on the fretboard button
  cardPanel.querySelector('.style-try-btn').addEventListener('click', () => {
    const key = defaultKey;
    document.dispatchEvent(new CustomEvent('app:nav', {
      detail: {
        tab: 'tools',
        panel: 'interactiveFretboard',
        preset: {
          scale: style.fretboard?.scale ?? 'major',
          scaleRoot: key,
          progression: style.fretboard?.progression ?? 'I-IV-V',
          key,
        },
      },
    }));
  });
}
