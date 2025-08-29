// tableRenderer.js - Функции для отрисовки таблицы и итогов

// Глобальная переменная (не объявлять здесь, если уже в main.js)
// let tableData = []; // ❌ УБЕРИТЕ эту строку, если она есть

/**
 * Отображает данные в таблице и добавляет итоговую строку
 * @param {Array} data - Данные для отображения
 */
function renderTable(data) {
    const tableBody = document.getElementById('tableBody');
    const rowCount = document.getElementById('rowCount');
    
    // Очищаем таблицу
    tableBody.innerHTML = '';
    rowCount.textContent = data.length;

    // Если нет данных
    if (data.length === 0) {
        const tr = document.createElement('tr');
        const td = document.createElement('td');
        td.colSpan = 7; // 6 столбцов + 1 для действий
        td.className = 'text-center text-muted py-4';
        td.textContent = 'Нет данных, соответствующих выбранным фильтрам';
        tr.appendChild(td);
        tableBody.appendChild(tr);
        return;
    }

    // Отрисовка строк данных
    data.forEach((row, index) => {
        const tr = document.createElement('tr');
        tr.dataset.index = index;

        // Двойной клик для редактирования
        tr.addEventListener('dblclick', function () {
            openEditModal(row, index);
        });

        // Компания
        const tdCompany = document.createElement('td');
        tdCompany.textContent = row['Компания'] || '';
        tr.appendChild(tdCompany);

        // Линия
        const tdLine = document.createElement('td');
        tdLine.textContent = row['Линия'] || '';
        tr.appendChild(tdLine);

        // Сериализация
        const tdSerialization = document.createElement('td');
        tdSerialization.innerHTML = row['Сериализация'] === '+' 
            ? '<span class="badge bg-success feature-badge">Есть</span>' 
            : '<span class="badge bg-secondary feature-badge">Нет</span>';
        tr.appendChild(tdSerialization);

        // Агрегация
        const tdAggregation = document.createElement('td');
        tdAggregation.innerHTML = row['Агрегация'] === '+' 
            ? '<span class="badge bg-success feature-badge">Есть</span>' 
            : '<span class="badge bg-secondary feature-badge">Нет</span>';
        tr.appendChild(tdAggregation);

        // Паллетирование
        const tdPalletization = document.createElement('td');
        tdPalletization.innerHTML = row['Паллетирование'] === '+' 
            ? '<span class="badge bg-success feature-badge">Есть</span>' 
            : '<span class="badge bg-secondary feature-badge">Нет</span>';
        tr.appendChild(tdPalletization);

        // ПО
        const tdSoftware = document.createElement('td');
        tdSoftware.textContent = row['ПО'] || '';
        tr.appendChild(tdSoftware);

        // Кнопка удаления
        const tdDelete = document.createElement('td');
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'btn btn-sm btn-outline-danger';
        deleteBtn.innerHTML = `
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-trash" viewBox="0 0 16 16">
                <path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0z"/>
                <path d="M14.5 3a1 1 0 0 1-1 1H13.076l-.538.894A.5.5 0 0 1 12 5.5L11.462 4H3.54a.5.5 0 0 1-.483-.375l-.538-.894A1 1 0 0 1 3 2H1a1 1 0 0 1 0-2h14a1 1 0 0 1 1 1v1M3 2.5a.5.5 0 0 0-.5.5v1a.5.5 0 0 0 .5.5h10a.5.5 0 0 0 .5-.5v-1a.5.5 0 0 0-.5-.5z"/>
            </svg>`;
        deleteBtn.title = 'Удалить строку';
        deleteBtn.onclick = function(e) {
            e.stopPropagation();
            if (confirm('Удалить эту строку?')) {
                tableData.splice(index, 1);
                renderTable(tableData);
            }
        };
        tdDelete.appendChild(deleteBtn);
        tr.appendChild(tdDelete);

        tableBody.appendChild(tr);
    });

    // === ДОБАВЛЯЕМ ИТОГОВУЮ СТРОКУ ===
    const totalRow = document.createElement('tr');
    totalRow.className = 'total-row fw-bold';

    // Уникальные непустые компании
    const uniqueCompanies = new Set(
        data
            .map(row => row['Компания'])
            .filter(company => company && company.toString().trim() !== '')
    ).size;

    const tdCompanyTotal = document.createElement('td');
    tdCompanyTotal.innerHTML = `<strong>${uniqueCompanies}</strong>`;
    totalRow.appendChild(tdCompanyTotal);

    // Общее количество строк (для "Линия")
    const totalCount = data.length;
    const tdLineTotal = document.createElement('td');
    tdLineTotal.innerHTML = `<strong>${totalCount}</strong>`;
    totalRow.appendChild(tdLineTotal);

    // Сериализация: количество '+'
    const serializationCount = data.filter(row => row['Сериализация'] === '+').length;
    const tdSerializationTotal = document.createElement('td');
    tdSerializationTotal.innerHTML = `<strong>${serializationCount}</strong>`;
    totalRow.appendChild(tdSerializationTotal);

    // Агрегация: количество '+'
    const aggregationCount = data.filter(row => row['Агрегация'] === '+').length;
    const tdAggregationTotal = document.createElement('td');
    tdAggregationTotal.innerHTML = `<strong>${aggregationCount}</strong>`;
    totalRow.appendChild(tdAggregationTotal);

    // Паллетирование: количество '+'
    const palletizationCount = data.filter(row => row['Паллетирование'] === '+').length;
    const tdPalletizationTotal = document.createElement('td');
    tdPalletizationTotal.innerHTML = `<strong>${palletizationCount}</strong>`;
    totalRow.appendChild(tdPalletizationTotal);

    // ПО: количество непустых значений
    const softwareCount = data.filter(row => {
        const value = row['ПО'];
        return value && value.toString().trim() !== '';
    }).length;
    const tdSoftwareTotal = document.createElement('td');
    tdSoftwareTotal.innerHTML = `<strong>${softwareCount}</strong>`;
    totalRow.appendChild(tdSoftwareTotal);

    // Пустая ячейка для столбца "Действия"
    const tdEmpty = document.createElement('td');
    tdEmpty.innerHTML = `<small>итого</small>`;
    tdEmpty.style.color = '#666';
    tdEmpty.style.fontSize = '0.8em';
    totalRow.appendChild(tdEmpty);

    // Добавляем итоговую строку в таблицу
    tableBody.appendChild(totalRow);
}

