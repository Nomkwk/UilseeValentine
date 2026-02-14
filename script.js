// =====================
// STATE MANAGEMENT
// =====================
const state = {
  currentSlide: 0,
  totalSlides: 0,
  isDragging: false,
  startX: 0,
  currentTranslate: 0,
  prevTranslate: 0,
  animationId: null,
};

// =====================
// DOM ELEMENTS
// =====================
const elements = {
  envelopeContainer: document.getElementById("envelope-container"),
  letterContainer: document.getElementById("letter-container"),
  letterWindow: document.querySelector(".letter-window"),
  noBtn: document.querySelector(".no-btn"),
  yesBtn: document.querySelector(".yes-btn"),
  title: document.getElementById("letter-title"),
  catImg: document.getElementById("letter-cat"),
  buttons: document.getElementById("letter-buttons"),
  finalText: document.getElementById("final-text"),
  gallery: document.getElementById("gallery"),
  slides: document.getElementById("slides"),
  indicators: document.getElementById("indicators"),
  music: document.getElementById("bg-music"),
};

// =====================
// UTILITY FUNCTIONS
// =====================
const utils = {
  // Get X position from mouse or touch event
  getPositionX(event) {
    return event.type.includes("mouse") 
      ? event.pageX 
      : event.touches[0].clientX;
  },

  // Clamp a value between min and max
  clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  },

  // Generate random position for fleeing button
  getRandomPosition(maxDistance = 200) {
    const angle = Math.random() * Math.PI * 2;
    return {
      x: Math.cos(angle) * maxDistance,
      y: Math.sin(angle) * maxDistance,
    };
  },

  // Debounce function for performance
  debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  },
};

// =====================
// ENVELOPE FUNCTIONALITY
// =====================
const envelope = {
  init() {
    elements.envelopeContainer.addEventListener("click", this.handleClick);
  },

  handleClick() {
    // Add hidden class for smooth fade out
    elements.envelopeContainer.classList.add("hidden");
    
    // Show letter after fade out
    setTimeout(() => {
      elements.envelopeContainer.style.display = "none";
      elements.letterContainer.classList.add("active");
      
      // Trigger opening animation
      requestAnimationFrame(() => {
        elements.letterWindow.classList.add("open");
      });
    }, 300);
  },
};

// =====================
// NO BUTTON FUNCTIONALITY
// =====================
const noButton = {
  fleeing: false,
  
  init() {
    // Use touchstart for mobile, mouseover for desktop
    if ('ontouchstart' in window) {
      elements.noBtn.addEventListener("touchstart", this.handleFlee.bind(this));
    } else {
      elements.noBtn.addEventListener("mouseover", this.handleFlee.bind(this));
    }
  },

  handleFlee(event) {
    if (this.fleeing) return;
    
    event.preventDefault();
    this.fleeing = true;
    
    const { x, y } = utils.getRandomPosition(150);
    
    elements.noBtn.classList.add("fleeing");
    elements.noBtn.style.transform = `translate(${x}px, ${y}px)`;
    
    // Reset fleeing state after animation
    setTimeout(() => {
      this.fleeing = false;
      elements.noBtn.classList.remove("fleeing");
    }, 300);
  },
};

// =====================
// YES BUTTON FUNCTIONALITY
// =====================
const yesButton = {
  init() {
    elements.yesBtn.addEventListener("click", this.handleClick);
  },

  handleClick() {
    // Update content
    elements.title.textContent = "Хайртай! 💕";
    elements.letterWindow.classList.add("final");
    
    // Hide cat and buttons
    elements.catImg.style.display = "none";
    elements.buttons.classList.add("hidden");
    
    // Show gallery and final text
    setTimeout(() => {
      elements.gallery.classList.add("active");
      elements.finalText.classList.add("active");
      gallery.init();
      music.play();
    }, 300);
  },
};

