function buildCourseCard(course) {
  const stats = countCourseProgress(course);

  return `
    <article class="course-card course-card-rich">
      <div class="course-image-box">
        <img src="${course.image}" alt="${course.title}" class="course-image" />
      </div>

      <div class="card-top">
        <span class="card-badge">${course.badge}</span>
        <span class="tag">30 уроков</span>
      </div>

      <h3>${course.title}</h3>
      <p>${course.description}</p>

      <div class="course-meta">
        <div class="meta-chip">
          <span>Завершено уроков</span>
          <strong>${stats.done}/${stats.total}</strong>
        </div>
        <div class="meta-chip">
          <span>Тестов выполнено</span>
          <strong>${stats.testDone}</strong>
        </div>
        <div class="meta-chip">
          <span>Практических заданий</span>
          <strong>${stats.practiceDone}</strong>
        </div>
      </div>

      <div class="progress-bar">
        <div class="progress-fill" style="width: ${stats.percent}%"></div>
      </div>
      <p class="progress-line">Общий прогресс: ${stats.percent}%</p>

      <a href="course.html?course=${course.id}" class="button button-primary">Открыть курс</a>
    </article>
  `;
}

function renderCourses(filteredCourses = COURSES) {
  const coursesGrid = document.getElementById('coursesGrid');
  const info = document.getElementById('courseSearchInfo');

  if (!filteredCourses.length) {
    coursesGrid.innerHTML = '<div class="glass-card empty-search">Ничего не найдено. Попробуй другой запрос.</div>';
    info.textContent = 'Совпадений нет.';
    return;
  }

  coursesGrid.innerHTML = filteredCourses.map(buildCourseCard).join('');
  info.textContent = filteredCourses.length === COURSES.length
    ? 'Отображены все курсы.'
    : `Найдено курсов: ${filteredCourses.length}`;
}

function handleCourseSearch() {
  const input = document.getElementById('courseSearchInput');

  if (!input) {
    renderCourses();
    return;
  }

  const query = input.value.trim().toLowerCase();
  const filteredCourses = COURSES.filter((course) => {
    const haystack = `${course.title} ${course.description} ${course.badge}`.toLowerCase();
    return haystack.includes(query);
  });

  renderCourses(filteredCourses);
}

function renderHeroUserState() {
  const heroCard = document.querySelector('.official-side-card');

  if (!heroCard) {
    return;
  }

  const user = getCurrentUser();

  if (!user) {
    heroCard.insertAdjacentHTML('beforeend', `
      <div class="hero-user-note">
        <p><strong>Войди или зарегистрируйся</strong>, чтобы сохранить отдельный учебный кабинет и соревноваться в рейтинге студентов.</p>
        <div class="hero-actions hero-actions-small">
          <a href="login.html" class="button button-secondary button-small">Войти</a>
          <a href="register.html" class="button button-primary button-small">Регистрация</a>
        </div>
      </div>
    `);
    return;
  }

  heroCard.insertAdjacentHTML('beforeend', `
    <div class="hero-user-note hero-user-note-logged">
      <p><strong>Сейчас в системе:</strong> ${user.name}</p>
      <p class="progress-line">Твой прогресс по курсам отображается прямо на карточках ниже.</p>
    </div>
  `);
}

document.addEventListener('DOMContentLoaded', function initMainPage() {
  renderCourses();
  renderHeroUserState();

  const searchInput = document.getElementById('courseSearchInput');
  if (searchInput) {
    searchInput.addEventListener('input', handleCourseSearch);
  }
});
