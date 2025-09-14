document.addEventListener("DOMContentLoaded", () => {

  let stories = [];
  let bookmarks = JSON.parse(localStorage.getItem("bookmarks")) || [];

  // 🎵 Background Music
  const bgMusic = new Audio("assets/ambient-music.mp3");
  bgMusic.loop = true;
  bgMusic.volume = 0.5;

  // 📂 Fetch Stories JSON
  fetch('stories.json')
    .then(res => res.json())
    .then(data => {
      stories = data;
      renderStories();
      loadDailyStory();
      loadBookmarks();
      // loadDailyQuiz(); // Only if you have daily quiz
    });

  // ===== Render Stories =====
  function renderStories(filtered = stories) {
    const grid = document.getElementById("stories");
    grid.innerHTML = "";
    filtered.forEach((story, index) => {
      const card = document.createElement("div");
      card.className = "story-card";
      card.innerHTML = `
        <img src="${story.image}" alt="${story.title}">
        <h3>${story.title}</h3>
        <p>${story.summary}</p>
        <button onclick="openStory(${story.id})">📖 Read More</button>
        <button onclick="bookmarkStory(${story.id})">⭐ Bookmark</button>
      `;
      card.style.opacity = "0";
      card.style.transform = "translateY(30px)";
      setTimeout(() => {
        card.style.transition = "all 0.5s ease";
        card.style.opacity = "1";
        card.style.transform = "translateY(0)";
      }, index * 100);
      grid.appendChild(card);
    });
  }

  // ===== Open Story =====
window.openStory = function(id) {
  const story = stories.find(s => s.id === id);
  const container = document.getElementById("story-container");
  const display = document.getElementById("story-display");

  display.innerHTML = `
    <h2>${story.title}</h2>
    <p>${story.content}</p>
  `;

  if (story.quiz) {
    const quizBtn = document.createElement("button");
    quizBtn.textContent = "📝 Take Quiz";
    quizBtn.classList.add("quiz-btn");
    quizBtn.onclick = () => showStoryQuiz(story);
    display.appendChild(quizBtn);
  }

  // Show reading overlay smoothly
  container.style.display = "block";
  container.style.opacity = 0;
  container.style.transition = "opacity 0.5s ease";
  setTimeout(() => container.style.opacity = 1, 10);

  // Hide sidebar via CSS class
  const sidebar = document.querySelector(".sidebar");
  sidebar.classList.add("sidebar-hidden");
};

// ===== Close Reading Mode =====
document.getElementById("close-reading").onclick = () => {
  const container = document.getElementById("story-container");
  container.style.opacity = 0;
  setTimeout(() => container.style.display = "none", 400);

  // Show sidebar
  const sidebar = document.querySelector(".sidebar");
  sidebar.classList.remove("sidebar-hidden");
};


  // ===== Font & BG Adjustments =====
  document.getElementById("increase-font").onclick = () => adjustFont(1.1);
  document.getElementById("decrease-font").onclick = () => adjustFont(0.9);

  function adjustFont(factor) {
    const display = document.getElementById("story-display");
    const style = window.getComputedStyle(display);
    const current = parseFloat(style.fontSize);
    display.style.fontSize = (current * factor) + "px";
  }

  document.getElementById("toggle-bg").onclick = () =>
    document.getElementById("story-container").classList.toggle("dark-mode");

  // ===== Bookmarks =====
  window.bookmarkStory = function(id) {
    if (!bookmarks.includes(id)) {
      bookmarks.push(id);
      localStorage.setItem("bookmarks", JSON.stringify(bookmarks));
      loadBookmarks(true);
    } else alert("⭐ Already bookmarked!");
  }

  function loadBookmarks(animate = false) {
    const list = document.getElementById("bookmark-list");
    list.innerHTML = "";
    bookmarks.forEach((id, index) => {
      const story = stories.find(s => s.id === id);
      if (!story) return;
      const li = document.createElement("li");
      li.innerHTML = `
        <span class="bookmark-icon">⭐</span>
        <span class="bookmark-title">${story.title}</span>
        <span class="remove-bookmark" title="Remove">✖</span>
      `;
      li.querySelector(".bookmark-title").onclick = () => openStory(id);
      li.querySelector(".remove-bookmark").onclick = (e) => {
        e.stopPropagation();
        bookmarks = bookmarks.filter(bid => bid !== id);
        localStorage.setItem("bookmarks", JSON.stringify(bookmarks));
        loadBookmarks();
      };
      if (animate) {
        li.style.opacity = "0";
        li.style.transform = "translateX(-15px)";
        setTimeout(() => {
          li.style.transition = "all 0.4s ease";
          li.style.opacity = "1";
          li.style.transform = "translateX(0)";
        }, index * 80);
      }
      list.appendChild(li);
    });
  }

  // ===== Search =====
  document.getElementById("search").addEventListener("input", (e) => {
    const q = e.target.value.toLowerCase();
    renderStories(stories.filter(s => s.title.toLowerCase().includes(q)));
  });

  // ===== Music Controls =====
  document.getElementById("music-toggle").onclick = () => {
    if (bgMusic.paused) {
      bgMusic.play();
      document.getElementById("music-toggle").textContent = "⏸️ Pause Music";
    } else {
      bgMusic.pause();
      document.getElementById("music-toggle").textContent = "▶️ Play Music";
    }
  };
  document.getElementById("music-volume").oninput = e => bgMusic.volume = e.target.value;

  // ===== Daily Story =====
  function loadDailyStory() {
    const random = stories[Math.floor(Math.random() * stories.length)];
    document.getElementById("daily-story-box").innerHTML = `
      <h3>${random.title}</h3>
      <p>${random.summary}</p>
    `;
    document.getElementById("read-daily-btn").onclick = () => openStory(random.id);
  }

  // ===== Scroll Progress =====
  window.onscroll = () => {
    const bar = document.getElementById("progress-bar");
    bar.style.width = (window.scrollY / (document.body.scrollHeight - window.innerHeight)) * 100 + "%";
  };

  // ===== Story Quiz Modal =====
  function showStoryQuiz(story) {
    const modal = document.getElementById("story-quiz-modal");
    const question = document.getElementById("quiz-question");
    const optionsContainer = document.getElementById("quiz-options");
    const feedback = document.getElementById("quiz-feedback");

    let currentQ = 0;
    let score = 0;

    function loadQuestion() {
      const qObj = story.quiz.questions[currentQ];
      question.textContent = qObj.q;
      optionsContainer.innerHTML = "";
      feedback.textContent = "";

      qObj.options.forEach(option => {
        const btn = document.createElement("button");
        btn.textContent = option;
        btn.onclick = () => {
          btn.disabled = true;
          if (option === qObj.answer) {
            score++;
            feedback.textContent = "✅ Correct!";
            feedback.style.color = "#4CAF50";
          } else {
            feedback.textContent = "❌ Wrong! Correct: " + qObj.answer;
            feedback.style.color = "#ff4c4c";
          }
          setTimeout(() => {
            currentQ++;
            if (currentQ < story.quiz.questions.length) loadQuestion();
            else {
              question.textContent = "🎉 Quiz Completed!";
              optionsContainer.innerHTML = "";
              feedback.textContent = `You scored ${score} / ${story.quiz.questions.length}`;
              feedback.style.color = "#2196F3";
            }
          }, 1000);
        };
        optionsContainer.appendChild(btn);
      });
    }

    loadQuestion();
    modal.style.display = "flex";
    modal.style.opacity = 0;
    modal.style.transition = "opacity 0.4s ease";
    setTimeout(() => modal.style.opacity = 1, 10);
  }

  // Close quiz modal
  document.querySelector(".close-quiz").onclick = () => {
    const modal = document.getElementById("story-quiz-modal");
    modal.style.opacity = 0;
    setTimeout(() => modal.style.display = "none", 300);
  };

  // ===== Parallax Story Cards =====
  window.addEventListener('scroll', () => {
    document.querySelectorAll('.story-card').forEach(card => {
      const rect = card.getBoundingClientRect();
      const offset = window.innerHeight - rect.top;
      card.style.transform = `translateY(${offset * 0.04}px)`;
    });
  });

});
