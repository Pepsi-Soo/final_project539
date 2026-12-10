/* gallery.js - 2026 Fall in Ann Arbor
   Handles horizontal gallery scrolling, month timeline updates,
   Works Index selection, and the native <dialog> story modal.

   References:
   - Layout inspiration: https://threeui.com/hero/complete-shelf-landing-page
   - MDN <dialog> element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dialog
   - MDN showModal(): https://developer.mozilla.org/en-US/docs/Web/API/HTMLDialogElement/showModal
   - MDN scrollIntoView: https://developer.mozilla.org/en-US/docs/Web/API/Element/scrollIntoView
   - MDN getBoundingClientRect: https://developer.mozilla.org/en-US/docs/Web/API/Element/getBoundingClientRect
*/

const MONTHS = ["September", "October", "November"];
let activeIndex = 0;

/* Page elements */
const track = document.getElementById("gallery-track");
const timelineTrack = document.getElementById("timeline-track");
const activeCounter = document.getElementById("active-counter");
const prevBtn = document.getElementById("prev-btn");
const nextBtn = document.getElementById("next-btn");

const cards = Array.from(track.querySelectorAll(".photo-card"));
const indexMenuWrap = document.querySelector(".index-menu-wrap");
const indexToggle = document.getElementById("index-toggle");
const indexButtons = document.querySelectorAll(".index-item-btn");
const timelineNodes = timelineTrack.querySelectorAll(".timeline-node");

const storyModal = document.getElementById("story-modal");
const modalImg = document.getElementById("modal-img");
const modalNumber = document.getElementById("modal-number");
const modalTitle = document.getElementById("modal-title");
const modalMonth = document.getElementById("modal-month");
const modalTags = document.getElementById("modal-tags");
const modalDescription = document.getElementById("modal-description");
const modalClose = document.getElementById("modal-close");
const modalPrev = document.getElementById("modal-prev");
const modalNext = document.getElementById("modal-next");

/* Collect photo info from the HTML cards */
const PHOTOS = cards.map(function (card, idx) {
  const img = card.querySelector(".photo-frame-inner img");
  const num = idx + 1;
  return {
    number: num < 10 ? "0" + num : String(num),
    title: card.querySelector(".photo-placard-title").textContent.trim(),
    month: card.dataset.month,
    tags: card.dataset.tags.split(",").map(function (tag) {
      return tag.trim();
    }),
    alt: img.alt,
    description: card.querySelector(".photo-story").textContent.trim(),
    full: card.dataset.full
  };
});

/* 1. Timeline & active photo state */
function updateTimeline() {
  const currentPhoto = PHOTOS[activeIndex];
  const monthIndex = Math.max(0, MONTHS.indexOf(currentPhoto.month));
  const stepWidth = timelineNodes[0].offsetWidth;
  const offsetPx = -(monthIndex * stepWidth + stepWidth / 2);

  timelineTrack.style.transform = "translateX(" + offsetPx + "px)";

  timelineNodes.forEach(function (node, idx) {
    node.setAttribute("aria-current", idx === monthIndex ? "true" : "false");
  });
}

function updateActiveUI() {
  const current = PHOTOS[activeIndex];

  activeCounter.textContent = current.number + " / " + PHOTOS.length;
  prevBtn.disabled = activeIndex <= 0;
  nextBtn.disabled = activeIndex >= PHOTOS.length - 1;

  cards.forEach(function (card, i) {
    card.classList.toggle("is-active", i === activeIndex);
  });

  indexButtons.forEach(function (btn, i) {
    btn.setAttribute("aria-current", i === activeIndex ? "true" : "false");
  });

  updateTimeline();
}

function setActiveIndex(idx, shouldScroll) {
  activeIndex = Math.max(0, Math.min(PHOTOS.length - 1, idx));
  updateActiveUI();

  if (shouldScroll) {
    cards[activeIndex].scrollIntoView({
      inline: "center",
      block: "nearest"
    });
  }

  if (storyModal.open) {
    populateModal(activeIndex);
  }
}

