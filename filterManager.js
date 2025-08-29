// filterManager.js - Управление фильтрами таблицы

const COLUMN_KEYS = [
    'Компания',
    'Линия',
    'Сериализация',
    'Агрегация',
    'Паллетирование',
    'ПО'
];

let activeFilters = {};

/**
 * Инициализирует обработчики кликов по заголовкам таблицы
 */
function initFilterHandlers() {
    const thElements = document.querySelectorAll('#dataTable th[data-column]');
    thElements.forEach(th => {
        const column = th.dataset.column;
        const filterIndicator = th.querySelector('.filter-indicator');
        
        th.addEventListener('click', () => {
            openFilterModal(column);
        });

        th.addEventListener('mouseenter', () => {
            if (activeFilters[column]) {
                filterIndicator.style.opacity = '1';
            }
        });

        th.addEventListener('mouseleave', () => {
            if (!th.querySelector('.filter-indicator:hover')) {
                filterIndicator.style.opacity = '0.3';
            }
        });
    });

    document.getElementById('resetFilters')?.addEventListener('click', () => {
        activeFilters = {};
        document.querySelectorAll('#dataTable th .filter-indicator')
            .forEach(indicator => indicator.style.opacity = '0.3');
        applyAllFilters();
    });
}

/**
 * Открывает модальное окно фильтра для выбранного столбца
 * @param {string} columnIndex - индекс столбца
 */
function openFilterModal(columnIndex) {
    const modal = document.getElementById('filterModal');
    const modalTitle = document.getElementById('filterModalTitle');
    const filterOptions = document.getElementById('filterOptions');
    const filterSearch = document.getElementById('filterSearch');

    modalTitle.textContent = `Фильтр: ${COLUMN_KEYS[columnIndex]}`;

    filterOptions.innerHTML = '';
    filterSearch.value = '';

    const values = [...new Set(tableData.map(row => row[COLUMN_KEYS[columnIndex]]))].sort();

    values.forEach(value => {
        const div = document.createElement('div');
        div.className = 'form-check';
        div.innerHTML = `
            <input class="form-check-input" type="checkbox" value="${value}" id="filter_${value}" ${activeFilters[columnIndex]?.includes(value) ? 'checked' : ''}>
            <label class="form-check-label" for="filter_${value}">${value}</label>
        `;
        filterOptions.appendChild(div);
    });

    const bootstrapModal = bootstrap.Modal.getInstance(modal) || new bootstrap.Modal(modal);
    bootstrapModal.show();

    filterSearch.addEventListener('input', () => {
        const search = filterSearch.value.toLowerCase();
        document.querySelectorAll('#filterOptions .form-check').forEach(el => {
            const label = el.querySelector('label').textContent.toLowerCase();
            el.style.display = label.includes(search) ? 'block' : 'none';
        });
    });
}

// Применение фильтра
document.getElementById('applyFilter')?.addEventListener('click', () => {
    const modal = document.getElementById('filterModal');
    const columnIndex = Array.from(document.querySelectorAll('#dataTable th[data-column]'))
        .findIndex(th => th.querySelector('.filter-indicator')?.style.opacity === '1');

    if (columnIndex === -1) return;

    const activeCheckboxes = document.querySelectorAll('#filterOptions input:checked');
    activeFilters[columnIndex] = Array.from(activeCheckboxes).map(cb => cb.value);

    document.querySelector(`#dataTable th[data-column="${columnIndex}"] .filter-indicator`).style.opacity = '1';

    const bootstrapModal = bootstrap.Modal.getInstance(modal);
    bootstrapModal.hide();

    applyAllFilters();
});

/**
 * Применяет все активные фильтры к данным
 */
function applyAllFilters() {
    let filteredData = tableData;

    if (Object.keys(activeFilters).length === 0) {
        renderTable(filteredData);
        return;
    }

    filteredData = tableData.filter(row => {
        return Object.keys(activeFilters).every(columnIndex => {
            const key = COLUMN_KEYS[columnIndex];
            if (!key) return true;

            const rowValue = (row[key] !== undefined && row[key] !== null) ? row[key].toString() : '';
            return activeFilters[columnIndex].includes(rowValue);
        });
    });

    renderTable(filteredData);
}
