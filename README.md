# JavaScript Image Viewer Demo

A lightweight, responsive image gallery viewer built with vanilla JavaScript. Includes Cloudinary integration for optimized image delivery.

## Quick Start

No build tools required. Open `index.html` in your browser.

```bash
git clone https://github.com/graeme10142/js-image-viewer-demo.git
cd js-image-viewer-demo
open index.html
```

Or use a local server:

```bash
python -m http.server 8000
# Visit http://localhost:8000
```

## Features

| Feature | Description |
|---------|-------------|
| **Keyboard Navigation** | Arrow keys to navigate, Escape to close fullscreen |
| **Touch Support** | Swipe left/right on mobile devices |
| **Thumbnail Strip** | Click thumbnails to jump to any image |
| **Preloading** | Adjacent images load in background for instant navigation |
| **Smooth Transitions** | Fade effects between images |
| **Responsive** | Adapts to any screen size |
| **Fullscreen Mode** | Click the expand button for immersive viewing |
| **Counter Display** | Shows current position (e.g., "3 / 10") |

## File Structure

```
js-image-viewer-demo/
├── index.html      # Demo page with sample galleries
├── styles.css      # Viewer styling (responsive)
├── viewer.js       # Core viewer logic
└── README.md       # Documentation
```

## Usage

### Basic Initialization

```javascript
const viewer = new ImageViewer('#gallery-container');

viewer.init([
    { src: 'image1.jpg', thumb: 'thumb1.jpg', alt: 'Description' },
    { src: 'image2.jpg', thumb: 'thumb2.jpg', alt: 'Description' }
]);
```

### With Cloudinary URLs

```javascript
const cloudName = 'your-cloud-name';

function cloudinaryUrl(publicId, transforms) {
    return `https://res.cloudinary.com/${cloudName}/image/upload/${transforms}/${publicId}`;
}

viewer.init([
    {
        src: cloudinaryUrl('sample', 'w_1200,q_auto,f_auto'),
        thumb: cloudinaryUrl('sample', 'w_100,h_100,c_thumb,g_auto'),
        alt: 'Sample image'
    }
]);
```

## Cloudinary Transforms

The demo uses these transforms for optimal delivery:

| Transform | Purpose |
|-----------|---------|
| `w_1200,q_auto,f_auto` | Main image: max width, auto quality/format |
| `w_100,h_100,c_thumb,g_auto` | Thumbnails: smart cropped squares |
| `w_800,h_600,c_fit` | Constrained display area |
| `e_sharpen:50` | Crisp display on high-DPI screens |

### Example URLs

```
# Full size with optimization
https://res.cloudinary.com/demo/image/upload/w_1200,q_auto,f_auto/sample.jpg

# Thumbnail with smart crop
https://res.cloudinary.com/demo/image/upload/w_100,h_100,c_thumb,g_auto/sample.jpg

# Face-focused thumbnail (for portraits)
https://res.cloudinary.com/demo/image/upload/w_100,h_100,c_thumb,g_face/sample.jpg
```

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `→` / `ArrowRight` | Next image |
| `←` / `ArrowLeft` | Previous image |
| `Escape` | Exit fullscreen |
| `F` | Toggle fullscreen |
| `Home` | First image |
| `End` | Last image |

## API Methods

```javascript
const viewer = new ImageViewer(selector);

// Navigation
viewer.next()           // Go to next image
viewer.prev()           // Go to previous image
viewer.goTo(index)      // Jump to specific index

// State
viewer.getCurrentIndex()    // Get current position
viewer.getTotal()           // Get total image count

// Display
viewer.enterFullscreen()    // Enter fullscreen mode
viewer.exitFullscreen()     // Exit fullscreen mode
viewer.toggleFullscreen()   // Toggle fullscreen

// Lifecycle
viewer.destroy()            // Clean up event listeners
```

## Customization

### CSS Variables

Override these in your stylesheet:

```css
:root {
    --viewer-bg: #111;
    --viewer-text: #fff;
    --viewer-accent: #667eea;
    --viewer-transition: 0.3s ease;
    --thumb-size: 60px;
    --thumb-gap: 8px;
}
```

### Options

```javascript
const viewer = new ImageViewer('#container', {
    startIndex: 0,          // Initial image
    loop: false,            // Wrap around at ends
    keyboard: true,         // Enable keyboard nav
    touch: true,            // Enable swipe gestures
    preload: 2,             // Images to preload ahead/behind
    transition: 'fade',     // 'fade', 'slide', or 'none'
    transitionDuration: 300 // Milliseconds
});
```

## Browser Support

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

Requires IntersectionObserver for lazy loading (polyfill available for older browsers).

## Performance Tips

1. **Use Cloudinary transforms** to deliver correctly sized images
2. **Set `f_auto`** to serve WebP/AVIF where supported
3. **Preload adjacent images** (built-in, configurable)
4. **Lazy load thumbnails** for large galleries
5. **Use `c_thumb,g_auto`** for consistent thumbnail sizes

## License

MIT — use freely in your projects.

## Resources

- [Cloudinary Image Transformations](https://cloudinary.com/documentation/image_transformations)
- [Cloudinary Responsive Images](https://cloudinary.com/documentation/responsive_images)
- [Sign up for free](https://cloudinary.com/users/register/free)
