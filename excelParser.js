// excelParser.js - Функции для парсинга Excel-файлов

function parseExcelFile(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        
        reader.onload = function(e) {
            try {
                const data = new Uint8Array(e.target.result);
                const workbook = XLSX.read(data, { type: 'array' });
                const firstSheetName = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[firstSheetName];
                
                // Читаем как массив массивов
                const rows = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' });
                
                console.log('Все строки из Excel:', rows); // 🔹 ВАЖНО: посмотрите в консоль!

                // Удаляем заголовок, если есть
                if (rows.length > 0 && rows[0][0] === 'Компания') {
                    rows.shift();
                }

                const jsonData = [];
                let currentCompany = '';

                for (let i = 0; i < rows.length; i++) {
                    const row = rows[i];

                    // Пропускаем пустые строки
                    if (row.length === 0 || (row[0] === '' && row[1] === '' && row[2] === '' && row[3] === '' && row[4] === '' && row[5] === '')) {
                        continue;
                    }

                    // Если в столбце A (индекс 0) есть значение — это новая компания
                    if (row[0] && row[0].toString().trim() !== '') {
                        currentCompany = row[0].toString().trim();
                    }

                    const rowData = {
                        'Компания': currentCompany,
                        'Линия': row[1] ? row[1].toString().trim() : '',
                        'Сериализация': row[2] || '',
                        'Агрегация': row[3] || '',
                        'Паллетирование': row[4] || '',
                        'ПО': row[5] ? row[5].toString().trim() : ''
                    };

                    jsonData.push(rowData);
                }

                console.log('Обработанные данные (jsonData):', jsonData); // 🔹 Проверьте, есть ли компания у всех строк

                resolve(jsonData);
            } catch (error) {
                console.error('Ошибка при парсинге Excel:', error);
                reject(error);
            }
        };
        
        reader.onerror = () => reject(new Error('Ошибка чтения файла'));
        reader.readAsArrayBuffer(file);
    });
}