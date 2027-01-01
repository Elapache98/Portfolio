// Image Performance Optimizer
class ImageOptimizer {
  constructor() {
    this.observer = null;
    this.init();
  }

  init() {
    // Preload critical images
    this.preloadCriticalImages();
    
    // Setup lazy loading for non-critical images
    this.setupLazyLoading();
    
    // Setup progressive loading
    this.setupProgressiveLoading();
    
    // Add fade-in to existing images
    this.addFadeInToExistingImages();
    const photoRow = document.querySelector('.photo-row');
    // particles.js waits for this, because its startup freezes the page for a moment
    if (photoRow) window.photoRowEntrance = this.revealPhotoRow(photoRow);
  }

  addFadeInToExistingImages() {
    // Add fade-in animation to images that are already loaded
    document.querySelectorAll('img:not([data-src])').forEach(img => {
      // Photo rows (Home and About) have their own entrance, see revealPhotoRow
      if (img.closest('.photo-row')) return;
      
      // Always start invisible for animation
      img.style.opacity = '0';
      img.style.transition = 'opacity 0.6s ease';
      
      if (img.complete && img.naturalHeight !== 0) {
        // Image is already loaded (cached) - animate immediately
        setTimeout(() => {
          img.style.opacity = '1';
          img.classList.add('loaded');
        }, 100); // Slight delay to ensure DOM is ready
      } else {
        // Image is still loading
        img.onload = () => {
          setTimeout(() => {
            img.style.opacity = '1';
            img.classList.add('loaded');
          }, 50);
        };
      }
    });
  }

  // Photo row entrance: wait until the photos on screen are fully decoded, then let them settle in together.
  // The motion itself is in styles.css (.photo-row img).
  // Returns a promise: done once the photos are in, or right away if the row is off screen when the page loads.
  revealPhotoRow(row) {
    const STEP = 60;        // offset between neighbouring photos (ms)
    const FADE = 900;       // matches the opacity transition in styles.css
    const MAX_WAIT = 1500;  // after this, start with whatever is ready
    const photos = Array.from(row.querySelectorAll('img'));
    const ready = new Set();
    let started = false;
    let finish;
    const entrance = new Promise(resolve => { finish = resolve; });
    
    const show = (img, delay) => {
      img.style.transitionDelay = `${delay}ms`;
      img.classList.add('loaded');
    };
    
    const decoded = photos.map(img =>
      (img.decode ? img.decode() : Promise.resolve()).catch(() => {}).then(() => {
        ready.add(img);
        if (started) show(img, 0); // arrived late: comes in on its own
      })
    );
    
    const start = () => {
      const edge = row.getBoundingClientRect().right;
      const onScreen = decoded.filter((_, i) => photos[i].getBoundingClientRect().left < edge);
      
      Promise.race([
        Promise.all(onScreen),
        new Promise(resolve => setTimeout(resolve, MAX_WAIT))
      ]).then(() => requestAnimationFrame(() => {
        started = true;
        photos.filter(img => ready.has(img)).forEach((img, i) => show(img, i * STEP));
        setTimeout(finish, FADE + onScreen.length * STEP);
      }));
    };
    
    if (!('IntersectionObserver' in window)) {
      start();
      return entrance;
    }
    
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) {
        finish();
        return;
      }
      observer.disconnect();
      start();
    }, { threshold: 0.2 });
    observer.observe(row);
    return entrance;
  }

  preloadCriticalImages() {
    // Dynamic preload system - only preload images that exist on current page
    const criticalImages = ['coverimage.webp', 'taskforce.webp', 'Feature Intro Thumbnail.webp', 'Notionme.webp'];
    
    const imagesOnPage = Array.from(document.querySelectorAll('img')).map(img => {
      const src = img.src || img.getAttribute('src') || '';
      return src.split('/').pop();
    });
    
    // Also check data attributes for GIFs and other dynamic images
    const dataImages = Array.from(document.querySelectorAll('[data-gif-src], [data-static-src]')).map(el => {
      const gifSrc = el.getAttribute('data-gif-src');
      const staticSrc = el.getAttribute('data-static-src');
      return [gifSrc, staticSrc].filter(Boolean).map(src => src.split('/').pop());
    }).flat();
    
    const allPageImages = [...new Set([...imagesOnPage, ...dataImages])];
    
    console.log('Image Optimizer - Images found on page:', allPageImages);
    
    criticalImages.forEach(imageName => {
      if (allPageImages.includes(imageName)) {
        const link = document.createElement('link');
        link.rel = 'preload';
        link.as = 'image';
        link.href = imageName;
        document.head.appendChild(link);
        console.log('Image Optimizer - Preloading:', imageName);
      } else {
        console.log('Image Optimizer - Skipping preload (not on page):', imageName);
      }
    });
  }

  setupLazyLoading() {
    // Use Intersection Observer for lazy loading
    if ('IntersectionObserver' in window) {
      this.observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            this.loadImage(entry.target);
            this.observer.unobserve(entry.target);
          }
        });
      }, {
        rootMargin: '50px' // Start loading 50px before image comes into view
      });

      // Observe all images with data-src
      document.querySelectorAll('img[data-src]').forEach(img => {
        this.observer.observe(img);
      });
    }
  }

  loadImage(img) {
    // Set initial loading state
    img.style.opacity = '0';
    img.style.filter = 'blur(2px)';
    img.style.transition = 'opacity 0.6s ease, filter 0.6s ease';
    
    // Create new image to preload
    const imageLoader = new Image();
    
    imageLoader.onload = () => {
      // Image loaded successfully - fade in
      img.src = img.dataset.src;
      
      // Small delay to ensure image is rendered
      setTimeout(() => {
        img.style.opacity = '1';
        img.style.filter = 'none';
        img.classList.add('loaded');
      }, 50);
    };
    
    imageLoader.onerror = () => {
      // Handle error
      img.style.opacity = '0.5';
      img.classList.add('error');
      console.warn('Failed to load image:', img.dataset.src);
    };
    
    // Start loading
    imageLoader.src = img.dataset.src;
  }

  setupProgressiveLoading() {
    // Add fade-in animation for loaded images
    const style = document.createElement('style');
    style.textContent = `
      img {
        transition: opacity 0.6s ease, filter 0.6s ease;
      }
      
      img[data-src] {
        opacity: 0;
        filter: blur(2px);
      }
      
      img.loaded {
        opacity: 1;
        filter: none;
      }
      
      /* Subtle fade-in for all images */
      img:not(.loaded) {
        opacity: 0;
      }
      
      img.error {
        opacity: 0.5;
        filter: grayscale(100%);
      }
      
      /* Skeleton loading effect */
      .image-skeleton {
        background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
        background-size: 200% 100%;
        animation: loading 1.5s infinite;
      }
      
      @keyframes loading {
        0% { background-position: 200% 0; }
        100% { background-position: -200% 0; }
      }
    `;
    document.head.appendChild(style);
  }

  // Method to convert existing images to lazy loading
  convertToLazyLoading() {
    document.querySelectorAll('img:not([data-src])').forEach(img => {
      if (img.src && !img.classList.contains('critical')) {
        img.dataset.src = img.src;
        img.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1"%3E%3C/svg%3E'; // Transparent placeholder
        this.observer?.observe(img);
      }
    });
  }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    new ImageOptimizer();
  });
} else {
  new ImageOptimizer();
} 