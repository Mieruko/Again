document.addEventListener("DOMContentLoaded", function () {
  const loginForm = document.getElementById("login-form");
  const registerForm = document.getElementById("register-form");
  const showRegister = document.getElementById("show-register");
  const showLogin = document.getElementById("show-login");

  // Chuyển qua lại form
  showRegister.addEventListener("click", (e) => {
    e.preventDefault();
    loginForm.style.display = "none";
    registerForm.style.display = "block";
  });

  showLogin.addEventListener("click", (e) => {
    e.preventDefault();
    registerForm.style.display = "none";
    loginForm.style.display = "block";
  });

  // Xử lý đăng ký
  registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fullname = document.getElementById("fullname").value.trim();
    const phone = document.getElementById("reg-phone").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("reg-password").value;
    const confirm = document.getElementById("confirm-password").value;

    if (password !== confirm) {
      alert("Mật khẩu không khớp!");
      return;
    }

    try {
      const res = await fetch("/api/khach-hang", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ten: fullname,
          sdt: phone,
          email,
          loai_khach: "Thành viên",
          password: password // gửi mật khẩu thô; server sẽ băm (hash) nó
        }),
      });

      if (!res.ok) throw new Error("Đăng ký thất bại!");
      const data = await res.json();

      // Lưu thông tin đăng nhập
      localStorage.setItem("khach_ma_kh", data.ma_khach_hang || data.ma_kh || "");
  alert("🎉 Đăng ký thành công!");
  // chuyển tới trang đặt bàn công khai
  window.location.href = "/dashboard/dat-ban.html";
    } catch (err) {
      console.error(err);
      alert("Lỗi khi đăng ký!");
    }
  });

  // Xử lý đăng nhập
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const phone = document.getElementById("phone").value.trim();

    try {
      const res = await fetch(`/api/khach-hang/search?q=${encodeURIComponent(phone)}`);
      if (!res.ok) throw new Error("Lỗi kết nối máy chủ!");
      const list = await res.json();
      const exact = list.find((x) => String(x.sdt) === String(phone));

      if (!exact) {
        alert("Không tìm thấy khách hàng với số này. Hãy đăng ký.");
        return;
      }

      localStorage.setItem("khach_ma_kh", exact.ma_khach_hang);
  alert("✅ Đăng nhập thành công!");
    // chuyển tới trang đặt bàn công khai
  window.location.href = "/dashboard/dat-ban.html";
    } catch (err) {
      console.error(err);
      alert("Lỗi đăng nhập!");
    }
  });

  // Nếu đã đăng nhập, hiển thị trạng thái & nút đăng xuất
  const existing = localStorage.getItem("khach_ma_kh");
  if (existing) {
    const wrapper = document.querySelector(".login-container");
    wrapper.innerHTML = `
      <div class="logged-in-box">
        <p>👋 Xin chào, khách hàng #${existing}</p>
        <button id="btn-logout" class="logout-btn">Đăng xuất</button>
      </div>
    `;

    // Nút đăng xuất
    const logoutBtn = document.getElementById("btn-logout");
    logoutBtn.addEventListener("click", () => {
      localStorage.removeItem("khach_ma_kh");
      alert("Đã đăng xuất!");
      window.location.href = "/dashboard/dang-nhap.html"; // 👉 quay lại trang đăng nhập
    });
  }
});
