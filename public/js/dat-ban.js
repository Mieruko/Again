document.addEventListener('DOMContentLoaded', () => {
    (async function prefillCustomer() {
    const ma_kh = localStorage.getItem('khach_ma_kh');
    if (!ma_kh) return;
    try {
      const res = await fetch(`/api/khach-hang/${encodeURIComponent(ma_kh)}`);
      if (!res.ok) return;
      const kh = await res.json();
      if (!kh) return;
  // điền các trường nếu có
      const nameEl = document.getElementById('name');
      const phoneEl = document.getElementById('phone');
      const emailEl = document.getElementById('email');
      if (nameEl && kh.ten) nameEl.value = kh.ten;
      if (phoneEl && kh.sdt) phoneEl.value = kh.sdt;
      if (emailEl && kh.email) emailEl.value = kh.email;
    } catch (err) {
      console.warn('Không thể lấy thông tin khách hàng để điền form:', err);
    }
  })();
  
  const form = document.querySelector('.booking-form');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const time = document.getElementById('time').value;
    const address = document.getElementById('address').value.trim();
    const guests = document.getElementById('guests').value;
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const note = document.getElementById('note').value.trim();

  // Nếu người dùng đã đăng nhập dưới dạng khách hàng, gắn ma_kh
    const ma_kh = localStorage.getItem('khach_ma_kh');

    const payload = { ten: name, sdt: phone, email, time, guests, note };
    if (ma_kh) payload.ma_kh = ma_kh;

    try {
      const res = await fetch('/api/book', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      if (!res.ok) {
  // thử parse lỗi JSON, nếu không được thì dùng text
        let errText = await (async () => {
          try { return JSON.stringify(await res.json()); } catch { return await res.text(); }
        })();
        alert('Đặt bàn lỗi: ' + errText);
        return;
      }
      const data = await res.json();
      alert('Đặt bàn thành công! Bàn số: ' + data.ma_ban + ' (' + (data.ten_ban || '') + ')');
  // tùy chọn: chuyển hướng hoặc xóa form
      form.reset();
    } catch (err) {
      console.error(err);
      alert('Lỗi đặt bàn');
    }
  });
});
