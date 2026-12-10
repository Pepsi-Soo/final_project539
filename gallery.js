/* References:
   - Layout inspiration: https://threeui.com/hero/complete-shelf-landing-page
   - MDN <dialog> & showModal(): https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dialog
   - MDN scrollIntoView(): https://developer.mozilla.org/en-US/docs/Web/API/Element/scrollIntoView
   - MDN getBoundingClientRect(): https://developer.mozilla.org/en-US/docs/Web/API/Element/getBoundingClientRect
   - MDN setAttribute() (ARIA states): https://developer.mozilla.org/en-US/docs/Web/API/Element/setAttribute
   - MDN dataset & data-* attributes: https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/dataset
   - MDN keydown event: https://developer.mozilla.org/en-US/docs/Web/API/Element/keydown_event
   - MDN focusin / focusout events: https://developer.mozilla.org/en-US/docs/Web/API/Element/focusin_event
   - MDN Node.contains() & activeElement: https://developer.mozilla.org/en-US/docs/Web/API/Node/contains
   - MDN window resize event: https://developer.mozilla.org/en-US/docs/Web/API/Window/resize_event
   - MDN offsetWidth: https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/offsetWidth
*/

const MONTHS = ["September", "October", "November"];
let activeIndex = 0;

/* Page elements */
const track = document.getElementById("gallery-track");
const timelineTrack = document.getElementById("timeline-track");
const activeCounter = document.getElementById("active-counter");
const prevBtn = document.getElementById("prev-btn");
const nextBtn = document.getElementById("next-btn");

const cards = track.querySelectorAll(".photo-card");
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

/* Read photo info from the HTML cards */
const photos = [];
cards.forEach(function (card) {
    const img = card.querySelector(".photo-frame-inner img");
    const numText = card.querySelector(".photo-placard-meta").textContent;
    const rawTags = card.dataset.tags.split(",");
    const tags = [];
    rawTags.forEach(function (tag) {
        tags.push(tag.trim());
    });

    photos.push({
        number: numText.replace("No. ", "").trim(),
        title: card.querySelector(".photo-placard-title").textContent.trim(),
        month: card.dataset.month,
        tags: tags,
        alt: img.alt,
        description: card.querySelector(".photo-story").textContent.trim(),
        full: card.dataset.full
    });
});

/* 1. Timeline & active photo state */
function updateTimeline() {
    const currentPhoto = photos[activeIndex];
    const monthIndex = MONTHS.indexOf(currentPhoto.month);
    const stepWidth = timelineNodes[0].offsetWidth;
    const offsetPx = -(monthIndex * stepWidth + stepWidth / 2);

    timelineTrack.style.transform = "translateX(" + offsetPx + "px)";

    timelineNodes.forEach(function (node, idx) {
        if (idx === monthIndex) {
            node.setAttribute("aria-current", "true");
        } else {
            node.setAttribute("aria-current", "false");
        }
    });
}

function updateActiveUI() {
    const current = photos[activeIndex];

    activeCounter.textContent = current.number + " / " + photos.length;
    prevBtn.disabled = activeIndex <= 0;
    nextBtn.disabled = activeIndex >= photos.length - 1;

    cards.forEach(function (card, i) {
        if (i === activeIndex) {
            card.classList.add("is-active");
        } else {
            card.classList.remove("is-active");
        }
    });

    indexButtons.forEach(function (btn, i) {
        if (i === activeIndex) {
            btn.setAttribute("aria-current", "true");
        } else {
            btn.setAttribute("aria-current", "false");
        }
    });

    updateTimeline();
}

function setActiveIndex(idx, shouldScroll) {
    if (idx < 0) {
        activeIndex = 0;
    } else if (idx >= photos.length) {
        activeIndex = photos.length - 1;
    } else {
        activeIndex = idx;
    }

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
        let firstIdx = -1;
        photos.forEach(function (p, i) {
            if (firstIdx === -1 && p.month === month) {
                firstIdx = i;
            }
        });
        setActiveIndex(firstIdx, true);
    });
});

/* Update active photo based on whichever card is closest to the center */
track.addEventListener("scroll", function () {
    const trackRect = track.getBoundingClientRect();
    const centerX = trackRect.left + trackRect.width / 2;
    let closestIdx = activeIndex;
    let minDist = 99999;

    cards.forEach(function (card, idx) {
        const rect = card.getBoundingClientRect();
        let dist = rect.left + rect.width / 2 - centerX;
        if (dist < 0) {
            dist = -dist;
        }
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

/* 3. Story modal */
function populateModal(idx) {
    const photo = photos[idx];

    modalImg.src = photo.full;
    modalImg.alt = photo.alt;
    modalNumber.textContent = "No. " + photo.number + " / " + photos.length;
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
    modalNext.disabled = idx >= photos.length - 1;
}

modalClose.addEventListener("click", function () {
    storyModal.close();
});

/* Close when clicking the backdrop outside .story-card */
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