// =====================
// MUSIC FUNCTIONALITY
// =====================
const music = {
  play() {
    if (!elements.music) return;
    
    elements.music.volume = 0.4;
    
    // Handle autoplay restrictions
    const playPromise = elements.music.play();
    
    if (playPromise !== undefined) {
      playPromise.catch(error => {
        console.log("Autoplay prevented:", error);
        // Show a play button or prompt user to interact
      });
    }
  },
};

// =====================
// GALLERY FUNCTIONALITY
// =====================
const gallery = {
  init() {
    const images = elements.slides.querySelectorAll("img");
    state.totalSlides = images.length;
    
    this.createIndicators();
    this.attachEvents();
    this.updatePosition();
  },

  createIndicators() {
    elements.indicators.innerHTML = "";
    
    for (let i = 0; i < state.totalSlides; i++) {
      const indicator = document.createElement("div");
      indicator.classList.add("indicator");
      if (i === 0) indicator.classList.add("active");
      elements.indicators.appendChild(indicator);
    }
  },

  attachEvents() {
    // Mouse events
    elements.gallery.addEventListener("mousedown", this.dragStart.bind(this));
    elements.gallery.addEventListener("mouseup", this.dragEnd.bind(this));
    elements.gallery.addEventListener("mouseleave", this.dragEnd.bind(this));
    elements.gallery.addEventListener("mousemove", this.drag.bind(this));

    // Touch events
    elements.gallery.addEventListener("touchstart", this.dragStart.bind(this), { passive: true });
    elements.gallery.addEventListener("touchend", this.dragEnd.bind(this));
    elements.gallery.addEventListener("touchmove", this.drag.bind(this), { passive: true });

    // Prevent context menu on long press
    elements.gallery.addEventListener("contextmenu", (e) => e.preventDefault());
  },

  dragStart(event) {
    state.isDragging = true;
    state.startX = utils.getPositionX(event);
    
    elements.slides.classList.add("no-transition");
    
    if (state.animationId) {
      cancelAnimationFrame(state.animationId);
    }
  },

  drag(event) {
    if (!state.isDragging) return;

    const currentPosition = utils.getPositionX(event);
    const diff = currentPosition - state.startX;
    
    state.currentTranslate = state.prevTranslate + diff;
    this.setSliderPosition();
  },

  dragEnd() {
    if (!state.isDragging) return;
    
    state.isDragging = false;
    elements.slides.classList.remove("no-transition");

    const movedBy = state.currentTranslate - state.prevTranslate;
    const threshold = elements.gallery.offsetWidth * 0.2; // 20% threshold

    // Determine direction
    if (movedBy < -threshold && state.currentSlide < state.totalSlides - 1) {
      state.currentSlide++;
    } else if (movedBy > threshold && state.currentSlide > 0) {
      state.currentSlide--;
    }

    this.updatePosition();
  },

  setSliderPosition() {
    elements.slides.style.transform = `translateX(${state.currentTranslate}px)`;
  },

  updatePosition() {
    const galleryWidth = elements.gallery.offsetWidth;
    state.currentTranslate = state.currentSlide * -galleryWidth;
    state.prevTranslate = state.currentTranslate;
    
    elements.slides.style.transform = `translateX(${state.currentTranslate}px)`;
    
    this.updateIndicators();
  },

  updateIndicators() {
    const indicators = elements.indicators.querySelectorAll(".indicator");
    indicators.forEach((indicator, index) => {
      indicator.classList.toggle("active", index === state.currentSlide);
    });
  },

  // Handle window resize
  handleResize: utils.debounce(() => {
    gallery.updatePosition();
  }, 250),
};

// =====================
// INITIALIZATION
// =====================
const app = {
  init() {
    // Initialize all components
    envelope.init();
    noButton.init();
    yesButton.init();
    
    // Handle window resize for gallery
    window.addEventListener("resize", gallery.handleResize);
    
    // Prevent default touch behaviors that might interfere
    document.addEventListener("touchmove", (e) => {
      if (state.isDragging) {
        e.preventDefault();
      }
    }, { passive: false });
  },
};

// Start the app when DOM is ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", app.init);
} else {
  app.init();
}