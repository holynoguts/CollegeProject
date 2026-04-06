let currentCourse = null;
let currentLessonIndex = 0;
let currentStep = 'theory';

function getEditorFileName(courseId) {
  if (courseId === 'html') {
    return 'index.html';
  }

  if (courseId === 'python') {
    return 'main.py';
  }

  return 'script.js';
}

function setActiveStep(step) {
  currentStep = step;

  document.querySelectorAll('.step-tab').forEach((tab) => {
    tab.classList.toggle('active', tab.dataset.step === step);
  });

  document.querySelectorAll('.lesson-panel').forEach((panel) => {
    panel.classList.toggle('active', panel.id === `panel-${step}`);
  });
}

function getUnlockedLessonIndex(course) {
  const firstNotDoneIndex = course.lessons.findIndex((lesson) => !getLessonProgress(lesson.id).completed);
  return firstNotDoneIndex === -1 ? course.lessons.length - 1 : firstNotDoneIndex;
}

function setFeedback(elementId, text, type) {
  const element = document.getElementById(elementId);
  element.textContent = text;
  element.className = `feedback-line ${type || ''}`;
}

function toggleElementVisibility(elementId, shouldShow) {
  const element = document.getElementById(elementId);

  if (!element) {
    return;
  }

  element.classList.toggle('hidden', !shouldShow);
}

function renderCourseHeader(course) {
  document.getElementById('courseTitle').textContent = course.title;
  document.getElementById('courseDescription').textContent = course.description;
  document.getElementById('courseCategory').textContent = `Курс: ${course.title}`;
  document.getElementById('courseHeroImage').src = course.image;
  document.getElementById('courseHeroImage').alt = course.title;

  const stats = countCourseProgress(course);
  document.getElementById('lessonTotal').textContent = stats.total;
  document.getElementById('lessonDone').textContent = stats.done;
  document.getElementById('currentLessonNumber').textContent = currentLessonIndex + 1;
  document.getElementById('courseProgressBar').style.width = `${stats.percent}%`;
  document.getElementById('courseProgressText').textContent = `Общий прогресс курса: ${stats.percent}%`;
}

function renderLessonNav(course) {
  const lessonNav = document.getElementById('lessonNav');
  const unlockedIndex = getUnlockedLessonIndex(course);

  lessonNav.innerHTML = course.lessons.map((lesson, index) => {
    const progress = getLessonProgress(lesson.id);
    const isActive = index === currentLessonIndex;
    const isLocked = index > unlockedIndex;
    const statusText = progress.completed
      ? 'Пройден'
      : progress.testPassed || progress.practicePassed
        ? 'В процессе'
        : isLocked
          ? 'Закрыт'
          : 'Доступен';

    return `
      <button class="lesson-nav-item ${isActive ? 'active' : ''} ${isLocked ? 'locked' : ''}" data-index="${index}" ${isLocked ? 'disabled' : ''}>
        <span class="lesson-nav-number">${lesson.number}</span>
        <span class="lesson-nav-text">
          <strong>${lesson.title}</strong>
          <small>${statusText}</small>
        </span>
      </button>
    `;
  }).join('');

  document.querySelectorAll('.lesson-nav-item').forEach((button) => {
    button.addEventListener('click', function handleLessonNavClick() {
      if (button.disabled) {
        return;
      }

      currentLessonIndex = Number(button.dataset.index);
      currentStep = 'theory';
      renderCoursePage(currentCourse);
    });
  });
}

function renderTheory(lesson) {
  const theoryContent = document.getElementById('theoryContent');
  theoryContent.innerHTML = lesson.theory.map((paragraph) => `<p>${paragraph}</p>`).join('');
}

function renderTest(lesson, progress) {
  document.getElementById('testQuestion').textContent = lesson.test.question;
  document.getElementById('testOptions').innerHTML = lesson.test.options.map((option, index) => `
    <label class="test-option">
      <input type="radio" name="lesson-test" value="${index}" ${progress.testPassed && index === lesson.test.correctIndex ? 'checked' : ''}>
      <span>${option}</span>
    </label>
  `).join('');

  if (progress.testPassed) {
    setFeedback('testFeedback', 'Верно! Тест пройден. Теперь можно открыть практику.', 'status-done');
  } else {
    setFeedback('testFeedback', '', '');
  }

  toggleElementVisibility('showTestSolutionButton', progress.testAttempts >= 3 || progress.showTestSolution);
  toggleElementVisibility('testSolutionBox', progress.showTestSolution);

  if (progress.showTestSolution) {
    document.getElementById('testSolutionBox').innerHTML = `<strong>Правильный ответ:</strong> ${lesson.test.options[lesson.test.correctIndex]}`;
  }

  document.getElementById('toPracticeButton').disabled = !progress.testPassed;
}

