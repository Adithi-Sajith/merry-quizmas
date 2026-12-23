const screens = [...document.querySelectorAll(".screen")];
const state = { level: null, questions: [], answers: [], index: 0, busy: false };
const $ = (id) => document.getElementById(id);

function showScreen(id) {
  screens.forEach(screen => screen.classList.toggle("active", screen.id === id));
  window.scrollTo({ top: 0, behavior: "smooth" });
}
function toast(message) {
  const el = $("toast");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => el.classList.remove("show"), 2300);
}

$("begin-btn").addEventListener("click", () => showScreen("level-screen"));
$("back-home").addEventListener("click", () => showScreen("home-screen"));
$("quit-quiz").addEventListener("click", () => showScreen("level-screen"));
$("start-over").addEventListener("click", () => showScreen("home-screen"));
$("play-again").addEventListener("click", () => showScreen("level-screen"));

document.querySelectorAll(".level-card").forEach(card => {
  card.addEventListener("click", () => startQuiz(card.dataset.level));
});

async function startQuiz(level) {
  try {
    const response = await fetch(`/api/questions/${level}`);
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Could not load questions.");
    state.level = level;
    state.questions = data.questions;
    state.answers = Array(data.questions.length).fill(null);
    state.index = 0;
    $("quiz-level-name").textContent = data.title;
    renderQuestion();
    showScreen("quiz-screen");
  } catch (error) {
    toast(error.message);
  }
}

function renderQuestion() {
  const total = state.questions.length;
  const index = state.index;
  const card = $("question-card");
  card.style.animation = "none";
  void card.offsetWidth;
  card.style.animation = "";
  $("question-count").textContent = `${String(index + 1).padStart(2,"0")} / ${String(total).padStart(2,"0")}`;
  $("question-number").textContent = `QUESTION ${String(index + 1).padStart(2,"0")}`;
  $("question-text").textContent = state.questions[index].question;
  $("progress-fill").style.width = `${((index + 1) / total) * 100}%`;
  $("next-btn").innerHTML = index === total - 1 ? 'Finish quiz <span>✦</span>' : 'Next question <span>→</span>';
  const optionsList = $("options-list");
  optionsList.innerHTML = "";
  state.questions[index].options.forEach((option, optionIndex) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "option-btn";
    if (state.answers[index] === optionIndex) button.classList.add("selected");
    const letter = document.createElement("span");
    letter.className = "option-letter";
    letter.textContent = String.fromCharCode(65 + optionIndex);
    const label = document.createElement("span");
    label.className = "option-text";
    label.textContent = option;
    const tick = document.createElement("span");
    tick.className = "option-tick";
    tick.textContent = "✓";
    button.append(letter, label, tick);
    button.addEventListener("click", () => {
      state.answers[index] = optionIndex;
      [...optionsList.children].forEach((child, i) => child.classList.toggle("selected", i === optionIndex));
    });
    optionsList.append(button);
  });
}

$("next-btn").addEventListener("click", () => {
  if (state.busy) return;
  if (state.answers[state.index] === null) {
    toast("Choose an answer before moving on ✨");
    return;
  }
  if (state.index < state.questions.length - 1) {
    state.index += 1;
    renderQuestion();
  } else {
    submitQuiz();
  }
});

async function submitQuiz() {
  state.busy = true;
  const button = $("next-btn");
  button.disabled = true;
  button.textContent = "Checking your answers…";
  $("saved-note").textContent = "A little festive magic is happening…";
  try {
    const response = await fetch("/api/quiz", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({ level: state.level, answers: state.answers })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Could not check your quiz.");
    renderResults(data);
    showScreen("result-screen");
  } catch (error) {
    toast(error.message);
  } finally {
    state.busy = false;
    button.disabled = false;
    button.innerHTML = 'Finish quiz <span>✦</span>';
  }
}

function renderResults(data) {
  $("result-heading").textContent = data.level_title;
  $("score-number").textContent = data.score;
  $("score-message").textContent = data.score === data.total
    ? "A perfect festive score. Santa might be taking notes."
    : data.score >= 3
      ? "Lovely work! Your Christmas trivia sparkle is showing."
      : "A cozy start! There's always room for a little more Christmas trivia.";
  $("review-list").innerHTML = "";
  data.results.forEach(item => {
    const row = document.createElement("article");
    row.className = "review-item";
    const index = document.createElement("div");
    index.className = "review-index";
    index.textContent = String(item.number).padStart(2, "0");
    const content = document.createElement("div");
    const question = document.createElement("div");
    question.className = "review-question";
    question.textContent = item.question;
    const answer = document.createElement("div");
    answer.className = "review-answer";
    answer.textContent = `Your answer: ${item.your_answer} · Correct answer: ${item.correct_answer}`;
    content.append(question, answer);
    const mark = document.createElement("div");
    mark.className = `mark ${item.correct ? "good" : "bad"}`;
    mark.textContent = item.correct ? "+1 mark" : "0 marks";
    row.append(index, content, mark);
    $("review-list").append(row);
  });
}
