/**
 * JavaScript Image Viewer
 * A lightweight, responsive gallery viewer with Cloudinary integration
 */

class ImageViewer {
    constructor(selector, options = {}) {
        this.container = document.querySelector(selector);
        if (!this.container) {
            console.error(`ImageViewer: Container "${selector}" not found`);
            return;
        }

        // Default options
        this.options = {
            startIndex: 0,
            loop: false,
            keyboard: true,
            touch: true,
            preload: 2,
            transition: 'fade',
            transitionDuration: 300,
            onNavigate: null,
            onPreload: null,
            ...options
        };

        // State
        this.images = [];
        this.currentIndex = 0;
        this.isFullscreen = false;
        this.preloadCache = new Set();

        // DOM elements
        this.elements = {
            image: this.container.querySelector('.viewer-image'),
            imageContainer: this.container.querySelector('.image-container'),
            counter: this.container.querySelector('.viewer-counter'),
            caption: this.container.querySelector('.viewer-caption'),
            thumbs: this.container.querySelector('.viewer-thumbs'),
            prevBtn: this.container.querySelector('.nav-btn.prev'),
            nextBtn: this.container.querySelector('.nav-btn.next'),
            fullscreenBtn: this.container.querySelector('.fullscreen-btn')
        };

        // Touch tracking
        this.touchStartX = 0;
        this.touchEndX = 0;

        this.bindEvents();
    }

    /**
     * Initialize the viewer with an array of images
     */
    init(images) {
        this.images = images;
        this.currentIndex = this.options.startIndex;
        this.preloadCache.clear();

        this.render();
        this.renderThumbnails();
        this.preloadAdjacent();
    }

    /**
     * Render the current image
     */
    render() {
        const image = this.images[this.currentIndex];
        if (!image) return;

        const imgEl = this.elements.image;

        // Add loading state
        if (this.elements.imageContainer) {
            this.elements.imageContainer.classList.add('loading');
        }
        imgEl.classList.add('loading');

        // Update source
        imgEl.src = image.src;
        imgEl.alt = image.alt || '';

        // Handle load complete
        imgEl.onload = () => {
            imgEl.classList.remove('loading');
            if (this.elements.imageContainer) {
                this.elements.imageContainer.classList.remove('loading');
            }
        };

        // Update counter
        this.updateCounter();

        // Update caption
        if (this.elements.caption) {
            this.elements.caption.textContent = image.alt || '';
        }

        // Update thumbnail selection
        this.updateThumbnailSelection();

        // Update button states
        this.updateButtonStates();

        // Callback
        if (this.options.onNavigate) {
            this.options.onNavigate(this.currentIndex);
        }
    }

    /**
     * Update the image counter display
     */
    updateCounter() {
        if (this.elements.counter) {
            this.elements.counter.textContent = `${this.currentIndex + 1} / ${this.images.length}`;
        }
    }

    /**
     * Update navigation button states
     */
    updateButtonStates() {
        if (!this.options.loop) {
            if (this.elements.prevBtn) {
                this.elements.prevBtn.disabled = this.currentIndex === 0;
            }
            if (this.elements.nextBtn) {
                this.elements.nextBtn.disabled = this.currentIndex === this.images.length - 1;
            }
        }
    }

    /**
     * Render thumbnail strip
     */
    renderThumbnails() {
        if (!this.elements.thumbs) return;

        this.elements.thumbs.innerHTML = '';

        this.images.forEach((image, index) => {
            const thumb = document.createElement('img');
            thumb.className = 'thumb';
            thumb.src = image.thumb || image.src;
            thumb.alt = image.alt || `Image ${index + 1}`;
            thumb.dataset.index = index;

            if (index === this.currentIndex) {
                thumb.classList.add('active');
            }

            thumb.addEventListener('click', () => this.goTo(index));
            this.elements.thumbs.appendChild(thumb);
        });
    }

    /**
     * Update thumbnail selection state
     */
    updateThumbnailSelection() {
        if (!this.elements.thumbs) return;

        const thumbs = this.elements.thumbs.querySelectorAll('.thumb');
        thumbs.forEach((thumb, index) => {
            thumb.classList.toggle('active', index === this.currentIndex);
        });

        // Scroll active thumbnail into view
        const activeThumb = this.elements.thumbs.querySelector('.thumb.active');
        if (activeThumb) {
            activeThumb.scrollIntoView({
                behavior: 'smooth',
                block: 'nearest',
                inline: 'center'
            });
        }
    }

    /**
     * Preload adjacent images
     */
    preloadAdjacent() {
        const indices = [];

        // Collect indices to preload
        for (let i = 1; i <= this.options.preload; i++) {
            if (this.currentIndex + i < this.images.length) {
                indices.push(this.currentIndex + i);
            }
            if (this.currentIndex - i >= 0) {
                indices.push(this.currentIndex - i);
            }
        }

        // Preload each image
        indices.forEach(index => {
            if (!this.preloadCache.has(index)) {
                const img = new Image();
                img.src = this.images[index].src;
                img.onload = () => {
                    this.preloadCache.add(index);
                    if (this.options.onPreload) {
                        this.options.onPreload(index);
                    }
                };
            }
        });
    }