/* 2. Gallery, Works Index & timeline events */
cards.forEach(function (figure, idx) {
  const triggerBtn = figure.querySelector(".photo-trigger");
  triggerBtn.addEventListener("click", function () {
    setActiveIndex(idx, true);
    populateModal(idx);
    storyModal.showModal();
  });
});

indexMenuWrap.addEventListener("focusin", function () {
  indexToggle.setAttribute("aria-expanded", "true");
});

indexMenuWrap.addEventListener("focusout", function () {
  indexToggle.setAttribute("aria-expanded", "false");
});

indexButtons.forEach(function (itemBtn, idx) {
  itemBtn.addEventListener("click", function () {
    itemBtn.blur();
    setActiveIndex(idx, true);
  });
});

timelineNodes.forEach(function (node) {
  node.addEventListener("click", function () {
    const month = node.dataset.month;
    const firstIdx = PHOTOS.findIndex(function (p) {
      return p.month === month;
    });
    if (firstIdx >= 0) {
      setActiveIndex(firstIdx, true);
    }
  });
});

/* Update active photo based on whichever card is closest to the center */
track.addEventListener("scroll", function () {
  const trackRect = track.getBoundingClientRect();
  const centerX = trackRect.left + trackRect.width / 2;
  let closestIdx = activeIndex;
  let minDist = Infinity;

  cards.forEach(function (card, idx) {
    const rect = card.getBoundingClientRect();
    const dist = Math.abs(rect.left + rect.width / 2 - centerX);
    if (dist < minDist) {
      minDist = dist;
      closestIdx = idx;
    }
  });

  if (closestIdx !== activeIndex) {
    activeIndex = closestIdx;
    updateActiveUI();
  }
});

window.addEventListener("resize", updateTimeline);

prevBtn.addEventListener("click", function () {
  setActiveIndex(activeIndex - 1, true);
});

nextBtn.addEventListener("click", function () {
  setActiveIndex(activeIndex + 1, true);
});

/* 3. Native <dialog> story modal */
function populateModal(idx) {
  const photo = PHOTOS[idx];

  modalImg.src = photo.full;
  modalImg.alt = photo.alt;
  modalNumber.textContent = "No. " + photo.number + " / " + PHOTOS.length;
  modalTitle.textContent = photo.title;
  modalMonth.textContent = photo.month + " 2026";
  modalDescription.textContent = photo.description;

  modalTags.innerHTML = "";
  photo.tags.forEach(function (tag) {
    const li = document.createElement("li");
    li.className = "story-tag";
    li.textContent = tag;
    modalTags.appendChild(li);
  });

  modalPrev.disabled = idx <= 0;
  modalNext.disabled = idx >= PHOTOS.length - 1;
}

modalClose.addEventListener("click", function () {
  storyModal.close();
});

/* Close when clicking the blurred backdrop outside .story-card */
storyModal.addEventListener("click", function (e) {
  if (e.target === storyModal) {
    storyModal.close();
  }
});

modalPrev.addEventListener("click", function () {
  setActiveIndex(activeIndex - 1, true);
});

modalNext.addEventListener("click", function () {
  setActiveIndex(activeIndex + 1, true);
});

/* 4. Keyboard navigation */
document.addEventListener("keydown", function (e) {
  if (e.key === "Escape" && indexMenuWrap.contains(document.activeElement)) {
    e.preventDefault();
    document.activeElement.blur();
    return;
  }

  /* Arrow keys move the gallery when focus is inside #gallery-track */
  if (storyModal.open || !track.contains(document.activeElement)) return;

  if (e.key === "ArrowLeft") {
    e.preventDefault();
    setActiveIndex(activeIndex - 1, true);
  } else if (e.key === "ArrowRight") {
    e.preventDefault();
    setActiveIndex(activeIndex + 1, true);
  }
});

updateActiveUI();
