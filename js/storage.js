const STORAGE_BASE_KEY = 'hexlet-college-progress';
const META_BASE_KEY = 'hexlet-college-meta';

function getStorageUserId() {
  if (typeof getCurrentUser === 'function') {
    return getCurrentUser()?.id || 'guest';
  }

  return 'guest';
}

function getScopedStorageKey(baseKey, userId = getStorageUserId()) {
  return `${baseKey}::${userId}`;
}

function getProgressDataByUserId(userId) {
  const raw = localStorage.getItem(getScopedStorageKey(STORAGE_BASE_KEY, userId));

  if (!raw) {
    return {};
  }

  try {
    return JSON.parse(raw);
  } catch (error) {
    console.error('Ошибка чтения прогресса:', error);
    return {};
  }
}

function getProgressData() {
  return getProgressDataByUserId(getStorageUserId());
}

function saveProgressData(data) {
  localStorage.setItem(getScopedStorageKey(STORAGE_BASE_KEY), JSON.stringify(data));
}

function getMetaDataByUserId(userId) {
  const raw = localStorage.getItem(getScopedStorageKey(META_BASE_KEY, userId));

  if (!raw) {
    return { solvedWithSolutionCount: 0 };
  }

  try {
    return {
      solvedWithSolutionCount: 0,
      ...JSON.parse(raw)
    };
  } catch (error) {
    console.error('Ошибка чтения мета-данных:', error);
    return { solvedWithSolutionCount: 0 };
  }
}

function getMetaData() {
  return getMetaDataByUserId(getStorageUserId());
}

function saveMetaData(data) {
  localStorage.setItem(getScopedStorageKey(META_BASE_KEY), JSON.stringify(data));
}

function getLessonProgress(lessonId) {
  const data = getProgressData();
  return data[lessonId] || {
    completed: false,
    theoryViewed: false,
    testPassed: false,
    practicePassed: false,
    lastAnswer: '',
    similarity: 0,
    testAttempts: 0,
    practiceAttempts: 0,
    showTestSolution: false,
    showPracticeSolution: false,
    usedPracticeSolution: false,
    countedSolvedWithSolution: false
  };
}

function updateLessonProgress(lessonId, updates) {
  const data = getProgressData();
  const currentLesson = getLessonProgress(lessonId);
  const wasCompleted = Boolean(currentLesson.completed);

  data[lessonId] = {
    ...currentLesson,
    ...updates
  };

  data[lessonId].completed = Boolean(data[lessonId].testPassed && data[lessonId].practicePassed);
  saveProgressData(data);

  if (!wasCompleted && data[lessonId].completed && data[lessonId].usedPracticeSolution && !data[lessonId].countedSolvedWithSolution) {
    const meta = getMetaData();
    meta.solvedWithSolutionCount += 1;
    saveMetaData(meta);

    data[lessonId].countedSolvedWithSolution = true;
    saveProgressData(data);
  }
}

function countCourseProgress(course, userId = getStorageUserId()) {
  const data = getProgressDataByUserId(userId);
  const total = course.lessons.length;
  const done = course.lessons.filter((lesson) => data[lesson.id]?.completed).length;
  const testDone = course.lessons.filter((lesson) => data[lesson.id]?.testPassed).length;
  const practiceDone = course.lessons.filter((lesson) => data[lesson.id]?.practicePassed).length;

  return { total, done, testDone, practiceDone, percent: total ? Math.round((done / total) * 100) : 0 };
}