/**
 * Открывает модальное окно для редактирования строки
 * @param {Object} row - Текущая строка
 * @param {number} index - Индекс строки в tableData
 */
/**
 * Открывает модальное окно для редактирования строки
 * @param {Object} row - Текущая строка
 * @param {number} index - Индекс строки в tableData
 */
/**
 * Открывает модальное окно для редактирования строки
 * @param {Object} row - Текущая строка
 * @param {number} index - Индекс строки в tableData
 */
e/**
 * Открывает модальное окно для редактирования строки
 * @param {Object} row - Текущая строка
 * @param {number} index - Индекс строки в tableData
 */
function openEditModal(row, index) {
    // Заполняем поля
    document.getElementById('inputCompany').value = row['Компания'] || '';
    document.getElementById('inputLine').value = row['Линия'] || '';
    document.getElementById('inputSerialization').value = row['Сериализация'] || '';
    document.getElementById('inputAggregation').value = row['Агрегация'] || '';
    document.getElementById('inputPalletization').value = row['Паллетирование'] || '';
    document.getElementById('inputSoftware').value = row['ПО'] || '';

    // Меняем заголовок и кнопку
    document.querySelector('#addRowModal .modal-title').textContent = 'Редактировать строку';
    document.getElementById('saveNewRow').textContent = 'Сохранить';

    // Получаем модальное окно
    const modalElement = document.getElementById('addRowModal');
    let addRowModal = bootstrap.Modal.getInstance(modalElement);
    if (!addRowModal) {
        addRowModal = new bootstrap.Modal(modalElement);
    }

    // Показываем
    addRowModal.show();

    // Удаляем старый обработчик
    const saveBtn = document.getElementById('saveNewRow');
    saveBtn.onclick = null;

    // Новый обработчик
    saveBtn.onclick = function () {
        const company = document.getElementById('inputCompany').value.trim();
        const line = document.getElementById('inputLine').value.trim();

        if (!company || !line) {
            alert('Поля "Компания" и "Линия" обязательны.');
            return;
        }

        // Обновляем строку
        tableData[index] = {
            'Компания': company,
            'Линия': line,
            'Сериализация': document.getElementById('inputSerialization').value,
            'Агрегация': document.getElementById('inputAggregation').value,
            'Паллетирование': document.getElementById('inputPalletization').value,
            'ПО': document.getElementById('inputSoftware').value.trim()
        };

        // Обновляем подсказки, таблицу и БД
        updateAutocompleteLists();
        renderTable(tableData);
        if (typeof saveDataToDB === 'function') {
            saveDataToDB(tableData);
        }

        // ✅ Гарантированно закрываем модальное окно
        addRowModal.hide();

        // Дополнительно: убедимся, что backdrop удаляется
        const backdrop = document.querySelector('.modal-backdrop');
        if (backdrop) {
            backdrop.remove();
        }
        document.body.classList.remove('modal-open');
        modalElement.style.display = 'none';
    };
}
/**
 * Обновляет списки подсказок для полей "Компания" и "ПО"
 */
function updateAutocompleteLists() {
    const companyList = document.getElementById('companyList');
    const softwareList = document.getElementById('softwareList');

    // Очищаем списки
    companyList.innerHTML = '';
    softwareList.innerHTML = '';

    // Собираем уникальные значения
    const companies = new Set();
    const software = new Set();

    tableData.forEach(row => {
        const company = row['Компания'];
        const po = row['ПО'];

        if (company && company.trim() !== '') {
            companies.add(company.trim());
        }
        if (po && po.trim() !== '') {
            software.add(po.trim());
        }
    });

    // Добавляем в datalist
    Array.from(companies).forEach(value => {
        const option = document.createElement('option');
        option.value = value;
        companyList.appendChild(option);
    });

    Array.from(software).forEach(value => {
        const option = document.createElement('option');
        option.value = value;
        softwareList.appendChild(option);
    });
}