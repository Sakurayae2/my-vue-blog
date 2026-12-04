<template>
  <div class="home-page">
    <!-- canvas粒子背景 -->
    <canvas ref="canvasRef" class="bg-canvas"></canvas>

    <div class="container">
      <div style="height: 1200px"></div>
      <div ref="scrollBoxRef" class="scroll-box">滚动到这里我才会动</div>
      <div style="height: 1200px"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from "vue";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);
const scrollBoxRef = ref<HTMLDivElement | null>(null);
let st: ScrollTrigger | null = null;

const canvasRef = ref<HTMLCanvasElement | null>(null);
let animationId: number = 0;
let canvasInstance: HTMLCanvasElement | null = null;

interface Particle {
  x: number;
  y: number;
  radius: number;
  vx: number;
  vy: number;
}
let particles: Particle[] = [];

// 初始化粒子
function initParticle(width: number, height: number): Particle {
  return {
    x: Math.random() * width,
    y: Math.random() * height,
    radius: Math.random() * 1.2 + 0.3,
    vx: (Math.random() - 0.5) * 0.4,
    vy: (Math.random() - 0.5) * 0.4,
  };
}

function draw(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement) {
  const w = canvas.width;
  const h = canvas.height;

  ctx.fillStyle = "rgba(15, 23, 42, 0.15)";
  ctx.fillRect(0, 0, w, h);

  particles.forEach((p) => {
    p.x += p.vx;
    p.y += p.vy;
    if (p.x < 0) p.x = w;
    if (p.x > w) p.x = 0;
    if (p.y < 0) p.y = h;
    if (p.y > h) p.y = 0;

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,0.6)";
    ctx.fill();
  });

  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const dx = particles[i].x - particles[j].x;
      const dy = particles[i].y - particles[j].y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 100) {
        ctx.beginPath();
        ctx.moveTo(particles[i].x, particles[i].y);
        ctx.lineTo(particles[j].x, particles[j].y);
        ctx.strokeStyle = `rgba(255,255,255,${0.25 - dist / 400})`;
        ctx.lineWidth = 0.4;
        ctx.stroke();
      }
    }
  }

  animationId = requestAnimationFrame(() => draw(ctx, canvas));
}

// 无参数，符合 resize 事件回调签名
function resizeCanvas() {
  if (!canvasInstance) return;
  canvasInstance.width = window.innerWidth;
  canvasInstance.height = window.innerHeight;
}

onMounted(() => {
  const canvas = canvasRef.value;
  if (!canvas) return;
  canvasInstance = canvas;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  resizeCanvas();
  const count = Math.floor((window.innerWidth * window.innerHeight) / 12000);
  particles = Array.from({ length: count }, () =>
    initParticle(canvas.width, canvas.height),
  );
  draw(ctx, canvas);

  window.addEventListener("resize", resizeCanvas);

  if (!scrollBoxRef.value) return;

  st = ScrollTrigger.create({
    trigger: scrollBoxRef.value, // 触发元素
    start: "top 75%", // 元素顶部到达视口75%位置，开始触发
    end: "bottom 25%",
    animation: gsap.to(scrollBoxRef.value, {
      x: 150,
      opacity: 1,
      scale: 1.1,
      duration: 0.8,
    }),
    toggleActions: "play none none reverse",
    // play 进入播放；reverse 滚回去动画复原
  });
});

onUnmounted(() => {
  cancelAnimationFrame(animationId);
  window.removeEventListener("resize", resizeCanvas);

  if (st) st.kill();
  ScrollTrigger.killAll();
});
</script>

<style scoped>
.home-page {
  position: relative;
  min-height: 100vh;
  background-color: #0f172a;
  color: #fff;
  overflow-x: hidden;
}

.bg-canvas {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  z-index: 0;
}

.container {
  position: relative;
  z-index: 1;
  max-width: 1100px;
  margin: 0 auto;
  padding: 60px 20px;
}

.hero {
  text-align: center;
}

.hero-title {
  font-size: 2.6rem;
  margin-bottom: 12px;
  /* 入场动画 */
  animation: titleFadeUp 1s ease-out forwards;
  opacity: 0;
  transform: translateY(24px);
}

.hero-desc {
  font-size: 1.15rem;
  color: #94a3b8;
  margin-bottom: 48px;
  animation: descFadeUp 1s ease-out 0.3s forwards;
  opacity: 0;
  transform: translateY(20px);
}

.card-wrap {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 24px;
  animation: cardFadeUp 1s ease-out 0.6s forwards;
  opacity: 0;
  transform: translateY(20px);
}

:deep(.home-card) {
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(8px);
  transition: all 0.3s ease;
}

:deep(.home-card:hover) {
  transform: translateY(-6px);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.35);
  border-color: rgba(255, 255, 255, 0.2);
}

@keyframes titleFadeUp {
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
@keyframes descFadeUp {
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
@keyframes cardFadeUp {
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
