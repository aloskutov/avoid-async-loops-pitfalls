import pLimit from 'p-limit';

/**
 * Выполняет массив асинхронных задач с ограничением на количество одновременных.
 * @param {Array<any>} items - Массив данных для обработки.
 * @param {Function} asyncTask - Асинхронная функция (item) => Promise.
 * @param {Object} options - Настройки: limit, continueOnError.
 * @param {number} [options.limit=3] - Максимальное количество одновременных задач.
 * @param {boolean} [options.continueOnError=false] - Продолжать при ошибках.
 * @returns {Promise<Array> | Promise<Array<{status: string, value?: any, reason?: any}>>}
 *   Если continueOnError=false: массив результатов (как Promise.all).
 *   Если continueOnError=true: массив объектов {status, value|reason} (как Promise.allSettled).
 */
async function processBatch(items, asyncTask, options = {}) {
  const { limit = 3, continueOnError = false } = options;
  const limiter = pLimit(limit);

  // Создаем промисы с ограничением
  const promises = items.map(item =>
    limiter(() => asyncTask(item))
  );

  // Выбираем стратегию в зависимости от флага
  if (continueOnError) {
    // Режим "продолжать при ошибках"
    const results = await Promise.allSettled(promises);

    // Опционально: логируем ошибки для отладки
    results.forEach((result, index) => {
      if (result.status === 'rejected') {
        console.warn(`Задача ${index} завершилась с ошибкой:`, result.reason);
      }
    });

    return results;
  } else {
    // Режим "всё или ничего"
    return await Promise.all(promises);
  }
}

export default processBatch;