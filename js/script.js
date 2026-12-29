// ========================================
// Welcome Popup
// ========================================

const welcomePopup = document.getElementById("welcomePopup");
const closePopup = document.getElementById("closePopup");

if (welcomePopup && closePopup) {
    closePopup.addEventListener("click", () => {
        welcomePopup.style.display = "none";
    });

    // Allow the popup to close using the Escape key.
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            welcomePopup.style.display = "none";
        }
    });
}


// ========================================
// Flower Gallery
// ========================================

const flowerGalleries = document.querySelectorAll(".flower-gallery");

flowerGalleries.forEach((gallery) => {
    const mainImage = gallery.querySelector(".main-flower-image");
    const thumbnails = gallery.querySelectorAll(".photo-thumbnail");

    if (!mainImage || thumbnails.length === 0) return;

    thumbnails.forEach((thumbnail, index) => {
        // Set the initial selected thumbnail.
        const isActive = thumbnail.classList.contains("active");

        thumbnail.setAttribute(
            "aria-pressed",
            isActive ? "true" : "false"
        );

        thumbnail.addEventListener("click", () => {
            const image = thumbnail.dataset.image;
            const alt = thumbnail.dataset.alt;

            if (!image) return;

            mainImage.src = image;
            mainImage.alt = alt || "";

            thumbnails.forEach((button) => {
                button.classList.remove("active");
                button.setAttribute("aria-pressed", "false");
            });

            thumbnail.classList.add("active");
            thumbnail.setAttribute("aria-pressed", "true");
        });
    });
});


// ========================================
// Book Spread Navigation
// ========================================

const book = document.querySelector(".book");
const bookSpreads = document.querySelectorAll(".book-spread");
const flowerNavigation = document.querySelectorAll(
    ".flower-navigation .flower-thumbnail"
);

let isAnimating = false;

const animationDuration = 750;

const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
);


// Find the currently displayed spread.
function getCurrentSpreadIndex() {
    return Array.from(bookSpreads).findIndex((spread) =>
        spread.classList.contains("active")
    );
}


// Folded-corner page controls.
const pageCorners = ["previous", "next"].map((name) => {
    const corner = document.createElement("button");
    const step = name === "next" ? 1 : -1;

    corner.type = "button";
    corner.className = `page-corner ${name}`;
    corner.textContent = step === 1 ? "›" : "‹";
    corner.setAttribute("aria-label", `${step === 1 ? "Next" : "Previous"} page`);

    corner.addEventListener("click", () => {
        const target = getCurrentSpreadIndex() + step;
        changeSpread(target, target * 2);
    });

    book?.appendChild(corner);
    return corner;
});


// Hide the corner that has nowhere to go.
function updateCorners(spreadIndex) {
    const [previous, next] = pageCorners;
    const focused = document.activeElement;

    previous.hidden = spreadIndex === 0;
    next.hidden = spreadIndex === bookSpreads.length - 1;

    // Keep keyboard users on a control when theirs disappears.
    if (focused === previous && previous.hidden) next.focus({ preventScroll: true });
    if (focused === next && next.hidden) previous.focus({ preventScroll: true });
}


// Update the selected flower thumbnail.
function updateNavigation(selectedIndex) {
    updateCorners(Math.floor(selectedIndex / 2));

    flowerNavigation.forEach((thumbnail, index) => {
        const isSelected = index === selectedIndex;

        thumbnail.classList.toggle("active", isSelected);

        thumbnail.setAttribute(
            "aria-pressed",
            isSelected ? "true" : "false"
        );
    });

    // Keep the selected flower in view without scrolling the page.
    const selected = flowerNavigation[selectedIndex];

    if (selected) {
        const strip = selected.parentElement;
        const item = selected.getBoundingClientRect();
        const area = strip.getBoundingClientRect();

        strip.scrollBy({
            left: item.left + item.width / 2 - (area.left + area.width / 2),
            behavior: reducedMotion.matches ? "auto" : "smooth"
        });
    }
}


