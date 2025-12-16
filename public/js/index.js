let currentIndex = 0;
const slides = document.querySelectorAll(".image-grid img");
const dots = document.querySelectorAll(".dot");

function showSlide(index) {
    slides.forEach((img, i) => {
        img.classList.toggle("active", i === index);
    });
    dots.forEach((dot, i) => {
        dot.classList.toggle("active", i === index);
    });
    currentIndex = index;
}

function nextSlide() {
    let nextIndex = (currentIndex + 1) % slides.length;
    showSlide(nextIndex);
}

// Khi bấm vào dot
function currentSlide(index) {
    showSlide(index);
}

// Chuyển ảnh sau 9 giây
setInterval(nextSlide, 5000);