    /**
     * Go to next image
     */
    next() {
        if (this.currentIndex < this.images.length - 1) {
            this.goTo(this.currentIndex + 1);
        } else if (this.options.loop) {
            this.goTo(0);
        }
    }

    /**
     * Go to previous image
     */
    prev() {
        if (this.currentIndex > 0) {
            this.goTo(this.currentIndex - 1);
        } else if (this.options.loop) {
            this.goTo(this.images.length - 1);
        }
    }

    /**
     * Go to specific index
     */
    goTo(index) {
        if (index < 0 || index >= this.images.length) return;
        if (index === this.currentIndex) return;

        this.currentIndex = index;
        this.render();
        this.preloadAdjacent();
    }

    /**
     * Get current index
     */
    getCurrentIndex() {
        return this.currentIndex;
    }

    /**
     * Get total image count
     */
    getTotal() {
        return this.images.length;
    }

    /**
     * Enter fullscreen mode
     */
    enterFullscreen() {
        this.container.classList.add('fullscreen');
        this.isFullscreen = true;
        document.body.style.overflow = 'hidden';
    }

    /**
     * Exit fullscreen mode
     */
    exitFullscreen() {
        this.container.classList.remove('fullscreen');
        this.isFullscreen = false;
        document.body.style.overflow = '';
    }

    /**
     * Toggle fullscreen mode
     */
    toggleFullscreen() {
        if (this.isFullscreen) {
            this.exitFullscreen();
        } else {
            this.enterFullscreen();
        }
    }

    /**
     * Bind event listeners
     */
    bindEvents() {
        // Navigation buttons
        if (this.elements.prevBtn) {
            this.elements.prevBtn.addEventListener('click', () => this.prev());
        }
        if (this.elements.nextBtn) {
            this.elements.nextBtn.addEventListener('click', () => this.next());
        }

        // Fullscreen button
        if (this.elements.fullscreenBtn) {
            this.elements.fullscreenBtn.addEventListener('click', () => this.toggleFullscreen());
        }

        // Keyboard navigation
        if (this.options.keyboard) {
            this.keyHandler = (e) => {
                // Only handle if this viewer is visible
                if (!this.isVisible()) return;

                switch (e.key) {
                    case 'ArrowRight':
                        this.next();
                        e.preventDefault();
                        break;
                    case 'ArrowLeft':
                        this.prev();
                        e.preventDefault();
                        break;
                    case 'Escape':
                        if (this.isFullscreen) {
                            this.exitFullscreen();
                            e.preventDefault();
                        }
                        break;
                    case 'f':
                    case 'F':
                        this.toggleFullscreen();
                        e.preventDefault();
                        break;
                    case 'Home':
                        this.goTo(0);
                        e.preventDefault();
                        break;
                    case 'End':
                        this.goTo(this.images.length - 1);
                        e.preventDefault();
                        break;
                }
            };
            document.addEventListener('keydown', this.keyHandler);
        }

        // Touch swipe
        if (this.options.touch) {
            this.container.addEventListener('touchstart', (e) => {
                this.touchStartX = e.changedTouches[0].screenX;
            }, { passive: true });

            this.container.addEventListener('touchend', (e) => {
                this.touchEndX = e.changedTouches[0].screenX;
                this.handleSwipe();
            }, { passive: true });
        }
    }

    /**
     * Handle touch swipe gesture
     */
    handleSwipe() {
        const diff = this.touchStartX - this.touchEndX;
        const threshold = 50;

        if (Math.abs(diff) < threshold) return;

        if (diff > 0) {
            // Swipe left - next
            this.next();
        } else {
            // Swipe right - previous
            this.prev();
        }
    }

    /**
     * Check if viewer is visible in viewport
     */
    isVisible() {
        const rect = this.container.getBoundingClientRect();
        return (
            rect.top < window.innerHeight &&
            rect.bottom > 0 &&
            rect.left < window.innerWidth &&
            rect.right > 0
        );
    }

    /**
     * Clean up event listeners
     */
    destroy() {
        if (this.keyHandler) {
            document.removeEventListener('keydown', this.keyHandler);
        }
    }
}

// ==========================================
// Utility Functions
// ==========================================

/**
 * Build a Cloudinary URL with transforms
 */
function cloudinaryUrl(cloudName, publicId, transforms = '') {
    const base = `https://res.cloudinary.com/${cloudName}/image/upload`;
    return transforms ? `${base}/${transforms}/${publicId}` : `${base}/${publicId}`;
}

/**
 * Get responsive Cloudinary URL based on container width
 */
function getResponsiveUrl(cloudName, publicId, containerWidth) {
    // Round up to nearest 100 for better cache hits
    const width = Math.ceil(containerWidth / 100) * 100;
    return cloudinaryUrl(cloudName, publicId, `w_${width},q_auto,f_auto`);
}

/**
 * Debounce function for resize handlers
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ImageViewer, cloudinaryUrl, getResponsiveUrl, debounce };
}
