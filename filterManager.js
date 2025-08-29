// filterManager.js - Управление фильтрами с выпадающими списками

let activeFilters = {};
let currentColumn = null;
const filterModal = new bootstrap.Modal(document.getElementById('filterModal'));

// Соответствие индекса колонки и ключа в объекте данных
const COLUMN_KEYS = [
    'Компания',
    'Линия',
    'Сериализация',
    'Агрегация',
    'Паллетирование',
    'ПО'
];

/**
 * Инициализирует обработчики событий для фильтров
 */
function initFilterHandlers() {
    document.querySelectorAll('th[data-column]').forEach(th => {
        th.addEventListener('click', function(e) {
            if (e.target.tagName !== 'INPUT') {
                const columnIndex = parseInt(this.getAttribute('data-column'), 10);
                showFilterModal(columnIndex);
            }
        });
    });

    document.getElementById('filterSearch').addEventListener('input', function() {
        filterOptions(this.value.toLowerCase());
    });

    document.getElementById('applyFilter').addEventListener('click', applyFilter);
    document.getElementById('resetFilters').addEventListener('click', resetAllFilters);
}

/**
 * Показывает модальное окно с фильтрами для указанной колонки
 * @param {number} columnIndex - Индекс колонки (0-based)
 */
function showFilterModal(columnIndex) {
    currentColumn = columnIndex;
    const columnName = document.querySelector(`th[data-column="${columnIndex}"]`).textContent.trim();
    document.getElementById('filterModalTitle').textContent = `Фильтр: ${columnName}`;
    
    const uniqueValues = getUniqueValuesForColumn(columnIndex);
    displayFilterOptions(uniqueValues, columnIndex);
    
    filterModal.show();
}

/**
 * Получает уникальные значения для указанной колонки
 * @param {number} columnIndex - Индекс колонки
 * @returns {Array} Массив уникальных значений
 */
function getUniqueValuesForColumn(columnIndex) {
    const key = COLUMN_KEYS[columnIndex];
    if (!key) return [];

    const values = tableData.map(row => {
        const value = row[key];
        return value !== undefined && value !== null ? value.toString() : '';
    });
    
    return [...new Set(values)].filter(val => val !== '').sort();
}

/**
 * Отображает опции фильтра в модальном окне
 * @param {Array} values - Массив значений для отображения
 * @param {number} columnIndex - Индекс колонки
 */
function displayFilterOptions(values, columnIndex) {
    const optionsContainer = document.getElementById('filterOptions');
    optionsContainer.innerHTML = '';
    
    // Опция "Все"
    const allOption = document.createElement('div');
    allOption.className = `filter-option ${!activeFilters[columnIndex] ? 'active-filter' : ''}`;
    allOption.innerHTML = `
        <input type="checkbox" id="filter-all" ${!activeFilters[columnIndex] ? 'checked' : ''}>
        <label for="filter-all">Все</label>
    `;
    allOption.addEventListener('click', () => {
        document.querySelectorAll('#filterOptions input[type="checkbox"]').forEach(input => {
            input.checked = false;
        });
        document.getElementById('filter-all').checked = true;
    });
    optionsContainer.appendChild(allOption);
    
    // Опции значений
    values.forEach(value => {
        const safeValue = value.replace(/"/g, '&quot;'); // защита от кавычек
        const option = document.createElement('div');
        option.className = `filter-option ${activeFilters[columnIndex] && activeFilters[columnIndex].includes(value) ? 'active-filter' : ''}`;
        option.innerHTML = `
            <input type="checkbox" id="filter-${safeValue}" value="${safeValue}" 
                   ${activeFilters[columnIndex] && activeFilters[columnIndex].includes(value) ? 'checked' : ''}>
            <label for="filter-${safeValue}">${value}</label>
        `;
        option.addEventListener('click', () => {
            document.getElementById('filter-all').checked = false;
        });
        optionsContainer.appendChild(option);
    });
}

/**
 * Фильтрует опции в модальном окне по поисковому запросу
 * @param {string} searchTerm - Поисковый запрос (в нижнем регистре)
 */
function filterOptions(searchTerm) {
    const options = document.querySelectorAll('.filter-option');
    options.forEach(option => {
        const label = option.querySelector('label');
        if (label) {
            const text = label.textContent.toLowerCase();
            if (option.querySelector('#filter-all')) {
                option.style.display = 'block';
            } else {
                option.style.display = text.includes(searchTerm) ? 'block' : 'none';
            }
        }
    });
}

/**
 * Применяет выбранный фильтр
 */
function applyFilter() {
    const selectedOptions = Array.from(
        document.querySelectorAll('#filterOptions input:checked:not(#filter-all)')
    ).map(input => input.value);
    
    if (selectedOptions.length > 0) {
        activeFilters[currentColumn] = selectedOptions;
        document.querySelector(`th[data-column="${currentColumn}"]`).classList.add('active-column');
    } else {
        delete activeFilters[currentColumn];
        document.querySelector(`th[data-column="${currentColumn}"]`).classList.remove('active-column');
    }
    
    applyAllFilters();
    filterModal.hide();
}

/**
 * Применяет все активные фильтры к данным
 */
function applyAllFilters() {
    let filteredData = tableData;
    
    Object.keys(activeFilters).forEach(columnIndex => {
        const key = COLUMN_KEYS[parseInt(columnIndex, 10)];
        if (!key) return;

        filteredData = filteredData.filter(row => {
            const rowValue = (row[key] !== undefined && row[key] !== null) ? row[key].toString() : '';
            return activeFilters[columnIndex].includes(rowValue);
        });
    });
    
    renderTable(filteredData);
}

/**
 * Сбрасывает все активные фильтры
 */
function resetAllFilters() {
    activeFilters = {};
    document.querySelectorAll('th.active-column').forEach(th => {
        th.classList.remove('active-column');
    });
    renderTable(tableData);
}