function loadPage(url) {
  fetch(url)
    .then(res => res.text())
    .then(html => {
      const content = document.getElementById("page-content");
      const hero = document.querySelector(".hero");

      // Ẩn hero nếu không phải trang chủ
      hero.style.display = url.includes("index.html") ? "block" : "none";

      // Xóa nội dung cũ
      content.innerHTML = "";

      // Tạo container tạm để parse HTML
      const temp = document.createElement("div");
      temp.innerHTML = html;

      // ✅ Xử lý CSS (link)
      temp.querySelectorAll('link[rel="stylesheet"]').forEach(link => {
        const href = link.getAttribute("href");
        if (!document.querySelector(`link[href="${href}"]`)) {
          document.head.appendChild(link.cloneNode());
        }
      });

      // ✅ Collect scripts first, then remove them so we can re-insert in order
      const scripts = Array.from(temp.querySelectorAll('script'));
      scripts.forEach(s => s.remove());
      // Add main content (without scripts)
      content.append(...temp.childNodes);

      // Re-insert external scripts first and wait for them to load, then run inline scripts
      const external = scripts.filter(s => s.src);
      const inline = scripts.filter(s => !s.src);

      const loadExternal = async () => {
        for (const s of external) {
          // avoid re-adding the same src twice
          if (document.querySelector(`script[src="${s.src}"]`)) continue;
          await new Promise((resolve) => {
            const newScript = document.createElement('script');
            newScript.src = s.src;
            newScript.async = false; // preserve order
            newScript.onload = () => resolve();
            newScript.onerror = () => {
              console.warn('Failed to load script', s.src);
              resolve();
            };
            document.body.appendChild(newScript);
          });
        }
      };

      loadExternal().then(() => {
        // run inline scripts after externals are ready
        for (const s of inline) {
          const newScript = document.createElement('script');
          newScript.textContent = s.textContent;
          document.body.appendChild(newScript);
        }
      }).catch(err => console.error('Error loading scripts:', err));
    })
    .catch(err => console.error("Lỗi load trang:", err));
}