// Change to another spread with a page wipe.
async function changeSpread(targetSpreadIndex, selectedThumbnailIndex) {
    if (!book || isAnimating) return;

    const currentSpread = bookSpreads[getCurrentSpreadIndex()];
    const targetSpread = bookSpreads[targetSpreadIndex];

    if (!currentSpread || !targetSpread) return;

    updateNavigation(selectedThumbnailIndex);

    if (currentSpread === targetSpread) return;

    function showTarget() {
        currentSpread.classList.remove("active");
        targetSpread.classList.add("active");

        // On phones, start reading the new spread from its top.
        const isPhone = window.matchMedia("(max-width: 600px)").matches;

        if (isPhone && book.getBoundingClientRect().top < 0) {
            book.scrollIntoView({ block: "start" });
        }
    }

    if (reducedMotion.matches) {
        showTarget();
        return;
    }

    isAnimating = true;

    // Get the new photos ready so they don't stall the wipe.
    await Promise.all(
        Array.from(targetSpread.querySelectorAll("img"), (img) =>
            img.decode().catch(() => {})
        )
    );

    const forward = targetSpreadIndex > getCurrentSpreadIndex();
    const width = book.clientWidth;
    const timing = {
        duration: animationDuration,
        easing: "ease-in-out",
        fill: "both"
    };

    const edge = document.createElement("div");
    edge.className = `wipe-edge ${forward ? "forward" : "backward"}`;
    edge.setAttribute("aria-hidden", "true");
    book.appendChild(edge);

    targetSpread.classList.add("wiping");

    const reveal = targetSpread.animate(
        [
            { clipPath: forward ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)" },
            { clipPath: "inset(0 0 0 0)" }
        ],
        timing
    );

    const sweep = edge.animate(
        [
            { transform: `translateX(${forward ? width : 0}px)` },
            { transform: `translateX(${forward ? 0 : width}px)` }
        ],
        timing
    );

    try {
        await Promise.all([reveal.finished, sweep.finished]);
    } finally {
        showTarget();
        targetSpread.classList.remove("wiping");
        reveal.cancel();
        edge.remove();
        isAnimating = false;
    }
}


// Connect the ten flower thumbnails to the five spreads.
flowerNavigation.forEach((thumbnail, index) => {
    thumbnail.setAttribute(
        "aria-pressed",
        index < 2 ? "true" : "false"
    );

    thumbnail.addEventListener("click", () => {
        // Two flowers are displayed in each spread.
        const targetSpreadIndex = Math.floor(index / 2);

        changeSpread(targetSpreadIndex, index);
    });
});


// ========================================
// Swipe Navigation
// ========================================

let swipeStart = null;

book?.addEventListener("touchstart", (event) => {
    // Ignore pinch gestures.
    swipeStart = event.touches.length === 1 ? event.touches[0] : null;
}, { passive: true });

book?.addEventListener("touchcancel", () => {
    swipeStart = null;
});

book?.addEventListener("touchend", (event) => {
    if (!swipeStart) return;

    const end = event.changedTouches[0];
    const x = end.clientX - swipeStart.clientX;
    const y = end.clientY - swipeStart.clientY;
    swipeStart = null;

    // Only a clearly sideways swipe turns the page.
    if (Math.abs(x) < 50 || Math.abs(x) < Math.abs(y) * 1.5) return;

    const target = getCurrentSpreadIndex() + (x < 0 ? 1 : -1);

    if (target >= 0 && target < bookSpreads.length) {
        changeSpread(target, target * 2);
    }
}, { passive: true });


// ========================================
// Initial Book State
// ========================================

// Make sure only the first spread is displayed initially.
if (bookSpreads.length > 0) {
    bookSpreads.forEach((spread, index) => {
        spread.classList.toggle("active", index === 0);
    });
}

if (flowerNavigation.length > 0) {
    updateNavigation(0);
}