/**
 * Выполняет асинхронную функцию с повторными попытками при ошибке.
 * @param {Function} asyncFn - Выполняемая асинхронная функция.
 * @param {number} maxRetries - Максимальное количество попыток (по умолчанию 3).
 * @param {number} delayMs - Задержка между попытками в мс (по умолчанию 1000).
 * @returns {Promise<any>} - Результат выполнения функции.
 */
async function retry(asyncFn, maxRetries = 3, delayMs = 1000) {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await asyncFn();
    } catch (error) {
      if (attempt === maxRetries) throw error;
      console.warn(`Попытка ${attempt} не удалась. Повтор через ${delayMs}мс.`, error);
      await new Promise(resolve => setTimeout(resolve, delayMs));
    }
  }
}

// Использование в последовательном цикле
for (const item of criticalItems) {
  const result = await retry(() => processCriticalItem(item));
  console.log('Обработано:', result);
}