function renderPractice(lesson, progress) {
  document.getElementById('practiceTask').textContent = lesson.practice.task;
  document.getElementById('practiceInput').value = progress.lastAnswer || '';
  document.getElementById('editorFileName').textContent = getEditorFileName(currentCourse.id);
  document.getElementById('editorLessonLabel').textContent = `${lesson.number}. ${lesson.title}`;

  if (progress.practicePassed) {
    setFeedback('practiceFeedback', 'Отлично! Практика принята, урок завершён. Нажми «Следующий урок».', 'status-done');
  } else {
    setFeedback('practiceFeedback', '', '');
  }

  toggleElementVisibility('showPracticeSolutionButton', progress.practiceAttempts >= 3 || progress.showPracticeSolution);
  toggleElementVisibility('practiceSolutionBox', progress.showPracticeSolution);

  if (progress.showPracticeSolution) {
    document.getElementById('practiceSolutionBox').textContent = lesson.practice.solution;
  }

  document.getElementById('nextLessonButton').disabled = !progress.completed;
}

function renderLessonWorkspace(course) {
  const lesson = course.lessons[currentLessonIndex];
  const progress = getLessonProgress(lesson.id);

  document.getElementById('lessonStepLabel').textContent = `Урок ${lesson.number} из ${course.lessons.length}`;
  document.getElementById('lessonTitle').textContent = lesson.title;
  document.getElementById('lessonShortInfo').textContent = lesson.summary;
  document.getElementById('lessonStatusTag').textContent = progress.completed ? 'Урок пройден' : 'Урок не завершён';
  document.getElementById('lessonStatusTag').className = `tag ${progress.completed ? 'tag-success' : ''}`;

  renderTheory(lesson);
  renderTest(lesson, progress);
  renderPractice(lesson, progress);
  setActiveStep(currentStep);
}

