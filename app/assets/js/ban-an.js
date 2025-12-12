let currentBan = null;

// Gọi API danh sách bàn
async function fetchBanAn() {
  const response = await fetch('/api/BanAn');
  const data = await response.json();

  const container = document.getElementById('ban-an-container');
  container.innerHTML = '';

  data.forEach(ban => {
    const banEl = document.createElement('div');
    banEl.className = 'ban-an-item';
    banEl.setAttribute('data-status', ban.tinh_trang.toLowerCase());
    banEl.innerHTML = `<h3>${ban.ten_ban}</h3>`;
    banEl.onclick = () => selectBan(ban);
    container.appendChild(banEl);
  });
}

// Khi chọn bàn
function selectBan(ban) {
  currentBan = ban;
  document.getElementById('ban-title').innerText = `${ban.ten_ban} - ${ban.tinh_trang}`;
  renderBanInfo(ban);
}

// Hiển thị thông tin bàn bên phải
function renderBanInfo(ban) {
  const infoDiv = document.getElementById('ban-info');
  infoDiv.innerHTML = `
    <p><b>Mã bàn:</b> ${ban.ma_ban}</p>
    <p><b>Tên bàn:</b> ${ban.ten_ban}</p>
    <p><b>Số người:</b> ${ban.so_nguoi}</p>
    <p><b>Tình trạng:</b> ${ban.tinh_trang}</p>
    <p><b>Mã khách hàng:</b> ${ban.ma_kh || '—'}</p>
    <p><b>Ghi chú:</b> ${ban.notes || 'Không có'}</p>
  `;
}

