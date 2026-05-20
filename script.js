(() => {
  "use strict";

  const TOTAL = 5;
  let current = 1;
  let transitioning = false;

  /* --- Preloader --- */
  window.addEventListener("load", () => {
    setTimeout(() => {
      document.getElementById("preloader").classList.add("hidden");
    }, 2200);
    setTimeout(() => { document.getElementById("kb-hint").classList.add("hidden"); }, 8000);
  });

  /* --- Nav dots --- */
  const dotsContainer = document.getElementById("navDots");
  for (let i = 1; i <= TOTAL; i++) {
    const dot = document.createElement("div");
    dot.className = "nav-dot" + (i === 1 ? " active" : "");
    dot.dataset.slide = i;
    dot.addEventListener("click", () => goToSlide(i));
    dotsContainer.appendChild(dot);
  }

  /* --- Slide navigation --- */
  window.goToSlide = function (n) {
    if (transitioning || n === current || n < 1 || n > TOTAL) return;
    transitioning = true;

    const prev = document.querySelector(".slide.active");
    const next = document.getElementById("slide-" + n);
    const direction = n > current ? "exit-up" : "exit-down";

    prev.classList.add(direction);
    prev.classList.remove("active");
    setTimeout(() => { prev.classList.remove(direction); }, 600);

    next.classList.add("active");

    current = n;
    updateUI();
    setTimeout(() => { transitioning = false; }, 650);
  };

  function updateUI() {
    document.getElementById("currentSlide").textContent = String(current).padStart(2, "0");
    document.getElementById("progress-fill").style.width = (current / TOTAL * 100) + "%";
    document.querySelectorAll(".nav-dot").forEach((d, i) => {
      d.classList.toggle("active", i + 1 === current);
    });
  }

  /* --- Keyboard --- */
  document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); goToSlide(current + 1); }
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); goToSlide(current - 1); }
  });

  /* --- Scroll / wheel --- */
  let lastWheel = 0;
  document.addEventListener("wheel", (e) => {
    e.preventDefault();
    const now = Date.now();
    if (now - lastWheel < 800) return;
    lastWheel = now;
    if (e.deltaY > 0) goToSlide(current + 1);
    else goToSlide(current - 1);
  }, { passive: false });

  /* --- Touch --- */
  let touchY = 0;
  document.addEventListener("touchstart", (e) => { touchY = e.touches[0].clientY; }, { passive: true });
  document.addEventListener("touchend", (e) => {
    const delta = touchY - e.changedTouches[0].clientY;
    if (Math.abs(delta) > 50) {
      if (delta > 0) goToSlide(current + 1);
      else goToSlide(current - 1);
    }
  }, { passive: true });

  /* --- Particle canvas --- */
  const canvas = document.getElementById("particle-canvas");
  const ctx = canvas.getContext("2d");
  let particles = [];
  const PARTICLE_COUNT = 60;

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener("resize", resize);

  class Particle {
    constructor() { this.reset(); }
    reset() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.vx = (Math.random() - 0.5) * 0.3;
      this.vy = (Math.random() - 0.5) * 0.3;
      this.r = Math.random() * 1.5 + 0.5;
      this.alpha = Math.random() * 0.3 + 0.1;
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
      if (this.y < 0 || this.y > canvas.height) this.vy *= -1;
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0, 240, 255, ${this.alpha})`;
      ctx.fill();
    }
  }

  for (let i = 0; i < PARTICLE_COUNT; i++) particles.push(new Particle());

  function drawLines() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 150) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(0, 240, 255, ${0.04 * (1 - dist / 150)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach((p) => { p.update(); p.draw(); });
    drawLines();
    requestAnimationFrame(animate);
  }
  animate();
})();
