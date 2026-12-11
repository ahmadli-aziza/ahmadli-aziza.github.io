(() => {
  const levelItems = Array.from(document.querySelectorAll(".journey-level"));
  const progressLabel = document.querySelector("#progress-label");
  const progressBar = document.querySelector(".journey-progress-track");
  const progressFill = document.querySelector("#progress-fill");
  const journeyTrack = document.querySelector(".journey-track");
  const journeyCharacter = document.querySelector(".journey-character");

  if (!levelItems.length || !progressLabel || !progressBar || !progressFill || !journeyTrack || !journeyCharacter) {
    return;
  }

  const correctAnswers = ["D", "A", "B", "C"];
  const unlockedLevels = new Set([1]);
  const completedQuestions = new Set();
  let explorerLevel = 1;
  let resizeTimeout;

  function updateProgress() {
    const unlockedCount = unlockedLevels.size;
    const percentage = (unlockedCount / levelItems.length) * 100;

    progressLabel.textContent = `${unlockedCount} / ${levelItems.length} levels unlocked`;
    progressBar.setAttribute("aria-valuenow", String(unlockedCount));
    progressFill.style.width = `${percentage}%`;
  }

  function moveExplorer(levelNumber) {
    const item = levelItems[levelNumber - 1];
    const marker = item && item.querySelector(".level-marker");

    if (!marker) {
      return;
    }

    const trackBounds = journeyTrack.getBoundingClientRect();
    const markerBounds = marker.getBoundingClientRect();
    journeyCharacter.style.left = `${markerBounds.left + markerBounds.width / 2 - trackBounds.left}px`;
    journeyCharacter.style.top = `${markerBounds.top + markerBounds.height / 2 - trackBounds.top}px`;
  }

  function unlockLevel(levelNumber) {
    const item = levelItems[levelNumber - 1];
    const toggle = item && item.querySelector(".level-toggle");
    const status = item && item.querySelector(".level-status");

    if (!item || !toggle || !status) {
      return false;
    }

    const wasLocked = !unlockedLevels.has(levelNumber);
    unlockedLevels.add(levelNumber);
    item.classList.remove("is-locked");
    toggle.disabled = false;
    status.textContent = "Unlocked";
    updateProgress();
    explorerLevel = levelNumber;
    requestAnimationFrame(() => moveExplorer(explorerLevel));
    return wasLocked;
  }

  function setFeedback(feedback, message, state) {
    feedback.textContent = message;
    feedback.classList.remove("is-correct", "is-incorrect", "is-skipped");

    if (state) {
      feedback.classList.add(`is-${state}`);
    }
  }

  function openLevel(levelNumber, shouldOpen) {
    levelItems.forEach((item, index) => {
      const toggle = item.querySelector(".level-toggle");
      const panel = item.querySelector(".level-panel");
      const isOpen = shouldOpen && index + 1 === levelNumber;

      toggle.setAttribute("aria-expanded", String(isOpen));
      panel.hidden = !isOpen;
    });

    explorerLevel = levelNumber;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => moveExplorer(explorerLevel));
    });
  }

  levelItems.forEach((item, index) => {
    const levelNumber = index + 1;
    const toggle = item.querySelector(".level-toggle");
    const panel = item.querySelector(".level-panel");
    const quiz = item.querySelector(".level-quiz");

    if (toggle && panel) {
      toggle.addEventListener("click", () => {
        const isOpen = toggle.getAttribute("aria-expanded") === "true";
        openLevel(levelNumber, !isOpen);
      });
    }

    if (!quiz) {
      return;
    }

    const questionNumber = Number(quiz.getAttribute("aria-labelledby").replace("question-", "").replace("-label", ""));
    const answerButtons = Array.from(quiz.querySelectorAll(".answer-option"));
    const skipButton = quiz.querySelector(".quiz-skip");
    const feedback = quiz.querySelector(".quiz-feedback");
    const nextLevel = questionNumber + 1;

    answerButtons.forEach((answerButton) => {
      answerButton.addEventListener("click", () => {
        answerButtons.forEach((button) => button.classList.remove("is-incorrect"));

        if (completedQuestions.has(questionNumber)) {
          return;
        }

        if (answerButton.dataset.option === correctAnswers[questionNumber - 1]) {
          completedQuestions.add(questionNumber);
          answerButton.classList.add("is-correct");
          answerButtons.forEach((button) => {
            button.disabled = true;
          });
          skipButton.disabled = true;

          const wasLocked = unlockLevel(nextLevel);
          const message = wasLocked
            ? `Correct. Level ${nextLevel} is now unlocked.`
            : `Correct. Level ${nextLevel} was already unlocked.`;
          setFeedback(feedback, message, "correct");
          return;
        }

        answerButton.classList.add("is-incorrect");
        setFeedback(feedback, "Not quite. Try another answer, or skip this question.", "incorrect");
      });
    });

    skipButton.addEventListener("click", () => {
      const wasLocked = unlockLevel(nextLevel);
      const message = wasLocked
        ? `Question skipped. Level ${nextLevel} is unlocked; you can move on.`
        : `Question skipped. Level ${nextLevel} is already unlocked.`;
      setFeedback(feedback, message, "skipped");
    });
  });

  window.addEventListener("resize", () => {
    journeyCharacter.classList.add("is-resizing");
    moveExplorer(explorerLevel);
    window.clearTimeout(resizeTimeout);
    resizeTimeout = window.setTimeout(() => {
      journeyCharacter.classList.remove("is-resizing");
    }, 100);
  });
  updateProgress();
  moveExplorer(explorerLevel);
})();
