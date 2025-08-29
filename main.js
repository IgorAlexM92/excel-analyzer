// main.js - Основная логика приложения с IndexedDB и автозаполнением

let tableData = [];

document.addEventListener('DOMContentLoaded', function() {
    const fileInput = document.getElementById('fileInput');
    const tableSection = document.getElementById('tableSection');

    // Инициализация фильтров
    initFilterHandlers();

    // === КНОПКИ УПРАВЛЕНИЯ ===
    document.getElementById('reloadFileBtn')?.addEventListener('click', () => {
        fileInput.click();
    });

    fileInput.addEventListener('change', () => {
        if (fileInput.files.length) {
            handleFile(fileInput.files[0]);
        }
    });

    // Drag & Drop на всё тело страницы
    ['dragover', 'dragenter'].forEach(eventName => {
        document.body.addEventListener(eventName, e => {
            e.preventDefault();
            e.stopPropagation();
        });
    });

    document.body.addEventListener('drop', e => {
        e.preventDefault();
        e.stopPropagation();
        const files = e.dataTransfer.files;
        if (files.length && (files[0].name.endsWith('.xlsx') || files[0].name.endsWith('.xls'))) {
            handleFile(files[0]);
        }
    });

    // === Обработка загрузки файла ===
    function handleFile(file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            try {
                const data = new Uint8Array(e.target.result);
                const workbook = XLSX.read(data, { type: 'array' });
                const firstSheetName = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[firstSheetName];

                const rows = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' });

                if (rows.length > 0 && rows[0][0] === 'Компания') {
                    rows.shift();
                }

                const jsonData = [];
                let currentCompany = '';

                for (const row of rows) {
                    if (row.length === 0 || row.every(cell => !cell || cell.toString().trim() === '')) continue;

                    if (row[0] && row[0].toString().trim() !== '') {
                        currentCompany = row[0].toString().trim();
                    }

                    jsonData.push({
                        'Компания': currentCompany,
                        'Линия': row[1] ? row[1].toString().trim() : '',
                        'Сериализация': ['', '+', '-'].includes(row[2]) ? row[2] : '',
                        'Агрегация': ['', '+', '-'].includes(row[3]) ? row[3] : '',
                        'Паллетирование': ['', '+', '-'].includes(row[4]) ? row[4] : '',
                        'ПО': row[5] ? row[5].toString().trim() : ''
                    });
                }

                tableData = jsonData;
                updateAutocompleteLists(); // ✅ Обновляем подсказки
                tableSection.classList.remove('d-none');
                renderTable(tableData);
                saveDataToDB(tableData);
            } catch (error) {
                console.error('Ошибка при обработке Excel:', error);
                alert('Ошибка при обработке файла.');
            }
        };

        reader.onerror = () => alert('Ошибка чтения файла.');
        reader.readAsArrayBuffer(file);
    }

    // === КНОПКА: Добавить строку ===
    const addRowBtn = document.getElementById('addRowBtn');
    const addRowModal = new bootstrap.Modal(document.getElementById('addRowModal'));

    if (addRowBtn) {
        addRowBtn.addEventListener('click', () => {
            if (!tableData) {
                alert('Сначала загрузите файл.');
                return;
            }

            document.getElementById('inputCompany').value = '';
            document.getElementById('inputLine').value = '';
            document.getElementById('inputSerialization').value = '';
            document.getElementById('inputAggregation').value = '';
            document.getElementById('inputPalletization').value = '';
            document.getElementById('inputSoftware').value = '';

            document.querySelector('#addRowModal .modal-title').textContent = 'Добавить новую строку';
            document.getElementById('saveNewRow').textContent = 'Добавить';

            addRowModal.show();
        });
    }

    // === Сброс формы после закрытия модального окна ===
    document.getElementById('addRowModal').addEventListener('hidden.bs.modal', function () {
        const modalTitle = document.querySelector('#addRowModal .modal-title');
        const saveBtn = document.getElementById('saveNewRow');
        modalTitle.textContent = 'Добавить новую строку';
        saveBtn.textContent = 'Добавить';
        // Не устанавливаем onclick — это делает openEditModal
    });

    // === КНОПКА: Экспорт в Excel ===
    document.getElementById('exportToExcel')?.addEventListener('click', () => {
        if (!tableData || tableData.length === 0) {
            alert('Нет данных для экспорта');
            return;
        }

        const ws = XLSX.utils.json_to_sheet(tableData, {
            header: ['Компания', 'Линия', 'Сериализация', 'Агрегация', 'Паллетирование', 'ПО']
        });
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Данные');

        const dateStr = new Date().toLocaleDateString('ru-RU').replace(/\./g, '-');
        XLSX.writeFile(wb, `Производственные_линии_${dateStr}.xlsx`);
    });

    // === IndexedDB: Константы ===
    const DB_NAME = 'ProductionLinesDB';
    const DB_VERSION = 1;
    const STORE_NAME = 'tableData';
    let db = null;

    // Открытие БД
    function openDatabase() {
        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onerror = () => console.error('❌ Ошибка открытия IndexedDB');
        request.onsuccess = () => {
            db = request.result;
            console.log('✅ IndexedDB: подключено');
            loadDataFromDB();
        };
        request.onupgradeneeded = e => {
            db = e.target.result;
            if (!db.objectStoreNames.contains(STORE_NAME)) {
                const store = db.createObjectStore(STORE_NAME, { keyPath: 'id', autoIncrement: true });
                store.createIndex('company', 'Компания', { unique: false });
                console.log('✅ Создано хранилище:', STORE_NAME);
            }
        };
    }

    // Сохранение
    function saveDataToDB(data) {
        if (!db) return;
        const tx = db.transaction([STORE_NAME], 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        store.clear();
        data.forEach(row => {
            const item = { ...row };
            delete item.id;
            store.add(item);
        });
        tx.oncomplete = () => console.log('💾 Данные сохранены в IndexedDB');
    }

    // Загрузка
    function loadDataFromDB() {
        if (!db) return;
        const tx = db.transaction([STORE_NAME], 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const request = store.getAll();
        request.onsuccess = () => {
            const data = request.result;
            if (data.length > 0) {
                tableData = data;
                updateAutocompleteLists(); // ✅
                tableSection.classList.remove('d-none');
                renderTable(tableData);
                console.log('📂 Данные восстановлены из IndexedDB');
            }
        };
    }

    // === Автозаполнение: обновление списков ===
    function updateAutocompleteLists() {
        const companyList = document.getElementById('companyList');
        const softwareList = document.getElementById('softwareList');

        companyList.innerHTML = '';
        softwareList.innerHTML = '';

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

        Array.from(companies).sort((a, b) => a.localeCompare(b, 'ru')).forEach(value => {
            const option = document.createElement('option');
            option.value = value;
            companyList.appendChild(option);
        });

        Array.from(software).sort((a, b) => a.localeCompare(b, 'ru')).forEach(value => {
            const option = document.createElement('option');
            option.value = value;
            softwareList.appendChild(option);
        });
    }

    // Экспортируем функцию глобально
    window.updateAutocompleteLists = updateAutocompleteLists;

    // Запуск IndexedDB
    openDatabase();
});