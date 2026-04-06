const USERS_KEY = 'hexlet-college-users';
const CURRENT_USER_KEY = 'hexlet-college-current-user';

function createUserId() {
  if (window.crypto && typeof window.crypto.randomUUID === 'function') {
    return window.crypto.randomUUID();
  }

  return `user-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
}

function getUsers() {
  const raw = localStorage.getItem(USERS_KEY);

  if (!raw) {
    return [];
  }

  try {
    return JSON.parse(raw);
  } catch (error) {
    console.error('Ошибка чтения списка пользователей:', error);
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function getCurrentUser() {
  const raw = localStorage.getItem(CURRENT_USER_KEY);

  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw);
  } catch (error) {
    console.error('Ошибка чтения текущего пользователя:', error);
    return null;
  }
}

function saveCurrentUser(user) {
  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
}

function clearCurrentUser() {
  localStorage.removeItem(CURRENT_USER_KEY);
}

function findUserByEmail(email) {
  return getUsers().find((user) => user.email.toLowerCase() === email.toLowerCase()) || null;
}

function getUserInitials(name) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}

function getProgressKeyByUserId(userId) {
  return `hexlet-college-progress::${userId}`;
}

function getMetaKeyByUserId(userId) {
  return `hexlet-college-meta::${userId}`;
}

function createSeededProgress() {
  if (typeof COURSES === 'undefined') {
    return {};
  }

  const progress = {};

  COURSES.forEach((course) => {
    let doneCount = 0;

    if (course.id === 'html') {
      doneCount = 12;
    } else if (course.id === 'python') {
      doneCount = 5;
    } else if (course.id === 'javascript') {
      doneCount = 8;
    }

    course.lessons.forEach((lesson, index) => {
      if (index < doneCount) {
        progress[lesson.id] = {
          completed: true,
          theoryViewed: true,
          testPassed: true,
          practicePassed: true,
          lastAnswer: lesson.practice.solution,
          similarity: 1,
          testAttempts: 0,
          practiceAttempts: 0,
          showTestSolution: false,
          showPracticeSolution: false,
          usedPracticeSolution: index < 5,
          countedSolvedWithSolution: index < 5
        };
      }
    });
  });

  return progress;
}

function seedDemoDataForUser(userId) {
  if (!userId || typeof COURSES === 'undefined') {
    return;
  }

  if (!localStorage.getItem(getProgressKeyByUserId(userId))) {
    localStorage.setItem(getProgressKeyByUserId(userId), JSON.stringify(createSeededProgress()));
  }

  if (!localStorage.getItem(getMetaKeyByUserId(userId))) {
    localStorage.setItem(getMetaKeyByUserId(userId), JSON.stringify({ solvedWithSolutionCount: 5 }));
  }
}

function initUsers() {
  const users = getUsers();
  const glebEmail = 'gleb@hexlet.dev';
  const hasGleb = users.some((user) => user.email.toLowerCase() === glebEmail);

  if (!hasGleb) {
    users.push({
      id: 'gleb-demo',
      name: 'Глеб Шахворостов',
      email: glebEmail,
      password: '123456',
      role: 'demo-student'
    });
    saveUsers(users);
  }

  seedDemoDataForUser('gleb-demo');
}

function registerUser(name, email, password) {
  const users = getUsers();

  if (users.some((user) => user.email.toLowerCase() === email.toLowerCase())) {
    return { ok: false, message: 'Пользователь с таким email уже существует.' };
  }

  const user = {
    id: createUserId(),
    name,
    email,
    password,
    role: 'student'
  };

  users.push(user);
  saveUsers(users);
  saveCurrentUser(user);

  return { ok: true, user };
}

function loginUser(email, password) {
  const user = findUserByEmail(email);

  if (!user || user.password !== password) {
    return { ok: false, message: 'Неверный email или пароль.' };
  }

  saveCurrentUser(user);
  return { ok: true, user };
}

function logoutUser() {
  clearCurrentUser();
  window.location.href = 'index.html';
}

function renderAuthArea() {
  const authArea = document.getElementById('authArea');

  if (!authArea) {
    return;
  }

  const user = getCurrentUser();

  if (!user) {
    authArea.innerHTML = `
      <div class="auth-actions">
        <a href="login.html" class="button button-secondary button-small">Войти</a>
        <a href="register.html" class="button button-primary button-small">Регистрация</a>
      </div>
    `;
    return;
  }

  const roleText = 'Студент';

  authArea.innerHTML = `
    <div class="user-chip">
      <span class="user-avatar">${getUserInitials(user.name)}</span>
      <div class="user-meta">
        <strong>${user.name}</strong>
        <small>${roleText}</small>
      </div>
      <button type="button" class="button button-secondary button-small" id="logoutButton">Выйти</button>
    </div>
  `;

  const logoutButton = document.getElementById('logoutButton');
  if (logoutButton) {
    logoutButton.addEventListener('click', logoutUser);
  }
}

function initAuthForms() {
  const registerForm = document.getElementById('registerForm');
  const loginForm = document.getElementById('loginForm');

  if (registerForm) {
    registerForm.addEventListener('submit', function handleRegister(event) {
      event.preventDefault();

      const name = document.getElementById('registerName').value.trim();
      const email = document.getElementById('registerEmail').value.trim();
      const password = document.getElementById('registerPassword').value.trim();
      const confirmPassword = document.getElementById('registerConfirmPassword').value.trim();
      const feedback = document.getElementById('authFeedback');

      if (!name || !email || !password || !confirmPassword) {
        feedback.textContent = 'Заполни все поля формы.';
        feedback.className = 'feedback-line status-pending';
        return;
      }

      if (password.length < 6) {
        feedback.textContent = 'Пароль должен содержать минимум 6 символов.';
        feedback.className = 'feedback-line status-pending';
        return;
      }

      if (password !== confirmPassword) {
        feedback.textContent = 'Пароли не совпадают.';
        feedback.className = 'feedback-line status-pending';
        return;
      }

      const result = registerUser(name, email, password);

      if (!result.ok) {
        feedback.textContent = result.message;
        feedback.className = 'feedback-line status-pending';
        return;
      }

      feedback.textContent = 'Аккаунт создан. Сейчас ты перейдёшь на главную страницу.';
      feedback.className = 'feedback-line status-done';
      setTimeout(() => {
        window.location.href = 'index.html';
      }, 700);
    });
  }

  if (loginForm) {
    loginForm.addEventListener('submit', function handleLogin(event) {
      event.preventDefault();

      const email = document.getElementById('loginEmail').value.trim();
      const password = document.getElementById('loginPassword').value.trim();
      const feedback = document.getElementById('authFeedback');

      if (!email || !password) {
        feedback.textContent = 'Заполни email и пароль.';
        feedback.className = 'feedback-line status-pending';
        return;
      }

      const result = loginUser(email, password);

      if (!result.ok) {
        feedback.textContent = result.message;
        feedback.className = 'feedback-line status-pending';
        return;
      }

      feedback.textContent = `Добро пожаловать, ${result.user.name}.`;
      feedback.className = 'feedback-line status-done';
      setTimeout(() => {
        window.location.href = 'index.html';
      }, 500);
    });
  }
}

document.addEventListener('DOMContentLoaded', function initAuth() {
  initUsers();
  renderAuthArea();
  initAuthForms();
});
