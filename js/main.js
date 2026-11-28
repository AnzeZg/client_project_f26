/* main.js - UMSI Engaged Learning Office client project

   1. Footer year: replaces the year in the footer with the current year.
      Reference: CodexWorld, "How to Get Current Year to Display Dynamic Year in Copyright using JavaScript",
      https://www.codexworld.com/how-to/get-current-year-to-display-dynamic-year-in-copyright-using-javascript/

   2. Saved checklists (Preparing & Starting page): checkboxes that remember what a student
      has finished, a progress bar, and a "Clear checklist" button.
      - Progress is saved with localStorage: MDN, "Window: localStorage property",
        https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage
      - The status message is an <output> element, which screen readers announce when its text changes:
        MDN, "<output>: The Output element", https://developer.mozilla.org/en-US/docs/Web/HTML/Element/output
      - Progressive enhancement: without JavaScript the checklist is still a readable list of steps, meaning the progress bar and clear button stay hidden.
*/

/* ---------- 1. footer year ---------- */
const yearSpan = document.querySelector("#current-year");
if (yearSpan) {
  yearSpan.textContent = new Date().getFullYear();
}


/* ---------- 2. saved checklists ---------- */
function loadChecked(storageKey) {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    return [];
  }
}

// save the list of checked values
function saveChecked(storageKey, values) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(values));
  } catch (error) {
  }
}

function setUpChecklist(form) {
  const storageKey = form.dataset.storageKey;
  const boxes = Array.from(form.querySelectorAll('input[type="checkbox"]'));
  const progressArea = form.querySelector(".checklist-progress");
  const progressBar = form.querySelector("progress");
  const status = form.querySelector(".checklist-status");
  const clearButton = form.querySelector(".checklist-reset");
  const total = boxes.length;

  function updateProgress() {
    const done = boxes.filter((box) => box.checked).length;
    progressBar.value = done;
    progressBar.textContent = `${done} of ${total}`;

    if (done === total) {
      status.textContent = `All ${total} steps complete. Nice work, you're ready to move on!`;
    } else {
      status.textContent = `${done} of ${total} steps complete`;
    }
    form.classList.toggle("is-complete", done === total);
  }

  // restore saved progress
  const saved = loadChecked(storageKey);
  boxes.forEach((box) => {
    box.checked = saved.includes(box.value);
  });

  // show the parts that only work with JavaScript
  progressArea.hidden = false;
  clearButton.hidden = false;
  updateProgress();

  // save every time a box changes
  boxes.forEach((box) => {
    box.addEventListener("change", () => {
      const checkedValues = boxes.filter((b) => b.checked).map((b) => b.value);
      saveChecked(storageKey, checkedValues);
      updateProgress();
    });
  });

  // clear all boxes and the saved progress, then move focus back to the first step
  clearButton.addEventListener("click", () => {
    boxes.forEach((box) => {
      box.checked = false;
    });
    saveChecked(storageKey, []);
    updateProgress();
    boxes[0].focus();
  });
}

document.querySelectorAll(".checklist").forEach(setUpChecklist);
