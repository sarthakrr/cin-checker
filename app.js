import { parseBatch } from './parser.js';

const SAMPLE_LIST = [
  'L17110MH1973PLC019786',
  'U72900KA2015PTC080452',
  'U74999DL2019OPC345678',
  'L40101DL1975GOI007966',
  'AAA-1234',
  'U72900XX2015PTC080452',
  'L17110MH1973PLC01978',
  'AAA1234',
].join('\n');

const textarea = document.getElementById('cin-input');
const sampleBtn = document.getElementById('sample-btn');
const clearBtn = document.getElementById('clear-btn');
const lineCountEl = document.getElementById('line-count');
const resultsSection = document.getElementById('results-section');
const emptyState = document.getElementById('empty-state');
const summaryStats = document.getElementById('summary-stats');
const tbody = document.getElementById('results-tbody');
const mobileCards = document.getElementById('mobile-cards');
const filterBtns = document.querySelectorAll('.filter-btn');
const exportCsvBtn = document.getElementById('export-csv-btn');
const longListNotice = document.getElementById('long-list-notice');

let currentResults = [];
let currentFilter = 'all';

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function update() {
  const text = textarea.value;
  currentResults = parseBatch(text);

  const nonEmptyCount = currentResults.length;
  lineCountEl.textContent = `${nonEmptyCount} ${nonEmptyCount === 1 ? 'entry' : 'entries'}`;
  clearBtn.hidden = text.length === 0;

  if (nonEmptyCount === 0) {
    resultsSection.hidden = true;
    emptyState.hidden = false;
    return;
  }

  emptyState.hidden = true;
  resultsSection.hidden = false;

  const validCount = currentResults.filter((r) => r.valid).length;
  const invalidCount = nonEmptyCount - validCount;

  summaryStats.innerHTML = `
    <span>${nonEmptyCount} total</span>
    <span class="stat-valid">${validCount} valid</span>
    <span class="stat-invalid">${invalidCount} invalid</span>
  `;

  if (nonEmptyCount > 500) {
    longListNotice.hidden = false;
    longListNotice.textContent = `Showing first 500 of ${nonEmptyCount} entries in the preview. Use "Export CSV" to download all ${nonEmptyCount} results.`;
  } else {
    longListNotice.hidden = true;
  }

  renderResults();
}

function renderResults() {
  const filtered = currentResults.filter((r) => {
    if (currentFilter === 'valid') return r.valid;
    if (currentFilter === 'invalid') return !r.valid;
    return true;
  });

  const displayList = filtered.slice(0, 500);

  if (displayList.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:var(--text-muted);padding:24px;">No ${currentFilter} entries found.</td></tr>`;
    mobileCards.innerHTML = `<div class="mobile-card" style="text-align:center;color:var(--text-muted);">No ${currentFilter} entries found.</div>`;
    return;
  }

  tbody.innerHTML = displayList
    .map((r) => {
      const statusBadge = r.valid
        ? '<span class="badge badge-valid">Valid</span>'
        : '<span class="badge badge-invalid">Invalid</span>';

      const errorsHtml =
        !r.valid && r.errors.length
          ? `<ul class="error-list">${r.errors.map((e) => `<li>${escapeHtml(e)}</li>`).join('')}</ul>`
          : '';

      return `
        <tr class="${r.valid ? '' : 'row-invalid'}">
          <td class="code-cell">${escapeHtml(r.normalized)}</td>
          <td>${statusBadge}${errorsHtml}</td>
          <td>${escapeHtml(r.entityType)}</td>
          <td>${escapeHtml(r.listed)}</td>
          <td>${escapeHtml(r.state)}</td>
          <td>${escapeHtml(r.year)}</td>
          <td>${escapeHtml(r.companyType)}</td>
        </tr>
      `;
    })
    .join('');

  mobileCards.innerHTML = displayList
    .map((r) => {
      const statusBadge = r.valid
        ? '<span class="badge badge-valid">Valid</span>'
        : '<span class="badge badge-invalid">Invalid</span>';

      const errorsHtml =
        !r.valid && r.errors.length
          ? `<ul class="error-list">${r.errors.map((e) => `<li>${escapeHtml(e)}</li>`).join('')}</ul>`
          : '';

      return `
        <div class="mobile-card ${r.valid ? '' : 'card-invalid'}">
          <div class="mobile-card-header">
            <span class="mobile-card-code">${escapeHtml(r.normalized)}</span>
            ${statusBadge}
          </div>
          ${errorsHtml}
          <div class="mobile-card-grid" style="${errorsHtml ? 'margin-top:10px;' : ''}">
            <div>
              <div class="mobile-field-label">Entity</div>
              <div class="mobile-field-value">${escapeHtml(r.entityType)}</div>
            </div>
            <div>
              <div class="mobile-field-label">Listing</div>
              <div class="mobile-field-value">${escapeHtml(r.listed)}</div>
            </div>
            <div>
              <div class="mobile-field-label">State / UT</div>
              <div class="mobile-field-value">${escapeHtml(r.state)}</div>
            </div>
            <div>
              <div class="mobile-field-label">Year</div>
              <div class="mobile-field-value">${escapeHtml(r.year)}</div>
            </div>
            <div style="grid-column: 1 / -1;">
              <div class="mobile-field-label">Company Type</div>
              <div class="mobile-field-value">${escapeHtml(r.companyType)}</div>
            </div>
          </div>
        </div>
      `;
    })
    .join('');
}

function exportCsv() {
  if (currentResults.length === 0) return;

  const headers = ['Identifier', 'Valid', 'Entity', 'Listing', 'State', 'Year', 'Company Type', 'Errors'];
  const csvEscape = (val) => `"${String(val).replace(/"/g, '""')}"`;

  const rows = currentResults.map((r) =>
    [
      r.normalized,
      r.valid ? 'Valid' : 'Invalid',
      r.entityType,
      r.listed,
      r.state,
      r.year,
      r.companyType,
      r.errors.join('; '),
    ]
      .map(csvEscape)
      .join(',')
  );

  const csvContent = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'cin-llpin-results.csv';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

textarea.addEventListener('input', update);

sampleBtn.addEventListener('click', () => {
  textarea.value = SAMPLE_LIST;
  update();
});

clearBtn.addEventListener('click', () => {
  textarea.value = '';
  currentFilter = 'all';
  filterBtns.forEach((b) => {
    b.classList.toggle('active', b.dataset.filter === 'all');
    b.setAttribute('aria-selected', b.dataset.filter === 'all' ? 'true' : 'false');
  });
  update();
  textarea.focus();
});

filterBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    currentFilter = btn.dataset.filter;
    filterBtns.forEach((b) => {
      const isActive = b === btn;
      b.classList.toggle('active', isActive);
      b.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });
    renderResults();
  });
});

exportCsvBtn.addEventListener('click', exportCsv);

update();
