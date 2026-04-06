function getOverallProgress(userId = getStorageUserId()) {
  const statsList = COURSES.map((course) => countCourseProgress(course, userId));
  const totals = statsList.reduce((accumulator, stats) => {
    accumulator.totalLessons += stats.total;
    accumulator.doneLessons += stats.done;
    accumulator.totalTests += stats.testDone;
    accumulator.totalPractice += stats.practiceDone;
    return accumulator;
  }, {
    totalLessons: 0,
    doneLessons: 0,
    totalTests: 0,
    totalPractice: 0
  });

  totals.percent = totals.totalLessons ? Math.round((totals.doneLessons / totals.totalLessons) * 100) : 0;
  totals.meta = getMetaDataByUserId(userId);
  return totals;
}

function getAchievements(progress) {
  return [
    {
      title: 'Первый шаг',
      description: 'Заверши хотя бы 1 урок.',
      unlocked: progress.doneLessons >= 1,
      icon: '🚀'
    },
    {
      title: 'Уже в ритме',
      description: 'Заверши 10 уроков.',
      unlocked: progress.doneLessons >= 10,
      icon: '⚡'
    },
    {
      title: 'Половина пути',
      description: 'Набери 45 завершённых уроков.',
      unlocked: progress.doneLessons >= 45,
      icon: '📚'
    },
    {
      title: 'Мастер мини-портала',
      description: 'Заверши все 90 уроков.',
      unlocked: progress.doneLessons >= 90,
      icon: '👑'
    },
    {
      title: 'Глеб Шахворостов',
      description: 'Закончи 5 практик, используя готовые решения.',
      unlocked: progress.meta.solvedWithSolutionCount >= 5,
      icon: '🫡'
    }
  ];
}

function renderSummary() {
  const progress = getOverallProgress();
  const summary = document.getElementById('statsSummary');

  summary.innerHTML = `
    <article class="summary-card glass-card">
      <p class="summary-label">Все курсы</p>
      <strong>${progress.doneLessons} / ${progress.totalLessons}</strong>
      <span>уроков завершено</span>
    </article>
    <article class="summary-card glass-card">
      <p class="summary-label">Пройдено тестов</p>
      <strong>${progress.totalTests}</strong>
      <span>тестов выполнено</span>
    </article>
    <article class="summary-card glass-card">
      <p class="summary-label">Пройдено практик</p>
      <strong>${progress.totalPractice}</strong>
      <span>практических заданий завершено</span>
    </article>
    <article class="summary-card glass-card">
      <p class="summary-label">Готовые решения</p>
      <strong>${progress.meta.solvedWithSolutionCount}</strong>
      <span>практик завершено после подсказки</span>
    </article>
  `;

  return progress;
}

function renderAchievements(progress) {
  const achievementList = document.getElementById('achievementList');
  const achievements = getAchievements(progress);

  achievementList.innerHTML = achievements.map((achievement) => `
    <article class="achievement-card ${achievement.unlocked ? 'unlocked' : 'locked'}">
      <div class="achievement-icon">${achievement.unlocked ? achievement.icon : '🔒'}</div>
      <div>
        <h3>${achievement.title}</h3>
        <p>${achievement.description}</p>
      </div>
    </article>
  `).join('');
}

function renderStats() {
  const statsGrid = document.getElementById('statsGrid');

  statsGrid.innerHTML = COURSES.map((course) => {
    const stats = countCourseProgress(course);
    const nextLesson = getNextLessonNumber(course);

    return `
      <article class="stats-card">
        <div class="stats-course-head">
          <img src="${course.image}" alt="${course.title}" class="stats-course-image" />
          <div>
            <h3>${course.title}</h3>
            <p>${course.description}</p>
          </div>
        </div>

        <div class="stats-row">
          <div class="meta-chip">
            <span>Уроков</span>
            <strong>${stats.total}</strong>
          </div>
          <div class="meta-chip">
            <span>Завершено</span>
            <strong>${stats.done}</strong>
          </div>
          <div class="meta-chip">
            <span>Тестов</span>
            <strong>${stats.testDone}</strong>
          </div>
          <div class="meta-chip">
            <span>Практик</span>
            <strong>${stats.practiceDone}</strong>
          </div>
        </div>

        <div class="progress-bar">
          <div class="progress-fill progress-fill-animated" style="width: ${stats.percent}%"></div>
        </div>
        <p class="progress-line">Прогресс по курсу: ${stats.percent}%</p>
        <p class="progress-line">Следующий рекомендованный урок: ${nextLesson}</p>
        <a href="course.html?course=${course.id}&lesson=${nextLesson}" class="button button-primary">Продолжить курс</a>
      </article>
    `;
  }).join('');
}

