document.addEventListener('DOMContentLoaded', () => {
  const listEl = document.querySelector('.employee-list');
  const modal = document.getElementById('employee-modal');
  const form = document.getElementById('employee-form');
  const inputId = document.getElementById('employee-id');
  const inputName = document.getElementById('employee-name');
  const inputDob = document.getElementById('employee-dob');
  const inputGender = document.getElementById('employee-gender');
  const inputRole = document.getElementById('employee-role');
  const inputAddress = document.getElementById('employee-address');
  const inputPhone = document.getElementById('employee-phone');
  const inputUsername = document.getElementById('employee-username');
  const inputPassword = document.getElementById('employee-password');
  const addBtn = document.getElementById('add-employee');

  let employees = [];
  let currentUser = null;

  const isAdmin = () => currentUser && currentUser.chuc_vu === 'Quản lý';

  function checkAuth() {
    if (!window.auth || !window.auth.authFetch) {
      console.error('admin-auth.js chưa load! Kiểm tra thứ tự script trong HTML.');
      return false;
    }
    return true;
  }

  async function getCurrentUser() {
    if (!checkAuth()) {
      listEl.innerHTML = '<em style="color: red;">Lỗi: Hệ thống xác thực chưa sẵn sàng</em>';
      return;
    }

    try {
      const token = window.auth.getToken();
      console.log('Token hiện tại:', token);
      
      if (!token) {
        listEl.innerHTML = '<em style="color: orange;">Vui lòng đăng nhập để xem danh sách nhân viên</em>';
        if (addBtn) addBtn.style.display = 'none';
        return;
      }

      console.log('>>> Bắt đầu gọi API current-user...');
      const res = await window.auth.authFetch('/api/auth/current-user');
      
      if (!res.ok) {
        const errorText = await res.text();
        console.error('Error response:', errorText);
        throw new Error('Không thể lấy thông tin user');
      }
      
      currentUser = await res.json();
      console.log('Current user:', currentUser);
      
      if (addBtn) {
        addBtn.style.display = isAdmin() ? 'block' : 'none';
      }
    } catch (err) {
      console.error('Error getting current user:', err);
      currentUser = null;
      if (addBtn) addBtn.style.display = 'none';
      listEl.innerHTML = '<em style="color: orange;">Vui lòng đăng nhập lại</em>';
    }
  }

  function renderList() {
    if (!employees.length) {
      listEl.innerHTML = '<em>Không có nhân viên</em>';
      return;
    }

    listEl.innerHTML = employees.map(k => `
      <div class="employee-item" data-id="${k.ma_nhan_vien}">
        <div>${k.ten || ''} <small>(${k.username || ''})</small></div>
        <div>${k.gioi_tinh || ''}</div>
        <div>${k.chuc_vu || ''}</div>
        <div>${k.ngay_sinh ? k.ngay_sinh.split('T')[0] : ''}</div>
        <div>${k.dia_chi || ''}<br>${k.sdt || ''}</div>
        <div>
          ${isAdmin() ? `
            <button class="btn-edit" data-id="${k.ma_nhan_vien}">Sửa</button>
            <button class="btn-delete" data-id="${k.ma_nhan_vien}">Xóa</button>
          ` : '<span style="color: #999; font-style: italic;">Chỉ xem</span>'}
        </div>
      </div>
    `).join('');
  }

  async function loadEmployees() {
    if (!checkAuth()) return;
    
    listEl.innerHTML = 'Loading...';
    try {
      const token = window.auth.getToken();
      
      if (!token) {
        listEl.innerHTML = '<em style="color: orange;">Vui lòng đăng nhập để xem danh sách nhân viên</em>';
        return;
      }

      console.log('>>> Bắt đầu gọi API nhan-vien...');
      const res = await window.auth.authFetch('/api/nhan-vien');
      
      if (!res.ok) {
        const errorText = await res.text();
        console.error('Error loading employees:', errorText);
        throw new Error(`HTTP ${res.status}`);
      }
      
      employees = await res.json();
      renderList();
    } catch (err) {
      console.error('Load employees error:', err);
      listEl.innerHTML = `<em style="color: red;">Lỗi tải danh sách: ${err.message}</em>`;
    }
  }

  addBtn.addEventListener('click', () => {
    if (!isAdmin()) {
      alert('Bạn không có quyền thêm nhân viên!');
      return;
    }
    inputId.value = '';
    inputName.value = '';
    inputPhone.value = '';
    inputUsername.value = '';
    inputPassword.value = '';
    inputDob.value = '';
    inputGender.value = '';
    inputRole.value = '';
    inputAddress.value = '';
    modal.style.display = 'flex';
    document.getElementById('employee-modal-title').textContent = 'Thêm nhân viên';
  });

  listEl.addEventListener('click', async (e) => {
    const edit = e.target.closest('.btn-edit');
    const del = e.target.closest('.btn-delete');
    
    if (edit) {
      if (!isAdmin()) {
        alert('Bạn không có quyền sửa nhân viên!');
        return;
      }
      const id = edit.dataset.id;
      const emp = employees.find(x => String(x.ma_nhan_vien) === String(id));
      if (!emp) return;
      inputId.value = emp.ma_nhan_vien;
      inputName.value = emp.ten || '';
      inputDob.value = emp.ngay_sinh ? emp.ngay_sinh.split('T')[0] : '';
      inputGender.value = emp.gioi_tinh || '';
      inputRole.value = emp.chuc_vu || '';
      inputAddress.value = emp.dia_chi || '';
      inputPhone.value = emp.sdt || '';
      inputUsername.value = emp.username || '';
      inputPassword.value = '';
      modal.style.display = 'flex';
      document.getElementById('employee-modal-title').textContent = 'Sửa nhân viên';
      return;
    }
    
    if (del) {
      if (!isAdmin()) {
        alert('Bạn không có quyền xóa nhân viên!');
        return;
      }
      const id = del.dataset.id;
      if (!confirm('Xóa nhân viên này?')) return;
      try {
        const res = await window.auth.authFetch(`/api/nhan-vien/${id}`, { method: 'DELETE' });
        if (!res.ok) throw new Error('Delete failed');
        await loadEmployees();
      } catch (err) {
        console.error(err);
        alert('Xóa thất bại');
      }
    }
  });

  document.getElementById('employee-cancel').addEventListener('click', () => { 
    modal.style.display = 'none'; 
  });

  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    
    if (!isAdmin()) {
      alert('Bạn không có quyền thực hiện thao tác này!');
      return;
    }
    
    const id = inputId.value;
    const payload = {
      ten: inputName.value.trim(),
      ngay_sinh: inputDob.value || null,
      gioi_tinh: inputGender.value || null,
      chuc_vu: inputRole.value || null,
      dia_chi: inputAddress.value || null,
      sdt: inputPhone.value.trim(),
      username: inputUsername.value.trim()
    };
    if (inputPassword.value) payload.password = inputPassword.value;
    
    try {
      let res;
      if (id) {
        res = await window.auth.authFetch(`/api/nhan-vien/${id}`, { 
          method: 'PUT', 
          headers: { 'Content-Type': 'application/json' }, 
          body: JSON.stringify(payload) 
        });
      } else {
        res = await window.auth.authFetch('/api/nhan-vien', { 
          method: 'POST', 
          headers: { 'Content-Type': 'application/json' }, 
          body: JSON.stringify(payload) 
        });
      }
      if (!res.ok) throw new Error('Save failed');
      modal.style.display = 'none';
      await loadEmployees();
    } catch (err) {
      console.error(err);
      alert('Lưu thất bại');
    }
  });

  window.addEventListener('auth:login', async () => {
    await getCurrentUser();
    await loadEmployees();
  });

  window.addEventListener('auth:logout', () => {
    currentUser = null;
    if (addBtn) addBtn.style.display = 'none';
    employees = [];
    renderList();
  });

  window.addEventListener('auth:unauthorized', () => {
    currentUser = null;
    if (addBtn) addBtn.style.display = 'none';
    alert('Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại!');
  });

  async function init() {
    if (!checkAuth()) {
      setTimeout(init, 100);
      return;
    }
    
    await getCurrentUser();
    await loadEmployees();
  }

  init();
});