async function fetchInvoices() {
  try {
    const res = await fetch('/api/invoices');
    if (!res.ok) throw new Error('Không thể lấy danh sách hóa đơn');
    const list = await res.json();
    renderInvoiceList(list);
  } catch (err) {
    console.error(err);
    document.querySelector('.invoice-list').innerHTML = '<p>Không thể tải hóa đơn.</p>';
  }
}

function renderInvoiceList(list) {
  const container = document.querySelector('.invoice-list');
  container.innerHTML = '';

  if (!list || list.length === 0) {
    container.innerHTML = '<p>Chưa có hóa đơn nào.</p>';
    return;
  }

  const table = document.createElement('table');
  table.className = 'invoices-table';
  table.innerHTML = `<thead><tr><th>#</th><th>Ngày</th><th>Tổng</th><th>Trạng thái</th><th>Hành động</th></tr></thead>`;
  const tbody = document.createElement('tbody');

  list.forEach(inv => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${inv.ma_hoa_don}</td>
      <td>${inv.ngay_lap}</td>
      <td>${(inv.tong_tien||0).toLocaleString()}₫</td>
      <td>${inv.tinh_trang_thanh_toan || ''}</td>
      <td><button class="btn-view" data-id="${inv.ma_hoa_don}">Xem</button></td>
    `;
    tbody.appendChild(tr);
  });

  table.appendChild(tbody);
  container.appendChild(table);

  // Attach view handlers
  document.querySelectorAll('.btn-view').forEach(b => {
    b.onclick = () => {
      const id = b.dataset.id;
      openInvoice(id);
    };
  });
}

async function openInvoice(id) {
  try {
    const res = await fetch(`/api/invoices/${id}`);
    if (!res.ok) throw new Error('Không lấy được hóa đơn');
    const full = await res.json();

  // full mong đợi: { invoice, items, total } hoặc bản ghi hóa đơn (lưu cũ)
    const inv = full.invoice || full;
    const items = full.items || [];
    const total = full.total || inv.tong_tien || 0;

    document.getElementById('modal-invoice-id').innerText = inv.ma_hoa_don || '';
    document.getElementById('modal-invoice-info').innerHTML = `
      <p><b>Bàn:</b> ${inv.ma_ban || ''}</p>
      <p><b>Ngày:</b> ${inv.ngay_lap || ''}</p>
      <p><b>Phương thức:</b> ${inv.phuong_thuc || 'Chưa có'}</p>
    `;

    const itemsDiv = document.getElementById('modal-invoice-items');
    itemsDiv.innerHTML = '';
    if (items.length) {
      const t = document.createElement('table');
      t.className = 'invoice-items';
      t.innerHTML = `<thead><tr><th>Món</th><th>SL</th><th>Đơn giá</th><th>Thành tiền</th></tr></thead>`;
      const tb = document.createElement('tbody');
      items.forEach(it => {
        const tr = document.createElement('tr');
        tr.innerHTML = `<td>${it.ten_mon || it.ma_mon}</td><td>${it.soluong}</td><td>${(it.gia||0).toLocaleString()}₫</td><td>${(it.thanh_tien||0).toLocaleString()}₫</td>`;
        tb.appendChild(tr);
      });
      t.appendChild(tb);
      itemsDiv.appendChild(t);
    } else {
      itemsDiv.innerHTML = '<p>Không có món.</p>';
    }

    document.getElementById('modal-invoice-total').innerHTML = `<b>Tổng:</b> ${(total||0).toLocaleString()}₫`;

  // gắn handler thanh toán
    document.getElementById('modal-pay').onclick = async () => {
      const method = prompt('Nhập phương thức thanh toán (Tiền mặt / Thẻ):', 'Tiền mặt');
      if (!method) return;
      const payRes = await fetch(`/api/invoices/${inv.ma_hoa_don}/pay`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phuong_thuc: method })
      });
      const payData = await payRes.json();
      if (payRes.ok) {
        alert(payData.message || 'Thanh toán thành công');
        closeInvoiceModal();
        fetchInvoices();
      } else {
        alert(payData.message || 'Thanh toán thất bại');
      }
    };

  // hiển thị modal
    document.getElementById('invoice-modal').classList.remove('hidden');
  } catch (err) {
    console.error(err);
    alert('Không thể mở hóa đơn');
  }
}

function closeInvoiceModal() {
  document.getElementById('invoice-modal').classList.add('hidden');
}

document.getElementById('close-invoice-modal').onclick = closeInvoiceModal;

  // Khởi tạo
document.addEventListener('DOMContentLoaded', () => {
  fetchInvoices();
  // If URL has ?invoice=ID, open that invoice automatically
  try {
    const params = new URLSearchParams(window.location.search);
    const invId = params.get('invoice');
    if (invId) {
      openInvoice(invId);
    }
    } catch (e) {
    // bỏ qua
  }
});
