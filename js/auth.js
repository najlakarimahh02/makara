/* =============================================================
   MAKARA — auth.js
   Demonstration-only authentication using localStorage.
   NOT production-secure. Do NOT use this approach in production.
   ============================================================= */

const MAKARA_AUTH = (function () {
  const SESSION_KEY = MAKARA_STORE.KEYS.session;

  function getSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }
  function setSession(user) {
    if (!user) { localStorage.removeItem(SESSION_KEY); return; }
    // store only safe fields
    const safe = { id: user.id, name: user.name, email: user.email, role: user.role, avatarInitials: user.avatarInitials };
    localStorage.setItem(SESSION_KEY, JSON.stringify(safe));
  }

  function login(email, password) {
    if (!email || !password) {
      return { ok: false, error: 'Email dan kata sandi wajib diisi.' };
    }
    const user = MAKARA_STORE.findUserByEmail(email);
    if (!user) {
      return { ok: false, error: 'Akun tidak ditemukan. Periksa kembali email Anda.' };
    }
    if (user.password !== password) {
      return { ok: false, error: 'Kata sandi salah. Silakan coba lagi.' };
    }
    setSession(user);
    return { ok: true, user };
  }

  function register(data) {
    const { name, email, password, confirm } = data;
    if (!name || !email || !password) {
      return { ok: false, error: 'Semua field wajib diisi.' };
    }
    if (password.length < 6) {
      return { ok: false, error: 'Kata sandi minimal 6 karakter.' };
    }
    if (confirm !== undefined && password !== confirm) {
      return { ok: false, error: 'Konfirmasi kata sandi tidak cocok.' };
    }
    if (MAKARA_STORE.findUserByEmail(email)) {
      return { ok: false, error: 'Email sudah terdaftar. Silakan masuk.' };
    }
    const initials = (name.trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('') || 'KR').toUpperCase();
    const user = MAKARA_STORE.saveUser({
      name, email, password,
      role: 'user',
      bio: '',
      location: '',
      interests: data.interests || [],
      currentLevel: data.currentLevel || 'Pemula',
      desiredSkills: data.desiredSkills || [],
      goals: data.goals || '',
      avatarInitials: initials,
    });
    setSession(user);
    return { ok: true, user };
  }

  function logout() {
    localStorage.removeItem(SESSION_KEY);
  }

  function getCurrentUser() {
    const sess = getSession();
    if (!sess) return null;
    // hydrate full user from store
    return MAKARA_STORE.getUser(sess.id) || sess;
  }

  function isLoggedIn() { return !!getSession(); }
  function isAdmin() {
    const u = getCurrentUser();
    return u && u.role === 'admin';
  }

  function requireAuth(redirect) {
    if (!isLoggedIn()) {
      const next = encodeURIComponent(window.location.pathname.split('/').pop() || 'dashboard.html');
      window.location.href = (redirect || 'login.html') + '?next=' + next;
      return false;
    }
    return true;
  }
  function requireAdmin(redirect) {
    if (!isLoggedIn() || !isAdmin()) {
      window.location.href = redirect || 'admin.html';
      return false;
    }
    return true;
  }

  function updateProfile(userId, data) {
    const user = MAKARA_STORE.getUser(userId);
    if (!user) return { ok: false, error: 'Pengguna tidak ditemukan.' };
    const updated = MAKARA_STORE.saveUser({ ...user, ...data });
    setSession(updated);
    return { ok: true, user: updated };
  }

  return {
    login, register, logout,
    getCurrentUser, isLoggedIn, isAdmin,
    requireAuth, requireAdmin,
    updateProfile,
  };
})();
