document.addEventListener('DOMContentLoaded', () => {
  const listEl = document.querySelector('.customer-list');
  const modal = document.getElementById('customer-modal');
  const form = document.getElementById('customer-form');
  const inputId = document.getElementById('customer-id');
  const inputName = document.getElementById('customer-name');
  const inputPhone = document.getElementById('customer-phone');
  const inputEmail = document.getElementById('customer-email');
  const inputType = document.getElementById('customer-type');
  const addBtn = document.getElementById('add-customer');
  const editBtn = document.getElementById('edit-customer');
  const deleteBtn = document.getElementById('delete-customer');

  let customers = [];
  let selectedId = null;

  function renderList() {
    if (!customers.length) {
      listEl.innerHTML = '<em>Không có khách hàng</em>';
      return;
    }
    listEl.innerHTML = customers.map(k => `
  <div class="customer-row" data-id="${k.ma_khach_hang}">
    <div class="col name"><strong>${k.ten}</strong></div>
    <div class="col phone">${k.sdt}</div>
    <div class="col email">${k.email || ''}</div>
    <div class="col type">${k.loai_khach || '—'}</div>
    <div class="col actions">
      <button class="btn-edit" data-id="${k.ma_khach_hang}">Sửa</button>
      <button class="btn-delete" data-id="${k.ma_khach_hang}">Xóa</button>
    </div>
  </div>
`).join('\n');

  }

  async function loadCustomers() {
    listEl.innerHTML = 'Loading...';
    try {
      const res = await fetch('/api/khach-hang');
      if (!res.ok) throw new Error('Bad response');
      customers = await res.json();
      renderList();
    } catch (err) {
      console.error(err);
      listEl.innerHTML = 'Error loading customers';
    }
  }

  // open modal for add
  addBtn.addEventListener('click', () => {
    inputId.value = '';
    inputName.value = '';
    inputPhone.value = '';
    inputEmail.value = '';
    modal.style.display = 'flex';
    document.getElementById('customer-modal-title').textContent = 'Thêm khách hàng';
  });

  // delegate edit/delete
  listEl.addEventListener('click', async (e) => {
    const edit = e.target.closest('.btn-edit');
    const del = e.target.closest('.btn-delete');
    if (edit) {
      const id = edit.dataset.id;
      const c = customers.find(x => String(x.ma_khach_hang) === String(id));
      if (!c) return;
      inputId.value = c.ma_khach_hang;
      inputName.value = c.ten;
      inputPhone.value = c.sdt;
      inputEmail.value = c.email || '';
      inputType.value = c.loai_khach || '';
      modal.style.display = 'flex';
      document.getElementById('customer-modal-title').textContent = 'Sửa khách hàng';
      return;
    }
    if (del) {
      const id = del.dataset.id;
      if (!confirm('Xóa khách hàng này?')) return;
      try {
        const res = await fetch(`/api/khach-hang/${id}`, { method: 'DELETE' });
        if (!res.ok) throw new Error('Delete failed');
        await loadCustomers();
      } catch (err) {
        console.error(err);
        alert('Xóa thất bại');
      }
    }
  });

  document.getElementById('customer-cancel').addEventListener('click', () => { modal.style.display = 'none'; });

  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const id = inputId.value;
    const payload = { ten: inputName.value.trim(), sdt: inputPhone.value.trim(), email: inputEmail.value.trim(), loai_khach: inputType.value || null };
    try {
      let res;
      if (id) {
        res = await fetch(`/api/khach-hang/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      } else {
        res = await fetch('/api/khach-hang', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      }
      if (!res.ok) throw new Error('Save failed');
      modal.style.display = 'none';
      await loadCustomers();
    } catch (err) {
      console.error(err);
      alert('Lưu thất bại');
    }
  });

  // initial load
  loadCustomers();
});
