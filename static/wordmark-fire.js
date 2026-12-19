export function setupWordmarkFire(canvas, reducedMotion) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const tongues = Array.from({length:17}, (_, index) => ({
    position:(index + .5 + .18 * Math.sin(index * 2.7)) / 17,
    phase:index * 2.37,
    speed:3 + (index % 5) * .65,
    height:.43 + (index % 5) * .108,
  }));
  let frame = 0;
  let previous = 0;
  let width = 0;
  let height = 0;
  let visible = false;

  function resize() {
    const box = canvas.getBoundingClientRect();
    const scale = Math.min(devicePixelRatio || 1, 2);
    width = box.width;
    height = box.height;
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
  }

  function paint(time) {
    if (!width || !height) return;
    const base = height * .93;
    ctx.clearRect(0, 0, width, height);
    ctx.globalCompositeOperation = 'screen';
    for (const tongue of tongues) {
      const phase = time * tongue.speed + tongue.phase;
      const rise = .65 + Math.sin(phase) * .25 + Math.sin(phase * 1.61) * .16;
      const tip = Math.max(1, base - height * tongue.height * rise);
      const center = width * (.018 + tongue.position * .964);
      const spread = width * (.016 + .0035 * Math.sin(phase * 1.3));
      const sway = Math.sin(phase + 1.3) * spread * 1.45;
      const colors = ctx.createLinearGradient(0, tip, 0, base);
      colors.addColorStop(0, 'rgba(207, 50, 9, 0)');
      colors.addColorStop(.19, 'rgba(233, 45, 5, .5)');
      colors.addColorStop(.63, 'rgba(253, 87, 10, .94)');
      colors.addColorStop(.84, 'rgba(255, 172, 48, .88)');
      colors.addColorStop(1, 'rgba(255, 185, 65, 0)');
      ctx.fillStyle = colors;
      ctx.beginPath();
      ctx.moveTo(center - spread, base);
      ctx.bezierCurveTo(center - spread * .82, base - height * .19,
        center + sway - spread * .35, tip + height * .15, center + sway, tip);
      ctx.bezierCurveTo(center + sway - spread * .15, tip + height * .16,
        center + spread * .94, base - height * .2, center + spread, base);
      ctx.closePath();
      ctx.fill();
    }

    for (let index = 0; index < 5; index++) {
      const drift = (time * (.53 + index * .033) + index * .337) % 1;
      const x = width * (.13 + index * .18) + Math.sin(drift * 6 + index) * 4;
      const y = base - height * drift * .9;
      ctx.fillStyle = `rgba(255, 124, 48, ${Math.sin(Math.PI * drift) * .56})`;
      ctx.beginPath();
      ctx.arc(x, y, .38 + (index % 3) * .17, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  function draw(now) {
    if (now - previous >= 31) {
      paint(now / 1000);
      previous = now;
    }
    frame = requestAnimationFrame(draw);
  }

  function sync() {
    const animate = visible && !document.hidden && !reducedMotion.matches;
    if (animate && !frame) frame = requestAnimationFrame(draw);
    if (!animate && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
      ctx.clearRect(0, 0, width, height);
    }
  }

  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(canvas);
  document.addEventListener('visibilitychange', sync);
  reducedMotion.addEventListener('change', sync);
}
