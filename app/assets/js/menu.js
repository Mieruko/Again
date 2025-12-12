async function loadMenu() {
  try {
    const res = await fetch('/api/menu');
    if (!res.ok) throw new Error('Không thể lấy dữ liệu menu');
    const data = await res.json();

    const list = document.querySelector('.menu-list');
    list.innerHTML = '';

    data.forEach(mon => {
      const div = document.createElement('div');
      div.className = 'menu-item';
      div.innerHTML = `
        <div class="menu-info">
          <h3>${mon.ten_mon}</h3>
          <p>Loại: ${mon.loai_mon}</p>
          <p>Giá: ${mon.gia.toLocaleString()}đ</p>
        </div>
        <div class="menu-footer">
          <button class="btn-action">Sửa</button>
          <button class="btn-ghost">Xóa</button>
        </div>
      `;
      list.appendChild(div);
    });
  } catch (err) {
    console.error(err);
    document.querySelector('.menu-list').innerHTML = `<p>Lỗi tải thực đơn.</p>`;
  }
}

document.addEventListener('DOMContentLoaded', loadMenu);
