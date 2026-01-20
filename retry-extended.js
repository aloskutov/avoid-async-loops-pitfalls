/**
 * Выполняет асинхронную функцию с повторными попытками при ошибке.
 * @param {Function} asyncFn - Выполняемая асинхронная функция.
 * @param {number} maxRetries - Максимальное количество попыток (по умолчанию 3, минимум 1).
 * @param {number} delayMs - Задержка между попытками в мс (по умолчанию 1000).
 * @returns {Promise<any>} - Результат выполнения функции.
 * @throws {TypeError} Если параметры некорректны.
 * @throws {Error} Если все попытки завершились ошибкой.
 */
async function retry (asyncFn, maxRetries = 3, delayMs = 1000) {
  // Валидация параметров
  if (typeof asyncFn !== 'function') {
    throw new TypeError('asyncFn должен быть функцией')
  }

  if (typeof maxRetries !== 'number' || maxRetries < 1) {
    throw new TypeError('maxRetries должен быть числом не меньше 1')
  }

  if (typeof delayMs !== 'number' || delayMs < 0) {
    throw new TypeError('delayMs должен быть неотрицательным числом')
  }

  let lastError

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await asyncFn()
    } catch (error) {
      lastError = error

      if (attempt === maxRetries) {
        // Последняя попытка - выбрасываем ошибку
        throw error
      }

      // Логируем только сообщение об ошибке, а не весь объект
      console.warn(
        `Попытка ${attempt} не удалась. Повтор через ${delayMs}мс.`,
        error.message
      )

      // Задержка перед следующей попыткой
      if (delayMs > 0) {
        await new Promise(resolve => setTimeout(resolve, delayMs))
      }
    }
  }

  // Этот код достижим только если maxRetries = 0 (после валидации недостижим)
  throw lastError || new Error('Все попытки завершились ошибкой')
}

export default retry
