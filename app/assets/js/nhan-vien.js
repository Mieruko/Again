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
        <button class="btn-edit" data-id="${k.ma_nhan_vien}">Sửa</button>
        <button class="btn-delete" data-id="${k.ma_nhan_vien}">Xóa</button>
      </div>
    </div>
  `).join('');
}


  async function loadEmployees() {
    listEl.innerHTML = 'Loading...';
    try {
      const res = await fetch('/api/nhan-vien');
      if (!res.ok) throw new Error('Bad response');
      employees = await res.json();
      renderList();
    } catch (err) {
      console.error(err);
      listEl.innerHTML = 'Error loading employees';
    }
  }

  addBtn.addEventListener('click', () => {
    inputId.value = '';
    inputName.value = '';
    inputPhone.value = '';
    inputUsername.value = '';
    inputPassword.value = '';
    modal.style.display = 'flex';
    document.getElementById('employee-modal-title').textContent = 'Thêm nhân viên';
  });

  listEl.addEventListener('click', async (e) => {
    const edit = e.target.closest('.btn-edit');
    const del = e.target.closest('.btn-delete');
    if (edit) {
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
      const id = del.dataset.id;
      if (!confirm('Xóa nhân viên này?')) return;
      try {
        const res = await fetch(`/api/nhan-vien/${id}`, { method: 'DELETE' });
        if (!res.ok) throw new Error('Delete failed');
        await loadEmployees();
      } catch (err) {
        console.error(err);
        alert('Xóa thất bại');
      }
    }
  });

  document.getElementById('employee-cancel').addEventListener('click', () => { modal.style.display = 'none'; });

  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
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
        res = await fetch(`/api/nhan-vien/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      } else {
        res = await fetch('/api/nhan-vien', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      }
      if (!res.ok) throw new Error('Save failed');
      modal.style.display = 'none';
      await loadEmployees();
    } catch (err) {
      console.error(err);
      alert('Lưu thất bại');
    }
  });

  // initial load
  loadEmployees();
});