function getLeaderboardData() {
  const users = getUsers();

  return users.map((user) => {
    const progress = getOverallProgress(user.id);
    return {
      user,
      progress
    };
  }).sort((first, second) => second.progress.doneLessons - first.progress.doneLessons);
}

function renderLeaderboard() {
  const leaderboardList = document.getElementById('leaderboardList');

  if (!leaderboardList) {
    return;
  }

  const rows = getLeaderboardData();

  if (!rows.length) {
    leaderboardList.innerHTML = '<p class="progress-line">Пока нет зарегистрированных студентов.</p>';
    return;
  }

  leaderboardList.innerHTML = rows.map((row, index) => `
    <div class="leaderboard-row ${row.user.id === getStorageUserId() ? 'leaderboard-row-current' : ''}">
      <div class="leaderboard-user">
        <span class="user-avatar user-avatar-small">${getUserInitials(row.user.name)}</span>
        <div>
          <strong>${row.user.name}</strong>
          <small>Студент</small>
        </div>
      </div>
      <div class="leaderboard-score">
        <span>#${index + 1}</span>
        <strong>${row.progress.doneLessons} уроков</strong>
      </div>
    </div>
  `).join('');
}

function renderCurrentUserPanel() {
  const panel = document.getElementById('currentUserPanel');

  if (!panel) {
    return;
  }

  const user = getCurrentUser();

  if (!user) {
    panel.innerHTML = `
      <div class="current-user-empty">
        <p class="section-text">Сейчас портал открыт без личного кабинета. Войди в аккаунт, чтобы сохранять отдельный прогресс и появиться в рейтинге.</p>
        <div class="hero-actions hero-actions-small">
          <a href="login.html" class="button button-secondary button-small">Войти</a>
          <a href="register.html" class="button button-primary button-small">Регистрация</a>
        </div>
      </div>
    `;
    return;
  }

  const progress = getOverallProgress(user.id);
  const unlockedAchievements = getAchievements(progress).filter((item) => item.unlocked).length;

  panel.innerHTML = `
    <div class="current-user-card">
      <div class="user-chip user-chip-large">
        <span class="user-avatar user-avatar-large">${getUserInitials(user.name)}</span>
        <div class="user-meta">
          <strong>${user.name}</strong>
          <small>${user.email}</small>
        </div>
      </div>
      <div class="stats-row">
        <div class="meta-chip">
          <span>Роль</span>
          <strong>Студент</strong>
        </div>
        <div class="meta-chip">
          <span>Завершено уроков</span>
          <strong>${progress.doneLessons}</strong>
        </div>
        <div class="meta-chip">
          <span>Открыто достижений</span>
          <strong>${unlockedAchievements}</strong>
        </div>
      </div>
    </div>
  `;
}

function resetProgress() {
  const confirmed = confirm('Точно сбросить весь прогресс? Это действие удалит прохождение уроков, тестов и практик только у текущего пользователя.');

  if (!confirmed) {
    return;
  }

  localStorage.removeItem(getScopedStorageKey(STORAGE_BASE_KEY));
  localStorage.removeItem(getScopedStorageKey(META_BASE_KEY));
  window.location.reload();
}

document.addEventListener('DOMContentLoaded', function initStatsPage() {
  const progress = renderSummary();
  renderCurrentUserPanel();
  renderLeaderboard();
  renderAchievements(progress);
  renderStats();

  const resetButton = document.getElementById('resetProgressButton');
  if (resetButton) {
    resetButton.addEventListener('click', resetProgress);
  }
});
