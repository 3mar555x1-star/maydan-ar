(() => {
  const arena = document.getElementById("arena");
  const scoreEl = document.getElementById("score");
  const timeEl = document.getElementById("time");
  const stateEl = document.getElementById("state");
  const hint = document.getElementById("hint");
  const startBtn = document.getElementById("start");
  const resetBtn = document.getElementById("reset");

  let score = 0;
  let timeLeft = 30;
  let timer = null;
  let running = false;

  function render() {
    scoreEl.textContent = String(score);
    timeEl.textContent = String(timeLeft);
    stateEl.textContent = running ? "يلعب" : (timeLeft === 0 ? "انتهى" : "جاهز");
  }

  function clearTargets() {
    arena.querySelectorAll(".target").forEach((target) => target.remove());
  }

  function spawnTarget() {
    if (!running) return;
    clearTargets();
    const target = document.createElement("button");
    target.type = "button";
    target.className = "target";
    target.setAttribute("aria-label", "اجمع الهدف");
    const maxX = Math.max(0, arena.clientWidth - 58);
    const maxY = Math.max(0, arena.clientHeight - 58);
    target.style.left = `${Math.floor(Math.random() * (maxX + 1))}px`;
    target.style.top = `${Math.floor(Math.random() * (maxY + 1))}px`;
    target.addEventListener("click", () => {
      if (!running) return;
      score += 10;
      render();
      spawnTarget();
    }, { once: true });
    arena.appendChild(target);
  }

  function finish() {
    running = false;
    clearInterval(timer);
    timer = null;
    clearTargets();
    hint.hidden = false;
    hint.textContent = `انتهت الجولة! مجموع نقاطك: ${score}`;
    startBtn.disabled = false;
    render();
  }

  function start() {
    if (running) return;
    score = 0;
    timeLeft = 30;
    running = true;
    hint.hidden = true;
    startBtn.disabled = true;
    render();
    spawnTarget();
    timer = setInterval(() => {
      timeLeft -= 1;
      render();
      if (timeLeft <= 0) finish();
    }, 1000);
  }

  function reset() {
    running = false;
    clearInterval(timer);
    timer = null;
    clearTargets();
    score = 0;
    timeLeft = 30;
    hint.hidden = false;
    hint.textContent = "اضغط «ابدأ الجولة» لبدء التحدّي";
    startBtn.disabled = false;
    render();
  }

  startBtn.addEventListener("click", start);
  resetBtn.addEventListener("click", reset);
  render();
})();
