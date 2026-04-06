function getCourseById(courseId) {
  return COURSES.find((course) => course.id === courseId);
}

function getCourseIdFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get('course') || 'html';
}

function getLessonNumberFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return Number(params.get('lesson')) || null;
}

function normalizeCode(code) {
  return code
    .toLowerCase()
    .replace(/\r\n/g, '\n')
    .replace(/\s+/g, ' ')
    .replace(/[;,{}()<>="'`]/g, '')
    .trim();
}

function isExactPracticeMatch(userText, correctText) {
  return normalizeCode(userText) === normalizeCode(correctText);
}

function calculateSimilarity(userText, correctText) {
  const normalizedUser = normalizeCode(userText);
  const normalizedCorrect = normalizeCode(correctText);

  if (!normalizedUser || !normalizedCorrect) {
    return 0;
  }

  if (normalizedUser === normalizedCorrect) {
    return 1;
  }

  const userWords = normalizedUser.split(' ').filter(Boolean);
  const correctWords = normalizedCorrect.split(' ').filter(Boolean);
  const uniqueCorrectWords = [...new Set(correctWords)];
  const matchedWords = uniqueCorrectWords.filter((word) => userWords.includes(word));

  return matchedWords.length / uniqueCorrectWords.length;
}

function escapeHtml(text) {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function getNextLessonNumber(course) {
  const firstNotDone = course.lessons.find((lesson) => !getLessonProgress(lesson.id).completed);
  return firstNotDone ? firstNotDone.number : course.lessons.length;
}

function getPracticeHint(userText, correctText) {
  const normalizedUser = normalizeCode(userText);
  const normalizedCorrect = normalizeCode(correctText);

  if (!normalizedUser) {
    return 'Начни с решения из теории: напиши основную конструкцию и потом проверь текст ответа ещё раз.';
  }

  const userWords = normalizedUser.split(' ').filter(Boolean);
  const correctWords = normalizedCorrect.split(' ').filter(Boolean);
  const missingWords = correctWords.filter((word) => !userWords.includes(word));
  const extraWords = userWords.filter((word) => !correctWords.includes(word));

  const hints = [];

  if (missingWords.length) {
    hints.push(`Не хватает таких частей: ${missingWords.slice(0, 5).join(', ')}`);
  }

  if (extraWords.length) {
    hints.push(`Проверь лишние или неточные части: ${extraWords.slice(0, 5).join(', ')}`);
  }

  if (!hints.length) {
    hints.push('Идея ответа близкая, но нужно записать его ровно так, как ожидается в этом уроке. Проверь порядок слов и конструкций.');
  }

  return hints.join('. ') + '.';
}