// 👉 Nút “Xem thông tin bàn ăn” — hiển thị form đổi trạng thái
document.getElementById('btn-info').onclick = () => {
  if (!currentBan) {
    alert('Vui lòng chọn một bàn ăn trước.');
    return;
  }

  // Hiển thị thông tin + dropdown đổi trạng thái
  const ban = currentBan;
  const infoDiv = document.getElementById('ban-info');
  infoDiv.innerHTML = `
    <p><b>Tên bàn:</b> ${ban.ten_ban}</p>
    <p><b>Số người:</b> ${ban.so_nguoi}</p>
    <p><b>Trạng thái hiện tại:</b></p>
    <select id="tinh-trang-select">
      <option value="Trống" ${ban.tinh_trang === "Trống" ? "selected" : ""}>Trống</option>
      <option value="Đang dùng" ${ban.tinh_trang === "Đang dùng" ? "selected" : ""}>Đang dùng</option>
      <option value="Đã đặt trước" ${ban.tinh_trang === "Đã đặt trước" ? "selected" : ""}>Đã đặt trước</option>
    </select>
    <p><b>Ghi chú:</b> ${ban.notes || "(Không có)"}</p>
    <button id="btn-save-status" class="btn-action">💾 Lưu trạng thái</button>
  `;

  // Khi bấm Lưu
  document.getElementById('btn-save-status').onclick = async () => {
    const newStatus = document.getElementById('tinh-trang-select').value;
    const res = await fetch(`/api/BanAn/${ban.ma_ban}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tinh_trang: newStatus })
    });

    if (res.ok) {
      alert('✅ Cập nhật trạng thái thành công!');
      fetchBanAn(); // Cập nhật lại danh sách
      currentBan.tinh_trang = newStatus;
      document.getElementById('ban-title').innerText = `${ban.ten_ban} - ${newStatus}`;
    } else {
      alert('❌ Cập nhật thất bại!');
    }
  };
};

// Nút “Đặt món” (placeholder)
document.getElementById('btn-order').onclick = () => {
  if (!currentBan) return alert('Chọn bàn trước khi đặt món!');
  console.log(`👉 Đặt món cho bàn ${currentBan.ten_ban}`);
};

// Khởi động
document.addEventListener('DOMContentLoaded', fetchBanAn);

// ======== ĐẶT MÓN ======== //
const orderModal = document.getElementById("order-modal");
const orderTableName = document.getElementById("order-table-name");
const menuContainer = document.getElementById("menu-items-container");
const closeOrderModal = document.getElementById("close-order-modal");
const submitOrderBtn = document.getElementById("submit-order");

// Mở modal khi bấm “Đặt món”
document.getElementById("btn-order").onclick = async () => {
  if (!currentBan) return alert("Chọn bàn trước khi đặt món!");

  orderTableName.innerText = currentBan.ten_ban;
  orderModal.classList.remove("hidden");

  // Gọi API lấy danh sách món ăn
  const res = await fetch("/api/menu");
  const menu = await res.json();

  // Hiển thị món ăn trong modal
  menuContainer.innerHTML = "";
  menu.forEach(mon => {
    const item = document.createElement("div");
    item.className = "menu-item";
    item.innerHTML = `
      <span>${mon.ten_mon} - ${mon.gia.toLocaleString()}₫</span>
      <input type="number" min="0" value="0" data-id="${mon.ma_mon}">
    `;
    menuContainer.appendChild(item);
  });
};

// Đóng modal
closeOrderModal.onclick = () => {
  orderModal.classList.add("hidden");
};

// Gửi order
submitOrderBtn.onclick = async () => {
  const inputs = document.querySelectorAll("#menu-items-container input");
  const mon_an = [];

  inputs.forEach(i => {
    const sl = parseInt(i.value);
    if (sl > 0) {
      mon_an.push({ ma_mon: parseInt(i.dataset.id), soluong: sl });
    }
  });

  if (mon_an.length === 0) return alert("Chưa chọn món nào!");

  const res = await fetch("/api/order", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ma_ban: currentBan.ma_ban,
      mon_an
    })
  });

  const data = await res.json();
  // Nếu server trả về hóa đơn, hiển thị modal hóa đơn
  if (res.ok && data.invoice) {
    showInvoiceModal(data.invoice);
    // hiển thị toast với hành động xem hóa đơn trên trang hóa đơn
    showToast(data.message || 'Đặt món thành công', 'Xem hóa đơn', () => {
      const id = (data.invoice && data.invoice.invoice && data.invoice.invoice.ma_hoa_don) || '';
      if (id) window.location.href = `/hoa-don.html?invoice=${id}`;
    });
  } else {
    showToast(data.message || 'Đã xảy ra lỗi');
  }

  orderModal.classList.add("hidden");
  fetchBanAn(); // reload lại bàn ăn
};

// ===== Invoice modal logic =====
const invoiceModal = document.getElementById('invoice-modal');
const closeInvoiceModal = document.getElementById('close-invoice-modal');
const invoiceNumber = document.getElementById('invoice-number');
const invoiceTable = document.getElementById('invoice-table');
const invoiceDate = document.getElementById('invoice-date');
const invoiceItemsContainer = document.getElementById('invoice-items-container');
const invoiceTotalValue = document.getElementById('invoice-total-value');

function showInvoiceModal(full) {
  // 'full' expected: { invoice: {...}, items: [...], total }
  const inv = full.invoice || {};
  invoiceNumber.innerText = inv.ma_hoa_don || '';
  invoiceTable.innerText = inv.ma_ban || '';
  invoiceDate.innerText = inv.ngay_lap || '';

  invoiceItemsContainer.innerHTML = '';
  if (full.items && full.items.length) {
    const table = document.createElement('table');
    table.className = 'invoice-table';
    table.innerHTML = `<thead><tr><th>Món</th><th>Số lượng</th><th>Đơn giá</th><th>Thành tiền</th></tr></thead>`;
    const tbody = document.createElement('tbody');
    full.items.forEach(item => {
      const tr = document.createElement('tr');
      tr.innerHTML = `<td>${item.ten_mon || item.ma_mon}</td><td>${item.soluong}</td><td>${(item.gia||0).toLocaleString()}₫</td><td>${(item.thanh_tien||0).toLocaleString()}₫</td>`;
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    invoiceItemsContainer.appendChild(table);
  } else {
    invoiceItemsContainer.innerHTML = '<p>Không có món trong hóa đơn.</p>';
  }

  invoiceTotalValue.innerText = (full.total || 0).toLocaleString() + '₫';
  invoiceModal.classList.remove('hidden');
}

closeInvoiceModal.onclick = () => {
  invoiceModal.classList.add('hidden');
};

// ===== Toast utility =====
function showToast(message, actionLabel, actionFn, timeout = 5000) {
  const container = document.getElementById('toast-container');
  if (!container) return alert(message);

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.style = 'background: rgba(0,0,0,0.85); color: #fff; padding: 12px 16px; border-radius: 6px; margin-bottom: 8px; display:flex; align-items:center; justify-content:space-between; gap:8px; min-width:200px;';

  const txt = document.createElement('div');
  txt.innerText = message;
  toast.appendChild(txt);

  if (actionLabel && actionFn) {
    const btn = document.createElement('button');
    btn.innerText = actionLabel;
    btn.style = 'background:#fff;color:#000;padding:6px 8px;border-radius:4px;border:none;cursor:pointer;';
    btn.onclick = () => { actionFn(); container.removeChild(toast); };
    toast.appendChild(btn);
  }

  container.appendChild(toast);
  setTimeout(() => {
    if (container.contains(toast)) container.removeChild(toast);
  }, timeout);
}
