// Trợ giúp xác thực admin đơn giản: form đăng nhập, lưu token, và fetch wrapper
(function () {
  function getToken() {
    return localStorage.getItem('admin_token');
  }
  function setToken(t) {
    if (t) localStorage.setItem('admin_token', t);
    else localStorage.removeItem('admin_token');
  }

  async function login(username, password) {
    const res = await fetch('/api/auth/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    if (!res.ok) throw await res.json();
    const data = await res.json();
    setToken(data.token);
    window.dispatchEvent(new CustomEvent('auth:login', { detail: data }));
    return data;
  }

  async function authFetch(url, opts = {}) {
    opts.headers = opts.headers || {};
    const token = getToken();
    if (token) opts.headers['Authorization'] = 'Bearer ' + token;
    const res = await fetch(url, opts);
    if (res.status === 401) {
  // phát sự kiện để các trang có thể hiển thị form đăng nhập
      window.dispatchEvent(new CustomEvent('auth:unauthorized'));
    }
    return res;
  }

  function createLoginWidget() {
    if (document.getElementById('admin-login-widget')) return;
    const div = document.createElement('div');
    div.id = 'admin-login-widget';
    div.style.position = 'fixed';
    div.style.right = '16px';
    div.style.top = '16px';
    div.style.background = 'white';
    div.style.border = '1px solid #ccc';
    div.style.padding = '12px';
    div.style.zIndex = 9999;
    div.innerHTML = `
      <div style="font-weight:700;margin-bottom:6px">Admin Login</div>
      <input id="admin-username" placeholder="username" style="display:block;margin-bottom:6px;width:180px" />
      <input id="admin-password" type="password" placeholder="password" style="display:block;margin-bottom:6px;width:180px" />
      <div style="text-align:right">
        <button id="admin-login-btn">Login</button>
        <button id="admin-logout-btn">Logout</button>
      </div>
      <div id="admin-login-msg" style="color:red;margin-top:6px"></div>
    `;
    document.body.appendChild(div);
    document.getElementById('admin-login-btn').addEventListener('click', async () => {
      const u = document.getElementById('admin-username').value;
      const p = document.getElementById('admin-password').value;
      try {
        await login(u, p);
        document.getElementById('admin-login-msg').textContent = 'Đăng nhập thành công';
      } catch (err) {
        document.getElementById('admin-login-msg').textContent = (err && err.message) ? err.message : JSON.stringify(err);
      }
    });
    document.getElementById('admin-logout-btn').addEventListener('click', () => {
      setToken(null);
      window.dispatchEvent(new CustomEvent('auth:logout'));
    });
  }

  // tự động thêm widget
  if (typeof window !== 'undefined') {
    window.auth = { login, authFetch, getToken, setToken };
    window.addEventListener('DOMContentLoaded', createLoginWidget);
  }
})();
