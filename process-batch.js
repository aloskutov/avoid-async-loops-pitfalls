import pLimit from 'p-limit';

/**
 * Выполняет массив асинхронных задач с ограничением на количество одновременных.
 * @param {Array<any>} items - Массив данных для обработки.
 * @param {Function} asyncTask - Асинхронная функция (item) => Promise.
 * @param {Object} options - Настройки: limit, continueOnError.
 * @returns {Promise<Array<{status: 'fulfilled', value: any}|{status: 'rejected', reason: any}>>} - Массив результатов и ошибок в формате allSettled.
 */
async function processBatch(items, asyncTask, options = {}) {
  const { limit = 3, continueOnError = true } = options;
  const limiter = pLimit(limit);

  const tasks = items.map(item =>
    limiter(async () => {
      try {
        const value = await asyncTask(item);
        return { status: 'fulfilled', value };
      } catch (error) {
        if (!continueOnError) {
          // Прокидываем ошибку НАРУЖУ, чтобы прервать весь Promise.all
          throw error;
        }
        console.error(`Задача для ${item} завершилась ошибкой:`, error);
        return { status: 'rejected', reason: error };
      }
    })
  );

  // Если continueOnError = false, и произойдёт ошибка,
  // Promise.all прервётся здесь, и функция выбросит эту ошибку.
  // Если continueOnError = true, мы всегда получим массив результатов.
  return await Promise.all(tasks);
}

