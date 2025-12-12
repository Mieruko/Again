document.addEventListener('DOMContentLoaded', () => {
  const revenuePeriod = document.getElementById('revenue-period');
  const refreshRevenue = document.getElementById('refresh-revenue');
  const revenueTable = document.getElementById('revenue-table');

  let revenueChart, topDishChart;

  // === DOANH THU THEO NGÀY/THÁNG ===
  async function loadRevenue() {
    revenueTable.innerHTML = 'Đang tải doanh thu...';
    try {
      const period = revenuePeriod.value || 'day';
      const res = await fetch(`/api/report/revenue?period=${period}`);
      if (!res.ok) throw new Error('Không thể tải dữ liệu');
      const rows = await res.json();
      if (!rows || !rows.length) {
        revenueTable.innerHTML = '<em>Không có dữ liệu</em>';
        if (revenueChart) revenueChart.destroy();
        return;
      }

      // Hiển thị bảng
      const html = [`<table class="table"><thead><tr><th>${period === 'month' ? 'Tháng' : 'Ngày'}</th><th>Doanh thu (VNĐ)</th></tr></thead><tbody>`];
      for (const r of rows) {
        const label = r.period || r.label || r.ngay || r.thang;
        const amount = Number(r.doanh_thu ?? r.total ?? r.total_sold ?? r.soluong ?? 0);
        html.push(`<tr><td>${label}</td><td>${amount.toLocaleString()}đ</td></tr>`);
      }
      html.push('</tbody></table>');
      revenueTable.innerHTML = html.join('');

      // Dữ liệu cho biểu đồ
      const labels = rows.map(r => r.period);
      const data = rows.map(r => r.doanh_thu);

      // Vẽ biểu đồ đường
      const ctx = document.getElementById('revenueChart').getContext('2d');
      if (revenueChart) revenueChart.destroy();
      revenueChart = new Chart(ctx, {
        type: 'line',
        data: {
          labels,
          datasets: [{
            label: 'Doanh thu',
            data,
            borderColor: '#007bff',
            fill: false,
            tension: 0.2,
            pointRadius: 4,
          }]
        },
        options: {
          responsive: true,
          plugins: {
            title: { display: true, text: '📈 Doanh thu theo ' + (period === 'month' ? 'tháng' : 'ngày') },
            legend: { display: false }
          },
          scales: {
            x: { title: { display: true, text: period === 'month' ? 'Tháng' : 'Ngày' } },
            y: { title: { display: true, text: 'VNĐ' }, beginAtZero: true }
          }
        }
      });

    } catch (err) {
      console.error(err);
      revenueTable.innerHTML = 'Lỗi khi tải doanh thu';
    }
  }

  // === MÓN BÁN CHẠY ===
  async function loadTop() {
    const topLimit = document.getElementById('top-limit');
    const topTable = document.getElementById('top-table');
    topTable.innerHTML = 'Đang tải danh sách...';
    try {
      const limit = Number(topLimit.value) || 10;
      const res = await fetch(`/api/report/top-dishes?limit=${limit}`);
      if (!res.ok) throw new Error('Không thể tải dữ liệu');
      const rows = await res.json();
      if (!rows || !rows.length) {
        topTable.innerHTML = '<em>Không có dữ liệu</em>';
        if (topDishChart) topDishChart.destroy();
        return;
      }

      // Hiển thị bảng
      const html = [`<table class="table"><thead><tr><th>Món ăn</th><th>Số lượng bán</th></tr></thead><tbody>`];
      for (const r of rows) {
        const sold = r.total_sold ?? r.so_luong_ban ?? r.soluong ?? r.total ?? 0;
        html.push(`<tr><td>${r.ten_mon}</td><td>${sold}</td></tr>`);
      }
      html.push('</tbody></table>');
      topTable.innerHTML = html.join('');

      // Dữ liệu cho biểu đồ cột ngang
  const labels = rows.map(r => r.ten_mon);
  const data = rows.map(r => r.total_sold ?? r.so_luong_ban ?? r.soluong ?? r.total ?? 0);

      const ctx = document.getElementById('topDishChart').getContext('2d');
      if (topDishChart) topDishChart.destroy();
      topDishChart = new Chart(ctx, {
        type: 'bar',
        data: {
          labels,
          datasets: [{
            label: 'Số lượng bán',
            data,
            backgroundColor: '#ff9800'
          }]
        },
        options: {
          indexAxis: 'y',
          responsive: true,
          plugins: {
            title: { display: true, text: '📊 Top món bán chạy' },
            legend: { display: false }
          },
          scales: {
            x: { title: { display: true, text: 'Số lượng' }, beginAtZero: true },
            y: { title: { display: true, text: 'Tên món' } }
          }
        }
      });

    } catch (err) {
      console.error(err);
      topTable.innerHTML = 'Lỗi khi tải món bán chạy';
    }
  }

  // Nút tải lại
  refreshRevenue.addEventListener('click', loadRevenue);
  const refreshTop = document.getElementById('refresh-top');
  if (refreshTop) refreshTop.addEventListener('click', loadTop);

  // Ensure Chart.js is loaded (try global, else inject CDN script)
  function ensureChart() {
    return new Promise((resolve, reject) => {
      if (typeof window.Chart !== 'undefined') return resolve();
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/chart.js';
      s.onload = () => resolve();
      s.onerror = (e) => reject(new Error('Failed to load Chart.js'));
      document.head.appendChild(s);
    });
  }

  // Tải lần đầu — chờ Chart.js trước khi vẽ biểu đồ
  (async () => {
    try {
      await ensureChart();
    } catch (err) {
      console.error('Chart.js not available:', err);
    }
    loadRevenue();
    loadTop();
  })();
});