function attachWorkspaceEvents(course) {
  document.querySelectorAll('.step-tab').forEach((tab) => {
    tab.addEventListener('click', function handleTabClick() {
      const step = tab.dataset.step;
      const lesson = course.lessons[currentLessonIndex];
      const progress = getLessonProgress(lesson.id);

      if (step === 'practice' && !progress.testPassed) {
        setFeedback('testFeedback', 'Сначала ответь на тест, потом откроется практика.', 'status-pending');
        setActiveStep('test');
        return;
      }

      setActiveStep(step);
    });
  });

  document.getElementById('toTestButton').onclick = function handleToTest() {
    const lesson = course.lessons[currentLessonIndex];
    updateLessonProgress(lesson.id, { theoryViewed: true });
    setActiveStep('test');
  };

  document.getElementById('checkTestButton').onclick = function handleCheckTest() {
    const lesson = course.lessons[currentLessonIndex];
    const selected = document.querySelector('input[name="lesson-test"]:checked');

    if (!selected) {
      setFeedback('testFeedback', 'Сначала выбери один вариант ответа.', 'status-pending');
      return;
    }

    const isCorrect = Number(selected.value) === lesson.test.correctIndex;

    if (isCorrect) {
      updateLessonProgress(lesson.id, { testPassed: true, testAttempts: 0, showTestSolution: false });
      renderCoursePage(course);
      setActiveStep('test');
      setFeedback('testFeedback', 'Верно! Теперь переходи к практике.', 'status-done');
      return;
    }

    const progress = getLessonProgress(lesson.id);
    const nextAttempts = (progress.testAttempts || 0) + 1;

    updateLessonProgress(lesson.id, {
      testPassed: false,
      testAttempts: nextAttempts,
      showTestSolution: progress.showTestSolution
    });

    setFeedback(
      'testFeedback',
      nextAttempts >= 3
        ? 'Неправильно! Попробуй еще раз. Если нужно, нажми «Показать решение», посмотри правильный вариант и ответь заново.'
        : 'Неправильно! Попробуй еще раз и ещё раз посмотри теорию этого урока.',
      'status-pending'
    );

    toggleElementVisibility('showTestSolutionButton', nextAttempts >= 3 || progress.showTestSolution);
    document.getElementById('toPracticeButton').disabled = true;
  };

  document.getElementById('toPracticeButton').onclick = function handleToPractice() {
    if (!document.getElementById('toPracticeButton').disabled) {
      setActiveStep('practice');
    }
  };

  document.getElementById('showTestSolutionButton').onclick = function handleShowTestSolution() {
    const lesson = course.lessons[currentLessonIndex];
    updateLessonProgress(lesson.id, { showTestSolution: true });
    renderCoursePage(course);
    setActiveStep('test');
    setFeedback('testFeedback', 'Подсказка открыта. Посмотри правильный ответ и выбери его самостоятельно.', 'status-pending');
  };

  document.getElementById('checkPracticeButton').onclick = function handleCheckPractice() {
    const lesson = course.lessons[currentLessonIndex];
    const textarea = document.getElementById('practiceInput');
    const userAnswer = textarea.value.trim();

    if (!userAnswer) {
      setFeedback('practiceFeedback', 'Сначала введи свой ответ в поле практики.', 'status-pending');
      return;
    }

    const isPassed = isExactPracticeMatch(userAnswer, lesson.practice.solution);
    const progress = getLessonProgress(lesson.id);
    const nextAttempts = isPassed ? 0 : (progress.practiceAttempts || 0) + 1;

    updateLessonProgress(lesson.id, {
      practicePassed: isPassed,
      lastAnswer: userAnswer,
      similarity: calculateSimilarity(userAnswer, lesson.practice.solution),
      practiceAttempts: nextAttempts,
      showPracticeSolution: isPassed ? false : progress.showPracticeSolution
    });

    if (isPassed) {
      renderCoursePage(course);
      setActiveStep('practice');
      setFeedback('practiceFeedback', 'Отлично! Всё верно. Урок сразу засчитан, можно переходить дальше.', 'status-done');
      return;
    }

    const hint = getPracticeHint(userAnswer, lesson.practice.solution);
    const supportText = nextAttempts >= 3
      ? ' Нужна помощь — нажми «Показать решение», сравни свой ответ и перепиши его правильно.'
      : '';

    setFeedback(
      'practiceFeedback',
      `Неправильно! Попробуй еще раз. ${hint}${supportText}`,
      'status-pending'
    );

    toggleElementVisibility('showPracticeSolutionButton', nextAttempts >= 3 || progress.showPracticeSolution);
    document.getElementById('nextLessonButton').disabled = true;
  };

  document.getElementById('showPracticeSolutionButton').onclick = function handleShowPracticeSolution() {
    const lesson = course.lessons[currentLessonIndex];
    updateLessonProgress(lesson.id, { showPracticeSolution: true, usedPracticeSolution: true });
    renderCoursePage(course);
    setActiveStep('practice');
    setFeedback('practiceFeedback', 'Решение открыто. Сравни его со своим ответом и попробуй ввести правильный вариант сам.', 'status-pending');
  };

  document.getElementById('nextLessonButton').onclick = function handleNextLesson() {
    const lesson = course.lessons[currentLessonIndex];
    const progress = getLessonProgress(lesson.id);

    if (!progress.completed) {
      setFeedback('practiceFeedback', 'Сначала реши практику правильно, тогда откроется следующий урок.', 'status-pending');
      return;
    }

    if (currentLessonIndex < course.lessons.length - 1) {
      currentLessonIndex += 1;
      currentStep = 'theory';
      updateUrl(course.id, currentLessonIndex + 1);
      renderCoursePage(course);
      return;
    }

    setFeedback('practiceFeedback', 'Ты завершил последний урок этого курса. Отличная работа!', 'status-done');
  };
}

function updateUrl(courseId, lessonNumber) {
  const url = new URL(window.location.href);
  url.searchParams.set('course', courseId);
  url.searchParams.set('lesson', lessonNumber);
  window.history.replaceState({}, '', url);
}

function bindLessonSearch(course) {
  const searchInput = document.getElementById('lessonSearchInput');

  if (!searchInput) {
    return;
  }

  searchInput.oninput = function handleLessonSearch() {
    const query = searchInput.value.trim().toLowerCase();

    document.querySelectorAll('.lesson-nav-item').forEach((item) => {
      const text = item.textContent.toLowerCase();
      const shouldShow = text.includes(query);
      item.classList.toggle('hidden-by-search', !shouldShow);
    });
  };
}

function renderCoursePage(course) {
  currentCourse = course;
  renderCourseHeader(course);
  renderLessonNav(course);
  renderLessonWorkspace(course);
  attachWorkspaceEvents(course);
  bindLessonSearch(course);
  updateUrl(course.id, currentLessonIndex + 1);
}

function initCoursePage() {
  const courseId = getCourseIdFromUrl();
  const course = getCourseById(courseId);

  if (!course) {
    window.location.href = 'index.html';
    return;
  }

  const requestedLesson = getLessonNumberFromUrl();
  const unlockedLesson = getUnlockedLessonIndex(course) + 1;
  const recommendedLesson = getNextLessonNumber(course);

  let startLesson = recommendedLesson;

  if (requestedLesson && requestedLesson >= 1 && requestedLesson <= course.lessons.length) {
    startLesson = Math.min(requestedLesson, unlockedLesson);
  }

  currentLessonIndex = startLesson - 1;
  renderCoursePage(course);
}

document.addEventListener('DOMContentLoaded', initCoursePage);
