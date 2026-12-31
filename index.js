// The page has its styles by now, so settle it once with transitions off, then allow them (see html:not(.ready) in styles.css)
document.documentElement.offsetHeight;
document.documentElement.classList.add('ready');

// Performance optimizations for smooth scrolling
let ticking = false;
let lastScrollY = 0;
let scrollDirection = 'down';

function optimizeScroll() {
  if (!ticking) {
    requestAnimationFrame(() => {
      // Toolbar slide logic (desktop only)
      const toolbar = document.querySelector('.floating-toolbar');
      if (toolbar && window.innerWidth > 768) { // Desktop only
        const scrollY = window.scrollY || window.pageYOffset || document.documentElement.scrollTop;
        
        // Determine scroll direction
        if (scrollY > lastScrollY) {
          scrollDirection = 'down';
        } else if (scrollY < lastScrollY) {
          scrollDirection = 'up';
        }
        lastScrollY = scrollY;
        
        const fadeStart = 100; // Start sliding after 100px
        const fadeEnd = 300;   // Fully hidden by 300px
        
        // Add smooth transition with custom bezier curve (same as mobile)
        toolbar.style.transition = 'transform 0.4s cubic-bezier(.87, 0, .13, 1)';
        
        if (scrollY <= fadeStart) {
          // Always visible at top
          toolbar.style.transform = 'translateX(-50%) translateY(0)';
        } else if (scrollDirection === 'up') {
          // Slide in when scrolling up
          toolbar.style.transform = 'translateX(-50%) translateY(0)';
        } else if (scrollY >= fadeEnd && scrollDirection === 'down') {
          // Slide out when scrolling down past fadeEnd
          toolbar.style.transform = 'translateX(-50%) translateY(-100px)';
        } else if (scrollDirection === 'down' && scrollY > fadeStart && scrollY < fadeEnd) {
          // Gradual slide when scrolling down between fadeStart and fadeEnd
          const fadeRange = fadeEnd - fadeStart;
          const scrollRange = scrollY - fadeStart;
          const slideAmount = (scrollRange / fadeRange) * -100; // -100px max
          toolbar.style.transform = `translateX(-50%) translateY(${slideAmount}px)`;
        }
      } else if (toolbar && window.innerWidth <= 768) {
        // On mobile, don't interfere with .toolbar-options animations
        // Only clear desktop-specific styles from the main toolbar
        toolbar.style.transition = '';
        // Preserve the centering transform but remove any Y translation
        if (toolbar.style.transform && !toolbar.style.transform.includes('translateX(-50%)')) {
          toolbar.style.transform = 'translateX(-50%)';
        } else if (!toolbar.style.transform) {
          toolbar.style.transform = 'translateX(-50%)';
        }
      }
      
      ticking = false;
    });
    ticking = true;
  }
}

// Throttle scroll events for performance
window.addEventListener('scroll', optimizeScroll, { passive: true });

// Portfolio JavaScript - Debug Test
console.log('🚀 Portfolio JavaScript loaded successfully');
console.log('Current URL:', window.location.href);
console.log('Pathname:', window.location.pathname);

document.addEventListener('DOMContentLoaded', function() {
  // Set dynamic copyright year
  const yearElements = document.querySelectorAll('.current-year');
  const currentYear = new Date().getFullYear();
  yearElements.forEach(el => el.textContent = currentYear);

  const toolbar = document.querySelector('.floating-toolbar');
  const hamburger = toolbar.querySelector('.toolbar-hamburger');
  const options = toolbar.querySelector('.toolbar-options');
  const scrim = document.querySelector('.toolbar-scrim');
  const buttons = options.querySelectorAll('.toolbar-btn');

  // Ensure menu is closed on page load
  if (toolbar) {
    toolbar.classList.remove('open');
  }

  // Close menu before page unload to prevent flash on next page
  window.addEventListener('beforeunload', function() {
    if (toolbar) {
      toolbar.classList.remove('open');
    }
  });

  // Close menu when page becomes visible (for back/forward navigation)
  document.addEventListener('visibilitychange', function() {
    if (!document.hidden && toolbar) {
      toolbar.classList.remove('open');
    }
  });
  const toolbarOptions = document.querySelector('.toolbar-options');

  // Check if this is the user's first visit to the homepage ever
  const hasSeenHomepageAnimation = localStorage.getItem('hasSeenHomepageAnimation');
  const currentPage = window.location.pathname;
  const isHomepage = currentPage === '/' || currentPage === '/index.html' || currentPage.endsWith('index.html') || currentPage === '';
  
  if (isHomepage && !hasSeenHomepageAnimation) {
    // First time visiting homepage - show animation and mark as seen
    toolbar.classList.add('animate-toolbar');
    toolbar.addEventListener('animationend', function() {
      toolbar.classList.remove('animate-toolbar');
    }, { once: true });
    
    // Mark that user has seen the homepage animation
    localStorage.setItem('hasSeenHomepageAnimation', 'true');
  } else {
    // Remove animation class if it was added in HTML
    toolbar.classList.remove('animate-toolbar');
  }
  
  // Store current page for next navigation (keep existing functionality)
  sessionStorage.setItem('lastPage', currentPage);

  // Helper function to close menu with exit animation
  function closeMenuWithAnimation() {
    if (!toolbar.classList.contains('open')) return;
    
    // Add closing class to trigger exit animation
    toolbar.classList.add('closing');
    toolbar.classList.remove('open');
    
    // Remove closing class after animation completes (400ms)
    setTimeout(() => {
      toolbar.classList.remove('closing');
    }, 400);
  }

  // Hamburger menu toggle for mobile
  hamburger.addEventListener('click', function() {
    if (toolbar.classList.contains('open')) {
      closeMenuWithAnimation();
    } else {
      toolbar.classList.remove('closing', 'leaving'); // Clear any pending closing state
      toolbar.classList.add('open');
    }
  });

  // Close menu when a toolbar option is clicked (on mobile)
  buttons.forEach(btn => {
    btn.addEventListener('click', function(event) {
      if (window.innerWidth <= 600) {
        const newTab = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
        const leaving = toolbar.classList.contains('open') && btn.href && !newTab;
        // Let the menu and dimmed background clear before changing page, or they cut out mid-fade and look like a flash
        if (leaving) toolbar.classList.add('leaving');
        closeMenuWithAnimation();
        if (leaving) {
          event.preventDefault();
          setTimeout(() => { window.location.href = btn.href; }, 220);
        }
      }
    });
  });

  // Close menu when scrim is clicked
  if (scrim) {
    scrim.addEventListener('click', function() {
      closeMenuWithAnimation();
    });
  }

  // Set active based on current page (future-proof) - Updated today
  let setByUrl = false;
  const currentPath = window.location.pathname;
  const currentPageFile = currentPath.split('/').pop() || 'index.html';
  
  // Debug logging for Netlify
  console.log('Current path:', currentPath);
  console.log('Current page file:', currentPageFile);
  console.log('Available buttons:', buttons.length);
  console.log('Is bertie page check:', currentPath.includes('bertie-sidekick'));
  
  // Clear all active states first
  buttons.forEach(btn => btn.classList.remove('active'));
  
  buttons.forEach(btn => {
    const href = btn.getAttribute('href');
    console.log('Checking button with href:', href);
    console.log('Button text:', btn.textContent.trim());
    
    if (href && href !== '#') {
      // Handle both .html files and clean URLs (Netlify style)
      const cleanHref = href.replace('.html', ''); // Remove .html extension
      const cleanPath = currentPath.replace('.html', ''); // Remove .html from current path
      
      const isMatch = currentPageFile === href || 
                     (currentPageFile === '' && href === 'index.html') ||
                     (currentPageFile === 'index.html' && href === 'index.html') ||
                     currentPath.endsWith('/' + href) ||
                     (currentPath === '/' && href === 'index.html') ||
                     // Netlify clean URL matching
                     currentPath === '/' + cleanHref ||
                     currentPath === cleanHref ||
                     (currentPath === '/' && cleanHref === 'index') ||
                     false; // Removed - now handled in consolidated logic below
      

      
      if (isMatch) {
        console.log('Setting active button:', href);
        btn.classList.add('active');
        setByUrl = true;
      }
    }
  });
  
  // Special case: explore.html should show Work as active
  const isExplorePage = currentPageFile === 'explore.html' || 
                       currentPageFile === 'explore' ||
                       currentPath.includes('explore') ||
                       currentPath.endsWith('/explore.html') || 
                       currentPath === '/explore' || 
                       currentPath.endsWith('/explore') ||
                       window.location.href.includes('explore');
  
  // Also check for bertie-sidekick pages
  const isBertiePage = currentPageFile === 'bertie-sidekick.html' || 
                      currentPageFile === 'bertie-sidekick' || 
                      currentPath.includes('bertie-sidekick') ||
                      currentPath.endsWith('/bertie-sidekick.html') || 
                      currentPath === '/bertie-sidekick' || 
                      currentPath.endsWith('/bertie-sidekick') ||
                      window.location.href.includes('bertie-sidekick');
  
  // Also check for ai-notifications pages
  const isAiNotificationsPage = currentPageFile === 'ai-notifications.html' || 
                      currentPageFile === 'ai-notifications' || 
                      currentPath.includes('ai-notifications') ||
                      currentPath.endsWith('/ai-notifications.html') || 
                      currentPath === '/ai-notifications' || 
                      currentPath.endsWith('/ai-notifications') ||
                      window.location.href.includes('ai-notifications');
  // Also check for advanced-search pages
  const isAdvancedSearchPage = currentPageFile === 'advanced-search.html' || 
                      currentPageFile === 'advanced-search' || 
                      currentPath.includes('advanced-search') || 
                      currentPath.endsWith('/advanced-search.html') || 
                      currentPath === '/advanced-search' || 
                      currentPath.endsWith('/advanced-search') || 
                      window.location.href.includes('advanced-search');
  const isDailyBriefPage = currentPageFile === 'daily-brief.html' ||
                      currentPageFile === 'daily-brief' ||
                      currentPath.includes('daily-brief') ||
                      currentPath.endsWith('/daily-brief.html') ||
                      currentPath === '/daily-brief' ||
                      currentPath.endsWith('/daily-brief') ||
                      window.location.href.includes('daily-brief');
  
  if (!setByUrl && (isExplorePage || isBertiePage || isAiNotificationsPage || isAdvancedSearchPage || isDailyBriefPage)) {
    console.log('Setting work as active for special page:', { isExplorePage, isBertiePage, isAiNotificationsPage, isAdvancedSearchPage, isDailyBriefPage, currentPath, currentPageFile });
    buttons.forEach(btn => {
      const btnHref = btn.getAttribute('href');
      console.log('Checking special page button:', btnHref);
      if (btnHref === 'work.html' || btnHref === '/work' || btnHref === '/work.html') {
      btn.classList.add('active');
        console.log('Setting active button for special page:', btnHref);
      setByUrl = true;
    }
  });
  }
  
  // If no match, default to first (Home)
  if (!setByUrl && buttons.length > 0) {
    console.log('No match found, defaulting to Home');
    buttons[0].classList.add('active');
  }

  buttons.forEach(btn => {
    btn.addEventListener('click', function(e) {
      buttons.forEach(b => b.classList.remove('active'));
      this.classList.add('active');
    });
  });

  // Delegate click to ::before using a transparent div
  if (toolbarOptions) {
    toolbarOptions.addEventListener('click', function(e) {
      // Check if click is in the top 24px (where the handle is)
      if (e.target === toolbarOptions && e.offsetY < 24 && window.innerWidth <= 600) {
        closeMenuWithAnimation();
      }
    });
  }

  document.addEventListener('click', function(e) {
    const toolbar = document.querySelector('.floating-toolbar');
    const menu = document.querySelector('.toolbar-options');
    const hamburger = document.querySelector('.toolbar-hamburger');
    if (
      toolbar.classList.contains('open') &&
      !menu.contains(e.target) &&
      !hamburger.contains(e.target)
    ) {
      closeMenuWithAnimation();
    }
  });

  document.getElementById('githubBtn').addEventListener('click', function() {
    window.open('https://github.com/Elapache98', '_blank', 'noopener');
  });

  // Make floating logo clickable to go home
  const floatingLogo = document.querySelector('.floating-logo');
  if (floatingLogo) {
    floatingLogo.style.cursor = 'pointer';
    floatingLogo.addEventListener('click', function(e) {
      if (e.target.closest('.amadeus-prompt')) return;
      // Detect environment and use appropriate URL
      const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
      const homeUrl = isLocalhost ? 'index.html' : '/';
      window.location.href = homeUrl;
    });
  }

  // Lightbox logic — coverflow gallery
  const lightbox = document.getElementById('lightbox');
  const lightboxTrack = document.getElementById('lightbox-track');
  const lightboxCoverflow = document.getElementById('lightbox-coverflow');
  const lightboxDesc = document.getElementById('lightbox-desc');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');
  
  const isCaseStudyLightbox =
    isExplorePage || isBertiePage || isAiNotificationsPage || isAdvancedSearchPage || isDailyBriefPage;
  
  let images;
  if (isCaseStudyLightbox) {
    images = Array.from(document.querySelectorAll('.image-item img, .content-image img')).filter(img => 
      !img.classList.contains('logo-image') && 
      !img.classList.contains('slider-image')
    );
  } else {
    images = Array.from(document.querySelectorAll('.photo-row img'));
  }
  
  let currentIndex = 0;
  let coverButtons = [];

  function getCaption(img) {
    if (isCaseStudyLightbox) {
      const imageItem = img.closest('.image-item');
      const caption = imageItem ? imageItem.querySelector('.image-caption') : null;
      return caption ? caption.textContent : img.alt;
    }
    return img.alt;
  }

  function buildCovers() {
    if (!lightboxTrack) return;
    lightboxTrack.innerHTML = '';
    coverButtons = images.map((img, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'lightbox-cover';
      btn.setAttribute('aria-label', img.alt || `Image ${i + 1}`);
      const clone = document.createElement('img');
      clone.src = img.currentSrc || img.src;
      clone.alt = '';
      clone.draggable = false;
      btn.appendChild(clone);
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (i === currentIndex) return;
        showLightbox(i);
      });
      lightboxTrack.appendChild(btn);
      return btn;
    });
  }

  function layoutCovers() {
    if (!coverButtons.length) return;
    const isMobile = window.matchMedia('(max-width: 768px)').matches;
    const spacing = isMobile ? 150 : 240;
    const rotate = isMobile ? 36 : 46;
    const depth = isMobile ? 90 : 140;

    coverButtons.forEach((el, i) => {
      const offset = i - currentIndex;
      const abs = Math.abs(offset);

      el.classList.toggle('is-active', offset === 0);
      el.classList.toggle('is-near', abs === 1);
      el.classList.toggle('is-distant', abs > 1);

      if (abs > 4) {
        el.style.visibility = 'hidden';
        el.style.pointerEvents = 'none';
        el.style.opacity = '0';
        el.style.filter = 'saturate(0.55) blur(6px)';
        return;
      }
      
      el.style.visibility = 'visible';
      el.style.pointerEvents = offset === 0 ? 'none' : 'auto';
      const x = offset * spacing;
      const ry = offset === 0 ? 0 : offset < 0 ? rotate : -rotate;
      const z = -abs * depth;
      const scale = offset === 0 ? 1 : Math.max(0.68, 1 - abs * 0.12);
      // Keep an explicit blur() value even when sharp — `filter: none` drops
      // sibling blurs in some browsers when wrapping back to the first slide.
      const opacity = offset === 0 ? 1 : Math.max(0.12, 1 - abs * 0.42);
      const blur = offset === 0 ? 0 : abs === 1 ? 3.5 : 6;
      const saturate = offset === 0 ? 1 : 0.55;

      el.style.zIndex = String(30 - abs);
      el.style.opacity = String(opacity);
      el.style.filter = `saturate(${saturate}) blur(${blur}px)`;
      el.style.transform =
        `translate(-50%, -50%) translateX(${x}px) translateZ(${z}px) rotateY(${ry}deg) scale(${scale})`;
    });
  }

  function showLightbox(index) {
    if (!images.length || !lightbox) return;
    currentIndex = ((index % images.length) + images.length) % images.length;
    const img = images[currentIndex];
    if (!img) return;

    if (!coverButtons.length) buildCovers();

    lightboxDesc.textContent = getCaption(img) || '';
    lightbox.classList.remove('closing');
    lightbox.style.display = 'flex';
    document.body.style.overflow = 'hidden';
    layoutCovers();

    // Bottom-sheet slide-up on mobile (matches thoughts / toolbar)
    requestAnimationFrame(() => {
      void lightbox.offsetWidth;
      lightbox.classList.add('active');
    });

    lightbox.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.style.display === 'none') return;

    const isMobile = window.matchMedia('(max-width: 768px)').matches;
    if (!document.querySelector('.thought-modal.active')) {
      document.body.style.overflow = '';
    }

    if (isMobile && lightbox.classList.contains('active')) {
      lightbox.classList.add('closing');
      lightbox.classList.remove('active');
      setTimeout(() => {
    lightbox.style.display = 'none';
        lightbox.classList.remove('closing');
        lightboxDesc.textContent = '';
      }, 400);
      return;
    }

    lightbox.classList.remove('active', 'closing');
    lightbox.style.display = 'none';
    lightboxDesc.textContent = '';
  }

  function showPrev() {
    showLightbox(currentIndex - 1);
  }

  function showNext() {
    showLightbox(currentIndex + 1);
  }

  // Lets pages with dynamically inserted images (e.g. thought drawers) reuse the gallery.
  window.openLightboxGallery = function(list, index) {
    if (!lightbox || !lightboxTrack || !list || !list.length) return;
    images = Array.from(list);
    coverButtons = [];
    buildCovers();
    showLightbox(index || 0);
  };

  if (lightbox && lightboxTrack) {
    if (images.length) buildCovers();

    images.forEach((img, idx) => {
      img.style.cursor = 'pointer';
      img.addEventListener('click', function(e) {
        const isMobile = window.innerWidth <= 768;
        const isInteractiveGif = img.classList.contains('gif-interactive');
        if (isMobile && isInteractiveGif) return;
        e.preventDefault();
        showLightbox(idx);
      });
    });

    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    if (lightboxPrev) lightboxPrev.addEventListener('click', function(e) { e.stopPropagation(); showPrev(); });
    if (lightboxNext) lightboxNext.addEventListener('click', function(e) { e.stopPropagation(); showNext(); });

  lightbox.addEventListener('click', function(e) {
      // Close only when clicking the scrim outside the modal
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', function(e) {
      if (lightbox.style.display !== 'flex') return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') showPrev();
      if (e.key === 'ArrowRight') showNext();
    });

    // Drag / swipe on coverflow
    let startX = 0;
    let dragging = false;
    if (lightboxCoverflow) {
      lightboxCoverflow.addEventListener('pointerdown', (e) => {
        if (e.target.closest('#lightbox-close, #lightbox-prev, #lightbox-next')) return;
        dragging = true;
        startX = e.clientX;
        lightboxCoverflow.setPointerCapture(e.pointerId);
      });
      lightboxCoverflow.addEventListener('pointerup', (e) => {
        if (!dragging) return;
        dragging = false;
        const dx = e.clientX - startX;
        if (Math.abs(dx) > 40) {
          if (dx < 0) showNext();
          else showPrev();
        }
      });
    }

    window.addEventListener('resize', () => {
      if (lightbox.style.display === 'flex') layoutCovers();
    });
  }
  document.getElementById('mailBtn').addEventListener('click', function() {
      window.open('mailto:adeobayomi@gmail.com', '_blank', 'noopener');
    });

  document.getElementById('linkedinBtn').addEventListener('click', function() {
    window.open('https://www.linkedin.com/in/ade98', '_blank', 'noopener');
  });

  // "View Select Works" button navigation
  const viewWorksBtn = document.getElementById('actionButton');
  if (viewWorksBtn) {
    viewWorksBtn.addEventListener('click', function() {
      // Detect environment and use appropriate URL
      const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
      const workUrl = isLocalhost ? 'work.html' : '/work';
      window.location.href = workUrl;
    });
  }

  // GIF Performance Optimizations
  // Smooth image loading for lazy-loaded images
  function initSmoothImageLoading() {
    const lazyImages = document.querySelectorAll('img[loading="lazy"]');
    
    lazyImages.forEach(img => {
      // Skip if already handled by GIF loading logic
      if (img.closest('.gif-container')) return;
      
      // Photo rows fade in one by one (cascadePhotoRow in image-optimizer.js)
      if (img.closest('.photo-row')) return;
      
      // Skip preloaded images (they should load immediately)
      // Dynamic preload system - only preload images that exist on current page
  function preloadCriticalImages() {
    const criticalImages = ['Feature Intro Thumbnail.webp', 'taskforce.webp', 'coverimage.webp', 'Notionme.webp', 'Preview.webp'];
    const imagesOnPage = Array.from(document.querySelectorAll('img')).map(img => {
      // Extract filename from src (handle both relative and absolute paths)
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
    
    console.log('Images found on page:', allPageImages);
    
    criticalImages.forEach(imageName => {
      if (allPageImages.includes(imageName)) {
        const link = document.createElement('link');
        link.rel = 'preload';
        link.as = 'image';
        link.href = imageName;
        document.head.appendChild(link);
        console.log('Preloading:', imageName);
      } else {
        console.log('Skipping preload (not on page):', imageName);
      }
    });
  }
  
  // Run preload logic
  preloadCriticalImages();
  
  const preloadedImages = ['Feature Intro Thumbnail.webp', 'taskforce.webp', 'coverimage.webp', 'Notionme.webp', 'Preview.webp'];
      if (preloadedImages.some(preloadedImg => img.src.includes(preloadedImg))) {
        img.classList.add('loaded');
        return;
      }
      
      if (img.complete && img.naturalHeight !== 0) {
        // Image already loaded (cached)
        img.classList.add('loaded');
      } else {
        // Add load event listener
        img.addEventListener('load', function() {
          this.classList.add('loaded');
        });
        
        // Handle error case
        img.addEventListener('error', function() {
          this.classList.add('loaded'); // Show even if error
        });
      }
    });
  }

  // Photo row entrance animations for mobile (only on article pages)
  function initPhotoRowAnimations() {
    // Skip animations on home/about pages - images appear instantly
    const isArticlePage = document.body.classList.contains('article-page');
    if (!isArticlePage) return;
    
    const photoRows = document.querySelectorAll('.photo-row');
    
    if (photoRows.length === 0) return;
    
    // Check if mobile on load and resize
    function handlePhotoRowAnimations() {
      const isMobile = window.innerWidth <= 768;
      
      photoRows.forEach(row => {
        if (isMobile) {
          // Reset for mobile animation
          if (!row.classList.contains('in-view')) {
            row.style.opacity = '0';
            row.style.transform = 'translateY(30px)';
          }
        } else {
          // Remove mobile styles for desktop
          row.style.opacity = '';
          row.style.transform = '';
          row.classList.remove('in-view');
        }
      });
      
      if (!isMobile) return;
    }
    
    // Initial setup
    handlePhotoRowAnimations();
    
    // Only run observer on mobile
    if (window.innerWidth <= 768) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            console.log('Photo row entering view:', entry.target);
            entry.target.classList.add('in-view');
            observer.unobserve(entry.target); // Only animate once
          }
        });
      }, {
        threshold: 0.05, // More sensitive
        rootMargin: '100px 0px -20px 0px' // Start earlier, end later
      });
      
      photoRows.forEach(row => {
        observer.observe(row);
        // Immediate show if already in viewport
        const rect = row.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) {
          setTimeout(() => {
            row.classList.add('in-view');
          }, 100);
        }
      });
    }
    
    // Handle resize events
    window.addEventListener('resize', handlePhotoRowAnimations);
  }

    // Universal image animations (only on article/work pages)
  function initImageAnimations() {
    // Skip animations on home/about/thoughts pages - images appear instantly
    const isArticlePage = document.body.classList.contains('article-page');
    const isWorkPage = document.body.classList.contains('work-page');
    
    if (!isArticlePage && !isWorkPage) return;
    
    const imageElements = document.querySelectorAll('.image-item, .content-image, .photo-row');
    
    if (imageElements.length === 0) return;

    // Mobile-optimized intersection observer
    const isMobile = window.innerWidth <= 768 || /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

    // Work page: continuous scale animation that toggles on scroll
    if (isWorkPage) {
      const projectCards = document.querySelectorAll('.project-content');
      
      // Project tabs filtering
      const projectTabs = document.querySelectorAll('.project-tab');
      
      projectTabs.forEach(tab => {
        tab.addEventListener('click', function() {
          const filter = this.dataset.filter;
          
          // Update active tab
          projectTabs.forEach(t => t.classList.remove('active'));
          this.classList.add('active');
          
          // Filter projects
          projectCards.forEach(card => {
            const category = card.dataset.category;
            
            if (filter === 'all' || category === filter) {
              card.classList.remove('hidden');
            } else {
              card.classList.add('hidden');
            }
          });
        });
      });
      
      const scaleObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
          } else {
            entry.target.classList.remove('in-view');
          }
        });
      }, {
        threshold: 0.3,
        rootMargin: '-10% 0px -10% 0px'
      });
      
      projectCards.forEach(card => {
        scaleObserver.observe(card);
      });
      
      // For non-project elements on work page, use standard fade animation
      const otherElements = document.querySelectorAll('.content-image, .photo-row');
      otherElements.forEach(element => {
        if (!element.classList.contains('preloaded')) {
          const rect = element.getBoundingClientRect();
          const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
          if (rect.top < viewportHeight && rect.bottom > 0) {
            element.classList.add('in-view');
          }
        }
      });
      
      return;
    }
    
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          // Add slight delay on mobile for better performance
          const delay = isMobile ? 50 : 0;
          setTimeout(() => {
          entry.target.classList.add('in-view');
          }, delay);
          observer.unobserve(entry.target); // Stop observing once animated
        }
      });
    }, {
      threshold: isMobile ? 0.05 : 0.1,
      rootMargin: isMobile ? '100px 0px 0px 0px' : '50px 0px -10% 0px'
    });

    imageElements.forEach(element => {
      // Skip preloaded images (they show immediately without animation)
      if (element.classList.contains('preloaded') || 
          element.closest('.preloaded')) {
        return;
      }
      
      // Check if element is already visible on page load
      const rect = element.getBoundingClientRect();
      const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
      const isVisible = rect.top < viewportHeight && rect.bottom > 0;
      
      if (isVisible) {
        // Add a small delay for visible elements to ensure smooth animation
        // Longer delay on mobile for better performance
        let delay = isMobile ? 200 : 100;
        
        setTimeout(() => {
          element.classList.add('in-view');
        }, delay);
      } else {
        // Use intersection observer for elements that need scrolling
        observer.observe(element);
      }
    });
    
    // Fallback for mobile browsers with intersection observer issues
    if (isMobile) {
      let ticking = false;
      
      function checkVisibility() {
        const elements = document.querySelectorAll('.image-item:not(.in-view), .content-image:not(.in-view), .photo-row:not(.in-view)');
        
        elements.forEach(element => {
          if (element.classList.contains('preloaded') || element.closest('.preloaded')) {
            return;
          }
          
          const rect = element.getBoundingClientRect();
          const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
          
          if (rect.top < viewportHeight * 0.9 && rect.bottom > 0) {
            element.classList.add('in-view');
          }
        });
        
        ticking = false;
      }
      
      function onScroll() {
        if (!ticking) {
          requestAnimationFrame(checkVisibility);
          ticking = true;
        }
      }
      
      // Add scroll listener as fallback
      window.addEventListener('scroll', onScroll, { passive: true });
      
      // Initial check after a delay
      setTimeout(checkVisibility, 300);
    }
  }

  function optimizeGifs() {
    const gifs = document.querySelectorAll('.gif-container img, img.gif-interactive, img[data-gif-src]');
    
    // Check if we're on mobile - if so, skip GIF optimizations entirely for work.html
    const isMobile = window.innerWidth <= 768 || /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    const isWorkPage = window.location.pathname.includes('work.html');
    
    // Skip all GIF processing on mobile work page since we use static images
    if (isMobile && isWorkPage) {
      console.log('Mobile work page detected - skipping all GIF optimizations, using static images only');
      return;
    }
    
    gifs.forEach(gif => {
      // Always add loading="lazy" if not already present
      if (!gif.hasAttribute('loading')) {
        gif.setAttribute('loading', 'lazy');
      }
      
      // Handle loading state for work page GIFs
      const container = gif.closest('.gif-container');
      const loader = container ? container.querySelector('.gif-loader') : null;
      
      if (container && loader) {
        // Function to hide loader and show GIF
        const showGif = () => {
          loader.style.display = 'none';
          gif.classList.remove('gif-loading');
          gif.classList.add('gif-loaded');
        };
        
        // Check if GIF is already loaded (cached)
        if (gif.complete && gif.naturalHeight !== 0) {
          showGif();
        } else {
          // Show loader initially
          gif.style.opacity = '0';
          
          // Handle load event
          gif.addEventListener('load', showGif);
          
          // Handle error event
          gif.addEventListener('error', function() {
            loader.style.display = 'none';
            gif.style.opacity = '1'; // Show even if error
          });
        }
      }
      
      // Skip viewport-based pausing on mobile to avoid responsive issues
      if (isMobile) {
        console.log('Mobile detected - skipping GIF viewport optimization for responsive compatibility');
        return;
      }
      
      // Pause GIF when not in viewport (desktop only)
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          const gif = entry.target;
          
          if (entry.isIntersecting) {
            // GIF is visible - ensure it's playing
            if (gif.dataset.originalSrc && gif.src !== gif.dataset.originalSrc) {
              gif.src = gif.dataset.originalSrc;
            }
          } else {
            // GIF is not visible - replace with static image to save resources
            if (!gif.dataset.originalSrc) {
              gif.dataset.originalSrc = gif.src;
            }
            // Create a canvas to capture first frame
            createStaticFrame(gif);
          }
        });
      }, {
        rootMargin: '50px' // Start loading 50px before entering viewport
      });
      
      observer.observe(gif);
    });
  }
  
  function createStaticFrame(gif) {
    // Create a canvas to capture the first frame
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    // Wait for GIF to load if not already loaded
    if (gif.complete) {
      captureFrame(gif, canvas, ctx);
    } else {
      gif.addEventListener('load', () => captureFrame(gif, canvas, ctx), { once: true });
    }
  }
  
  function captureFrame(gif, canvas, ctx) {
    canvas.width = gif.naturalWidth || gif.width;
    canvas.height = gif.naturalHeight || gif.height;
    
    try {
      ctx.drawImage(gif, 0, 0);
      const staticSrc = canvas.toDataURL('image/jpeg', 0.8);
      
      // Create a new image element for the static version
      const staticImg = new Image();
      staticImg.onload = function() {
        // Copy all CSS classes and attributes from original GIF
        staticImg.className = gif.className;
        staticImg.style.cssText = gif.style.cssText;
        staticImg.setAttribute('loading', 'lazy');
        
        // Store both versions
        gif.dataset.staticSrc = staticSrc;
      };
      staticImg.src = staticSrc;
      
      // Only replace with static version when out of viewport
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (!entry.isIntersecting && gif.dataset.originalSrc && gif.dataset.staticSrc) {
            // Maintain all styling when switching to static
            const currentStyle = gif.style.cssText;
            gif.src = gif.dataset.staticSrc;
            gif.style.cssText = currentStyle;
          }
        });
      });
      observer.observe(gif);
    } catch (e) {
      // If canvas fails (CORS issues), just use lazy loading
      console.log('Could not create static frame for GIF, using lazy loading only');
    }
  }
  
  // Interactive GIF functionality
  function initInteractiveGifs() {
    const interactiveGifs = document.querySelectorAll('.gif-interactive');
    const isMobile = window.innerWidth <= 768;
    const isWorkPage = window.location.pathname.includes('work.html');
    
    // Skip interactive GIF processing on mobile work page since we use static images
    if (isMobile && isWorkPage) {
      console.log('Mobile work page detected - skipping interactive GIF processing, using static images only');
      return;
    }
    
    interactiveGifs.forEach(gif => {
      const gifSrc = gif.getAttribute('data-gif-src');
      const staticSrc = gif.getAttribute('data-static-src');
      const playIndicator = gif.parentElement.querySelector('.gif-play-indicator');
      
      // Start with static image if available
      if (staticSrc) {
        gif.src = staticSrc;
      }
      
      let isPlaying = false;
      
      // Store initial height to prevent jumping
      let containerHeight = null;
      
      function playGif() {
        if (!isPlaying && gifSrc) {
          // Store container height before switching to prevent jumping
          if (!containerHeight) {
            containerHeight = gif.offsetHeight;
            gif.style.height = containerHeight + 'px';
          }
          gif.src = gifSrc;
          if (playIndicator) playIndicator.style.display = 'none';
          isPlaying = true;
        }
      }
      
      function pauseGif() {
        if (isPlaying && staticSrc) {
          gif.src = staticSrc;
          if (playIndicator) playIndicator.style.display = 'block';
          isPlaying = false;
        }
      }
      
      if (isMobile) {
        // Mobile: click to play/pause
        gif.parentElement.addEventListener('click', () => {
          if (isPlaying) {
            pauseGif();
          } else {
            playGif();
          }
        });
      } else {
        // Desktop: hover to play
        gif.parentElement.addEventListener('mouseenter', playGif);
        gif.parentElement.addEventListener('mouseleave', pauseGif);
      }
    });
  }
  
  // Image slider functionality
  function initImageSliders() {
    const sliders = document.querySelectorAll('.image-slider');
    
    sliders.forEach(slider => {
      const handle = slider.querySelector('.slider-handle');
      const afterImage = slider.querySelector('.slider-after');
      const beforeImage = slider.querySelector('.slider-before');
      
      // Debug logging for mobile
      console.log('Initializing slider:', slider);
      console.log('Handle found:', !!handle);
      console.log('After image found:', !!afterImage);
      console.log('Before image found:', !!beforeImage);
      
      if (!handle || !afterImage || !beforeImage) {
        console.error('Missing slider elements');
        return;
      }
      
      // Ensure slider handle height matches image after load
      function adjustSliderHeight() {
        const containerHeight = slider.getBoundingClientRect().height;
        if (containerHeight > 0) {
          handle.style.height = containerHeight + 'px';
        }
      }
      
      // Adjust height after images load
      beforeImage.addEventListener('load', adjustSliderHeight);
      afterImage.addEventListener('load', adjustSliderHeight);
      
      // Also adjust on window resize
      window.addEventListener('resize', adjustSliderHeight);
      
      // Initial adjustment
      if (beforeImage.complete && afterImage.complete) {
        adjustSliderHeight();
      }
      
      let isDragging = false;
      
             function updateSlider(x) {
         const rect = slider.getBoundingClientRect();
         const percentage = Math.max(0, Math.min(100, ((x - rect.left) / rect.width) * 100));
         
         handle.style.left = percentage + '%';
         afterImage.style.clipPath = `polygon(${percentage}% 0%, 100% 0%, 100% 100%, ${percentage}% 100%)`;
         
         // Debug logging
         console.log('Slider percentage:', percentage);
         console.log('Clip path:', `polygon(${percentage}% 0%, 100% 0%, 100% 100%, ${percentage}% 100%)`);
       }
      
      function startDrag(e) {
        isDragging = true;
        slider.style.cursor = 'grabbing';
        e.preventDefault();
      }
      
      function stopDrag() {
        isDragging = false;
        slider.style.cursor = 'grab';
      }
      
      function handleMove(e) {
        if (!isDragging) return;
        
        const clientX = e.type.includes('touch') ? e.touches[0].clientX : e.clientX;
        updateSlider(clientX);
      }
      
      // Mouse events
      handle.addEventListener('mousedown', startDrag);
      slider.addEventListener('mousedown', (e) => {
        startDrag(e);
        const clientX = e.clientX;
        updateSlider(clientX);
      });
      
      document.addEventListener('mousemove', handleMove);
      document.addEventListener('mouseup', stopDrag);
      
      // Touch events for mobile - optimized for responsiveness
      handle.addEventListener('touchstart', (e) => {
        e.preventDefault(); // Prevent scroll
        startDrag(e);
      }, { passive: false });
      
      slider.addEventListener('touchstart', (e) => {
        e.preventDefault(); // Prevent scroll
        startDrag(e);
        const clientX = e.touches[0].clientX;
        updateSlider(clientX);
      }, { passive: false });
      
      document.addEventListener('touchmove', (e) => {
        if (isDragging) {
          e.preventDefault(); // Only prevent default when dragging
          handleMove(e);
        }
      }, { passive: false });
      
      document.addEventListener('touchend', (e) => {
        if (isDragging) {
          e.preventDefault();
          stopDrag();
        }
      }, { passive: false });
    });
  }

  // Mobile GIF visibility observer - pause GIFs when out of view
  function initMobileGifVisibilityObserver() {
    const isMobile = window.innerWidth <= 768;
    
    if (!isMobile) return; // Only run on mobile
    
    const interactiveGifs = document.querySelectorAll('.gif-interactive');
    
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        const gif = entry.target;
        const gifSrc = gif.getAttribute('data-gif-src');
        const staticSrc = gif.getAttribute('data-static-src');
        const playIndicator = gif.parentElement.querySelector('.gif-play-indicator');
        
        // If GIF goes out of view and is currently playing (detected by comparing src)
        if (!entry.isIntersecting && staticSrc) {
          // Check if currently showing the GIF (not the static preview)
          const isCurrentlyPlayingGif = Boolean(gifSrc) && gif.src.includes(gifSrc);
          
          if (isCurrentlyPlayingGif) {
            // Return to preview image
            gif.src = staticSrc;
            if (playIndicator) playIndicator.style.display = 'block';
            
            console.log('GIF paused - out of view:', gif.alt || 'Unnamed GIF');
          }
        }
      });
    }, {
      threshold: 0.1, // Trigger when 10% or less is visible
      rootMargin: '-20px' // Add some buffer but not too much
    });
    
    interactiveGifs.forEach(gif => {
      observer.observe(gif);
    });
  }

  // Initialize GIF optimizations when page loads
  optimizeGifs();
  
  // Initialize interactive GIFs
  initInteractiveGifs();
  
  // Initialize mobile GIF visibility observer
  initMobileGifVisibilityObserver();
  
  // Reinitialize mobile GIF observer on resize
  let resizeTimeout;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
      initMobileGifVisibilityObserver();
    }, 250);
  });
  
  // Initialize image sliders after images load
  if (document.readyState === 'loading') {
    window.addEventListener('load', initImageSliders);
  } else {
    initImageSliders();
  }
  
  // Initialize smooth image loading
  initSmoothImageLoading();
  
  // Initialize photo row animations for mobile
  // initPhotoRowAnimations(); // Replaced by universal image animations
  
  // Initialize image animations on all pages
  initImageAnimations();
  
  // Ensure preloaded images are immediately visible
  const preloadedImages = document.querySelectorAll('img.preloaded, img[src*="Feature Intro Thumbnail"], img[src*="taskforce"], img[src*="coverimage"], img[src*="Notionme"], img[src*="Preview"]');
  preloadedImages.forEach(img => {
    img.style.opacity = '1';
    img.style.transform = 'none';
    img.classList.add('loaded');
  });
  
  // Re-run optimization if new GIFs are added dynamically
  const gifObserver = new MutationObserver(() => {
    optimizeGifs();
  });
  
  gifObserver.observe(document.body, {
    childList: true,
    subtree: true
  });

  // Table of Contents Scroll Spy for explore.html, bertie-sidekick.html, ai-notifications.html, and advanced-search.html
  if (window.location.pathname.includes('explore') || window.location.pathname.includes('bertie-sidekick') || window.location.pathname.includes('ai-notifications') || window.location.pathname.includes('advanced-search') || window.location.pathname.includes('daily-brief')) {
    const tocLinks = document.querySelectorAll('.toc-link');
    const sections = document.querySelectorAll('[id]'); // All elements with IDs
    
    // Filter sections to only those referenced in TOC
    const tocSections = Array.from(sections).filter(section => {
      return Array.from(tocLinks).some(link => 
        link.getAttribute('href') === '#' + section.id
      );
    });

    if (tocLinks.length > 0 && tocSections.length > 0) {
      console.log('TOC Scroll Spy initialized with', tocSections.length, 'sections');
      
      let currentActiveId = '';
      
      // Create intersection observer for TOC sections
      const tocObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            // Section is coming into view
            const sectionId = entry.target.id;
            
            // Only update if this is different from current active
            if (sectionId !== currentActiveId) {
              currentActiveId = sectionId;
              
              // Update TOC links
              tocLinks.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === '#' + sectionId) {
                  link.classList.add('active');
                }
              });
            }
          }
        });
      }, {
        threshold: 0.2, // Trigger when 20% of section is visible
        rootMargin: '-200px 0px -60% 0px' // Only trigger when section is well into view
      });
      
      // Observe all TOC sections
      tocSections.forEach(section => {
        tocObserver.observe(section);
      });
    }
  }

  // Welcome message fade-out (all devices)
    const welcomeMessage = document.querySelector('.welcome-message');
    if (welcomeMessage) {
      setTimeout(() => {
        welcomeMessage.classList.add('fade-out');
        // Remove from DOM after animation completes
        setTimeout(() => {
          welcomeMessage.remove();
        }, 500);
      }, 5000);
  }

  // Amadeus case-study summary prompt (halfway down the page)
  (function initAmadeusSummary() {
    const page = (window.location.pathname.split('/').pop() || '').replace('.html', '');
    const summaries = {
      explore: {
        hook: "Halfway in, and the story’s just getting good. Want the version you’d tell someone in the elevator?",
        html: `
          <p><span class="summary-lead">Summary:</span> In the <a class="summary-cite" href="#introduction">introduction</a>, younger readers were leaving long-form as AI changed how people take in news, so Forbes needed a homepage that met that shift instead of waiting on the usual roadmap. The <a class="summary-cite" href="#challenge">challenge</a> that followed was a brief from the Chief Product Officer: a small team, a rethink of information consumption, and a homepage that represented it.</p>
          <p><span class="summary-lead">Call out:</span> That homepage became Explore. After a silent beta on April 1, 2025, the <a class="summary-cite" href="#results">results</a> were 10k users in four months, 90+ seconds on the page, and a showing at the Global Strategy Meeting. The <a class="summary-cite" href="#solution">solution</a> that held them was snackable delivery, digests that respect a reader’s time, and Reader Reactions, a tool to know what others thought about a piece. Engagement peaked at about 4× when compared to the legacy homepage, with users spending on average 2+ minutes on page.</p>
          <p><span class="summary-lead">Why this matters:</span> What those numbers left behind is in the <a class="summary-cite" href="#lessons">lessons</a>: not a new coat of paint, but a contract with the reader to respect their time. Explore no longer stands alone, yet pieces of it moved into core Forbes products.</p>
        `
      },
      'bertie-sidekick': {
        hook: "SEO, writers, and a sidekick named Sidekick. Want the short version before the last chapter?",
        html: `
          <p><span class="summary-lead">Summary:</span> In the <a class="summary-cite" href="#introduction">introduction</a>, search was getting harder as AI overviews crowded the results, so Forbes needed a higher SEO baseline on every story, not only the ones a small team could audit by hand. The <a class="summary-cite" href="#challenge">problem</a> was that Bertie already had an assistant, and only about 29% of writers opened it, because the features didn’t match the work. The <a class="summary-cite" href="#challenge">hypothesis</a> was that a tool fitted to that work would lift rankings, pageviews, and revenue without an SEO review on every story.</p>
          <p><span class="summary-lead">Call out:</span> That bet is what the <a class="summary-cite" href="#results">results</a> measured. A month after the October 2024 launch, adoption went from 29% to 54% and mostly held as the writer base grew, and Forbes later posted its best comScore ranking and visitation in over a year. Getting there meant the <a class="summary-cite" href="#ideation">ideation</a> had to drop an inline toggle and a popup, both visible and both a threat to focus, so the <a class="summary-cite" href="#solution">solution</a> kept the signal quiet: an SEO Boost beside the editor, checked on the writer’s own time, with headline variations instead of “what’s wrong” and no fix.</p>
          <p><span class="summary-lead">Why this matters:</span> The <a class="summary-cite" href="#lessons">lessons</a> from that quiet signal were that workflow UX changes behavior when guidance is felt, not forced, which is also why this first project earned Adé the “Salvador Dalí of product design” title.</p>
        `
      },
      'advanced-search': {
        hook: "Custom lists, Mongo queries, and a lot of waiting on engineering. Want me to skip you to the point?",
        html: `
          <p><span class="summary-lead">Summary:</span> In the <a class="summary-cite" href="#introduction">introduction</a>, Forbes lists, from 30 Under 30 down to narrower list rankings, depend on reporters and a database. The <a class="summary-cite" href="#problem">problem</a> was that a custom list still meant waiting on an engineer to write the query, which is <a class="summary-cite" href="#why">why</a> the goal was to let editors build those lists themselves inside FUEL, so iteration wasn’t stuck behind engineering.</p>
          <p><span class="summary-lead">Call out:</span> That goal shaped the <a class="summary-cite" href="#solution">solution</a>: a query that reads like finishing a sentence, with criteria and conditions in plain language, the way HubSpot’s IF/THEN builder does. That is <a class="summary-cite" href="#hmw">how we framed it</a>, an editor composing a list without having to learn SQL or the inner workings of a database.</p>
          <p><span class="summary-lead">Why this matters:</span> It shipped in April 2026, and its use has since grown from finding new custom list cohorts to also retargeting listees for go-to-market efforts. The <a class="summary-cite" href="#lessons">lessons</a> come back to what that framing set out to do: less engineering dependency, more editorial autonomy, shorter loops, and a reminder to ask before designing on an engineering-led effort.</p>
        `
      },
      'ai-notifications': {
        hook: "Most Forbes readers arrive, read one story, and leave. Want the short version of how we tried to change that?",
        html: `
          <p><span class="summary-lead">Summary:</span> In the <a class="summary-cite" href="#introduction">introduction</a>, we learn the largest share of Forbes' audience is anonymous: they land from search or social, read the one story that brought them, and leave. This is <a class="summary-cite" href="#why">why</a>, without a registered relationship, Forbes was leaving retention and revenue on the table, and readers had little reason to come back.</p>
          <p><span class="summary-lead">Call out:</span> That missing reason to come back is what the <a class="summary-cite" href="#results">results</a> measured. Three months after launch, 10.14% of those anonymous visitors became registered members, about 7.5k people, and notifications beat the other acquisition channels by 2.07%. The <a class="summary-cite" href="#solution">solution</a> behind that return had to grow the audience without cheapening the edit, so the useful parts of notifications sat behind a free account, with an upgrade moment tied to how people were already using the freemium tier.</p>
          <p><span class="summary-lead">Why this matters:</span> The <a class="summary-cite" href="#lessons">lessons</a> from sitting between editorial and product, and from that account wall, were to know what kind of product you have and design the ask to match it. Here, a simple wall on a useful feature was enough to move those signups.</p>
        `
      }
    };

    const summary = summaries[page];
    const logo = document.querySelector('.floating-logo');
    if (!summary || !logo || !document.querySelector('.article-layout')) return;

    const modal = document.createElement('div');
    modal.id = 'summaryModal';
    modal.className = 'thought-modal summary-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'Case study summary');
    modal.innerHTML = `
      <div class="thought-modal-content">
        <div class="summary-resize" role="separator" aria-orientation="vertical" aria-label="Drag to resize summary" title="Drag to resize"></div>
        <button type="button" class="close-thought-btn" aria-label="Close summary">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path opacity="0.4" d="M12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2ZM3.5 12C3.5 7.30558 7.30558 3.5 12 3.5C16.6944 3.5 20.5 7.30558 20.5 12C20.5 16.6944 16.6944 20.5 12 20.5C7.30558 20.5 3.5 16.6944 3.5 12Z" fill="#947b57"/>
            <path d="M8.55811 11.25C8.14389 11.25 7.80811 11.5858 7.80811 12C7.80811 12.4142 8.14389 12.75 8.55811 12.75H15.4418C15.856 12.75 16.1918 12.4142 16.1918 12C16.1918 11.5858 15.856 11.25 15.4418 11.25H8.55811Z" fill="#947b57"/>
          </svg>
        </button>
        <img class="summary-kicker" src="Notionme.webp" alt="Adé Obayomi">
        <div class="summary-body"></div>
      </div>
    `;
    modal.querySelector('.summary-body').innerHTML = summary.html;
    document.body.appendChild(modal);

    let splitPlayed = false;
    let splitBtn = null;
    let dismissBtn = null;
    let summaryWidth = 0;
    let pingCtx = null;
    let pingPlayed = false;

    function playPing() {
      if (pingPlayed) return;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!pingCtx) pingCtx = new AudioCtx();
      pingCtx.resume();
      pingPlayed = true;
      const now = pingCtx.currentTime;
      const osc = pingCtx.createOscillator();
      const gain = pingCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.08, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);
      osc.connect(gain);
      gain.connect(pingCtx.destination);
      osc.start(now);
      osc.stop(now + 0.52);
    }

    function playMitosis(btn, travel, finalWidth, finalRadius) {
      const rect = logo.getBoundingClientRect();
      const size = rect.width;
      const chip = 32;
      const chipTop = rect.top + (size - chip) / 2;
      btn.style.top = rect.top + 'px';
      btn.style.left = rect.left + 'px';
      btn.style.width = size + 'px';
      btn.style.height = size + 'px';
      btn.style.padding = '0';
      btn.style.borderRadius = '50%';
      btn.style.backgroundColor = 'rgba(255, 255, 255, 0.55)';
      btn.style.color = 'transparent';

      const anim = btn.animate([
        {
          transform: 'translateX(0) scale(1)',
          width: size + 'px',
          height: size + 'px',
          top: rect.top + 'px',
          borderRadius: '50%',
          backgroundColor: 'rgba(255, 255, 255, 0.55)'
        },
        {
          transform: 'translateX(' + (travel * 0.45) + 'px) scale(0.84)',
          width: size + 'px',
          height: size + 'px',
          top: rect.top + 'px',
          borderRadius: '50%',
          backgroundColor: 'rgba(255, 255, 255, 0.82)',
          offset: 0.42
        },
        {
          transform: 'translateX(' + travel + 'px) scale(1)',
          width: finalWidth + 'px',
          height: chip + 'px',
          top: chipTop + 'px',
          borderRadius: finalRadius,
          backgroundColor: 'rgba(255, 255, 255, 0.22)'
        }
      ], {
        duration: 860,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'forwards'
      });

      anim.onfinish = () => {
        const settled = logo.getBoundingClientRect();
        btn.getAnimations().forEach((item) => item.cancel());
        btn.style.top = (settled.top + (settled.height - chip) / 2) + 'px';
        btn.style.left = settled.left + 'px';
        btn.style.width = finalWidth + 'px';
        btn.style.height = chip + 'px';
        btn.style.transform = 'translateX(' + travel + 'px)';
        btn.style.borderRadius = finalRadius;
        btn.style.padding = finalRadius === '50%' ? '0' : '0 12px';
        btn.style.backgroundColor = '';
        btn.style.color = 'transparent';
        btn.classList.add('is-settled');
        placeSettled();
        btn.classList.add('is-ping');
        btn.addEventListener('animationend', () => btn.classList.remove('is-ping'), { once: true });
        playPing();
        const label = btn.animate(
          [{ color: 'transparent' }, { color: '#333333' }],
          { duration: 320, easing: 'ease', fill: 'forwards' }
        );
        label.onfinish = () => {
          btn.style.color = '';
          label.cancel();
        };
      };
    }

    function placeSettled() {
      const rect = logo.getBoundingClientRect();
      const chip = 32;
      const top = rect.top + (rect.height - chip) / 2;
      if (splitBtn && splitBtn.classList.contains('is-settled')) {
        splitBtn.style.top = top + 'px';
        splitBtn.style.left = rect.left + 'px';
        splitBtn.style.transform = 'translateX(' + (rect.width + 16) + 'px)';
      }
      if (dismissBtn && dismissBtn.classList.contains('is-settled') && splitBtn) {
        const width = splitBtn.classList.contains('is-settled')
          ? splitBtn.getBoundingClientRect().width
          : summaryWidth;
        const travel = rect.width + 16 + width + 8;
        dismissBtn.style.top = top + 'px';
        dismissBtn.style.left = rect.left + 'px';
        dismissBtn.style.transform = 'translateX(' + travel + 'px)';
      }
    }

    function dismissPrompt() {
      if (splitBtn) splitBtn.remove();
      if (dismissBtn) dismissBtn.remove();
      splitBtn = null;
      dismissBtn = null;
    }

    function playDismiss(summaryWidthArg) {
      if (!splitBtn || dismissBtn) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'amadeus-split amadeus-dismiss';
      btn.setAttribute('aria-label', 'Dismiss summary');
      btn.innerHTML = '<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 2l8 8M10 2L2 10" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>';
      btn.classList.add('is-settled');
      btn.style.width = '32px';
      btn.style.height = '32px';
      btn.style.padding = '0';
      btn.style.borderRadius = '50%';
      btn.style.opacity = '0';
      document.body.appendChild(btn);
      dismissBtn = btn;
      if (typeof summaryWidthArg === 'number') summaryWidth = summaryWidthArg;
      placeSettled();
      const fade = btn.animate(
        [{ opacity: 0 }, { opacity: 1 }],
        { duration: 280, easing: 'ease', fill: 'forwards' }
      );
      fade.onfinish = () => {
        btn.style.opacity = '1';
        fade.cancel();
      };
      btn.addEventListener('click', dismissPrompt);
    }

    function playSplit() {
      if (splitPlayed) return;
      splitPlayed = true;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'amadeus-split';
      btn.textContent = 'Read Summary';
      document.body.appendChild(btn);
      splitBtn = btn;

      summaryWidth = btn.getBoundingClientRect().width;
      const finalWidth = summaryWidth;
      const rect = logo.getBoundingClientRect();
      playMitosis(btn, rect.width + 16, finalWidth, '50px');
      btn.addEventListener('click', openSummary);
      playDismiss(finalWidth);
    }

    function openSummary() {
      const content = modal.querySelector('.thought-modal-content');
      content.scrollTop = 0;
      modal.classList.remove('closing');
      modal.classList.add('active');
      document.body.style.overflow = 'hidden';
    }

    function closeSummary() {
      const content = modal.querySelector('.thought-modal-content');
      if (splitBtn) splitBtn.classList.add('is-quiet');
      if (dismissBtn) dismissBtn.classList.add('is-quiet');
      modal.classList.add('closing');
      content.style.transition = 'transform 0.4s cubic-bezier(.87, 0, .13, 1)';
      modal.classList.remove('active');
      document.body.style.overflow = '';
      setTimeout(() => {
        modal.classList.remove('closing');
        content.style.transition = '';
      }, 500);
    }

    function onScroll() {
      const article = document.querySelector('.article-layout');
      if (!article || getComputedStyle(article).display === 'none' || article.getBoundingClientRect().height < 400) return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (max <= 0) return;
      if (window.scrollY / max >= 0.2) playSplit();
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', placeSettled);
    onScroll();
    setTimeout(onScroll, 0);
    setTimeout(onScroll, 400);

    const summaryPanel = modal.querySelector('.thought-modal-content');
    const summaryResize = modal.querySelector('.summary-resize');
    let summaryBaseWidth = 0;

    summaryResize.addEventListener('pointerdown', (e) => {
      if (window.innerWidth < 769) return;
      e.preventDefault();
      if (!summaryBaseWidth) summaryBaseWidth = summaryPanel.getBoundingClientRect().width;
      const startX = e.clientX;
      const startWidth = summaryPanel.getBoundingClientRect().width;
      const minWidth = summaryBaseWidth * 0.75;
      modal.classList.add('is-resizing');
      summaryResize.setPointerCapture(e.pointerId);

      function onMove(ev) {
        const next = startWidth + (ev.clientX - startX);
        const width = Math.min(summaryBaseWidth, Math.max(minWidth, next));
        summaryPanel.style.width = width + 'px';
        summaryPanel.style.maxWidth = width + 'px';
      }

      function onUp() {
        modal.classList.remove('is-resizing');
        summaryResize.removeEventListener('pointermove', onMove);
        summaryResize.removeEventListener('pointerup', onUp);
        summaryResize.removeEventListener('pointercancel', onUp);
      }

      summaryResize.addEventListener('pointermove', onMove);
      summaryResize.addEventListener('pointerup', onUp);
      summaryResize.addEventListener('pointercancel', onUp);
    });

    modal.querySelector('.close-thought-btn').addEventListener('click', closeSummary);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeSummary();
    });

    modal.querySelectorAll('.summary-cite').forEach((link) => {
      link.addEventListener('click', (e) => {
        const id = link.getAttribute('href').slice(1);
        const target = document.getElementById(id);
        if (!target) return;
        e.preventDefault();
        document.body.style.overflow = '';
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        target.classList.add('summary-target');
        setTimeout(() => target.classList.remove('summary-target'), 1600);
      });
    });
  })();

  function playCaseStudyEnterAnimation() {
    const body = document.body;
    if (!body.classList.contains('article-page')) return;
    body.classList.remove('awaiting-password');
    body.classList.remove('case-study-enter');
    body.style.animation = 'none';
    void body.offsetWidth;
    body.style.animation = '';
    body.classList.add('case-study-enter');
  }

  function revealProtectedCaseStudy(passwordGate, articleContent, passwordError) {
    if (passwordGate) passwordGate.style.display = 'none';
    if (articleContent) articleContent.style.display = 'flex';
    if (passwordError) passwordError.style.display = 'none';
    document.body.classList.remove('password-gate-active');
    playCaseStudyEnterAnimation();
  }

  // Password gate functionality for explore.html
  if (window.location.pathname.endsWith('explore.html') || 
      window.location.pathname.endsWith('/explore.html') || 
      window.location.pathname === '/explore' || 
      window.location.pathname.endsWith('/explore')) {
    
    console.log('🔐 Password gate logic started for explore.html');
    console.log('Current pathname:', window.location.pathname);
    
    const passwordForm = document.getElementById('password-form');
    const passwordInput = document.getElementById('password-input');
    const passwordError = document.getElementById('password-error');
    const passwordGate = document.getElementById('password-gate');
    const articleContent = document.getElementById('article-content');
    
    console.log('Elements found:', {
      passwordForm: !!passwordForm,
      passwordInput: !!passwordInput,
      passwordError: !!passwordError,
      passwordGate: !!passwordGate,
      articleContent: !!articleContent
    });
    
    // Development bypass - auto-unlock on localhost
    const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    
    if (isLocalhost) {
      console.log('Development mode detected - bypassing password gate');
      revealProtectedCaseStudy(passwordGate, articleContent);
      return; // Skip the rest of the password logic
    }
    
    // Check for existing valid session (90 minutes = 5400000 milliseconds)
    const SESSION_DURATION = 90 * 60 * 1000; // 90 minutes in milliseconds
    const sessionData = localStorage.getItem('portfolioAuthSession');
    
    console.log('Checking for existing session (explore.html)...', sessionData);
    
    if (sessionData) {
      try {
        const { timestamp, authenticated } = JSON.parse(sessionData);
        const now = Date.now();
        const timeElapsed = now - timestamp;
        const minutesElapsed = Math.floor(timeElapsed / (1000 * 60));
        
        console.log(`Session found. Minutes elapsed: ${minutesElapsed}/90. Authenticated: ${authenticated}`);
        
        if (authenticated && (now - timestamp) < SESSION_DURATION) {
          console.log('Valid session found - bypassing password gate');
          revealProtectedCaseStudy(passwordGate, articleContent);
          return; // Skip password gate
        } else {
          console.log('Session expired, removing...');
          // Session expired, remove it
          localStorage.removeItem('portfolioAuthSession');
        }
      } catch (e) {
        console.log('Error parsing session data:', e);
        // Invalid session data, remove it
        localStorage.removeItem('portfolioAuthSession');
      }
    } else {
      console.log('No existing session found');
    }
    
    // Add body class to prevent scrolling while password gate is visible
    document.body.classList.add('password-gate-active');
    
    // Set the correct password here
    const _0x1a2b=atob('YWRlMTk5OA==');
    
          console.log('Auth gate init');
    
    // Always show password gate on fresh visits (no persistence)
    // Password gate is visible by default, content is hidden
    
    if (passwordForm && passwordInput) {
      console.log('Password form elements found');
      
      // Handle mobile keyboard hiding on form submission
      passwordInput.addEventListener('blur', function() {
        // Reset viewport when keyboard hides
        setTimeout(() => {
          window.scrollTo(0, 0);
        }, 300);
      });
      
      // Handle form submission
      passwordForm.addEventListener('submit', function(e) {
        e.preventDefault();
        console.log('Form submitted');
        
        // Hide mobile keyboard immediately
        passwordInput.blur();
        
        const enteredPassword = passwordInput.value.trim();
        console.log('Entered password length:', enteredPassword.length);
        
        if (enteredPassword === _0x1a2b) {
          console.log('Auth OK');
          
          // Store authentication session with timestamp
          const sessionData = {
            timestamp: Date.now(),
            authenticated: true
          };
          localStorage.setItem('portfolioAuthSession', JSON.stringify(sessionData));
          
          // Reset scroll position to top for mobile compatibility
          window.scrollTo(0, 0);
          document.documentElement.scrollTop = 0;
          document.body.scrollTop = 0;
          
          // Force viewport reset for mobile keyboards
          if (window.visualViewport) {
            window.visualViewport.addEventListener('resize', () => {
              window.scrollTo(0, 0);
            }, { once: true });
          }
          
          // Correct password - grant access for this session only
          revealProtectedCaseStudy(passwordGate, articleContent, passwordError);
          
          // Additional scroll reset after content loads
          setTimeout(() => {
            window.scrollTo(0, 0);
            document.documentElement.scrollTop = 0;
            document.body.scrollTop = 0;
          }, 100);
        } else {
          console.log('Auth fail');
          // Wrong password - show error
          passwordError.style.display = 'block';
          passwordInput.value = '';
          
          // Add shake animation to the modal
          const modal = document.querySelector('.password-modal');
          if (modal) {
          modal.style.animation = 'shake 0.5s ease-in-out';
          setTimeout(() => {
            modal.style.animation = '';
          }, 500);
          }
          
          // Re-focus after a short delay (mobile-friendly)
          setTimeout(() => {
            passwordInput.focus();
          }, 100);
        }
      });
      
      // Handle mobile keyboard "Go" button and Enter key
      passwordInput.addEventListener('keydown', function(e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          passwordForm.dispatchEvent(new Event('submit'));
        }
      });
      
      // Password visibility toggle
      const passwordToggle = document.getElementById('password-toggle');
      if (passwordToggle) {
        passwordToggle.addEventListener('click', function() {
          const toggleText = this.querySelector('.password-toggle-text');
          const toggleIcon = this.querySelector('.password-toggle-icon');
          
          if (passwordInput.type === 'password') {
            // Show password - hide icon, show "Hide" text
            passwordInput.type = 'text';
            toggleIcon.style.display = 'none';
            toggleText.style.display = 'inline';
            toggleText.textContent = 'Hide';
          } else {
            // Hide password - show icon, hide text
            passwordInput.type = 'password';
            toggleIcon.style.display = 'inline';
            toggleText.style.display = 'none';
          }
        });
      }
      
            // Email copy functionality
      const emailCopyBtn = document.getElementById('email-copy-btn');
      const emailAddress = document.querySelector('.email-address');
      
      if (emailCopyBtn && emailAddress) {
        emailCopyBtn.addEventListener('click', function() {
          const copyIcon = this.querySelector('.copy-icon');
          const copySuccessIcon = this.querySelector('.copy-success-icon');
          const email = emailAddress.textContent;
          
          // Copy to clipboard
          navigator.clipboard.writeText(email).then(() => {
            // Show success feedback - scale out copy icon, scale in checkmark
            copyIcon.style.opacity = '0';
            copyIcon.style.transform = 'scale(0.8)';
            copySuccessIcon.style.opacity = '1';
            copySuccessIcon.style.transform = 'scale(1)';
            
            // Play swoosh sound
            typingFeedback.init();
            typingFeedback.playSwoosh();
            
            // Reset after 5 seconds
            setTimeout(() => {
              copyIcon.style.opacity = '1';
              copyIcon.style.transform = 'scale(1)';
              copySuccessIcon.style.opacity = '0';
              copySuccessIcon.style.transform = 'scale(0.8)';
            }, 5000);
          }).catch(err => {
            // Fallback for older browsers
            console.log('Clipboard API failed, using fallback');
            
            // Create temporary input element
            const tempInput = document.createElement('input');
            tempInput.value = email;
            document.body.appendChild(tempInput);
            tempInput.select();
            document.execCommand('copy');
            document.body.removeChild(tempInput);
            
            // Show success feedback
            copyIcon.style.opacity = '0';
            copyIcon.style.transform = 'scale(0.8)';
            copySuccessIcon.style.opacity = '1';
            copySuccessIcon.style.transform = 'scale(1)';
            
            // Play swoosh sound
            typingFeedback.init();
            typingFeedback.playSwoosh();
            
            setTimeout(() => {
              copyIcon.style.opacity = '1';
              copyIcon.style.transform = 'scale(1)';
              copySuccessIcon.style.opacity = '0';
              copySuccessIcon.style.transform = 'scale(0.8)';
            }, 5000);
          });
        });
      }
      
      // Focus on password input when page loads (with delay for mobile)
      setTimeout(() => {
        passwordInput.focus();
      }, 300);
    } else {
      console.log('Password form elements not found');
    }
  }

  // Password gate functionality for bertie-sidekick.html
  if (window.location.pathname.endsWith('bertie-sidekick.html') || 
      window.location.pathname.endsWith('/bertie-sidekick.html') || 
      window.location.pathname === '/bertie-sidekick' || 
      window.location.pathname.endsWith('/bertie-sidekick')) {
    
    console.log('🔐 Password gate logic started for bertie-sidekick.html');
    console.log('Current pathname:', window.location.pathname);
    
    const passwordForm = document.getElementById('password-form');
    const passwordInput = document.getElementById('password-input');
    const passwordError = document.getElementById('password-error');
    const passwordGate = document.getElementById('password-gate');
    const articleContent = document.getElementById('article-content');
    
    console.log('Elements found:', {
      passwordForm: !!passwordForm,
      passwordInput: !!passwordInput,
      passwordError: !!passwordError,
      passwordGate: !!passwordGate,
      articleContent: !!articleContent
    });
    
    // Development bypass - auto-unlock on localhost
    const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    
    if (isLocalhost) {
      console.log('Development mode detected - bypassing password gate');
      revealProtectedCaseStudy(passwordGate, articleContent);
      return; // Skip the rest of the password logic
    }
    
    // Check for existing valid session (90 minutes = 5400000 milliseconds)
    const SESSION_DURATION = 90 * 60 * 1000; // 90 minutes in milliseconds
    const sessionData = localStorage.getItem('portfolioAuthSession');
    
    console.log('Checking for existing session (bertie-sidekick.html)...', sessionData);
    
    if (sessionData) {
      try {
        const { timestamp, authenticated } = JSON.parse(sessionData);
        const now = Date.now();
        const timeElapsed = now - timestamp;
        const minutesElapsed = Math.floor(timeElapsed / (1000 * 60));
        
        console.log(`Session found. Minutes elapsed: ${minutesElapsed}/90. Authenticated: ${authenticated}`);
        
        if (authenticated && (now - timestamp) < SESSION_DURATION) {
          console.log('Valid session found - bypassing password gate');
          revealProtectedCaseStudy(passwordGate, articleContent);
          return; // Skip password gate
        } else {
          console.log('Session expired, removing...');
          // Session expired, remove it
          localStorage.removeItem('portfolioAuthSession');
        }
      } catch (e) {
        console.log('Error parsing session data:', e);
        // Invalid session data, remove it
        localStorage.removeItem('portfolioAuthSession');
      }
    } else {
      console.log('No existing session found');
    }
    
    // Add body class to prevent scrolling while password gate is visible
    document.body.classList.add('password-gate-active');
    
    // Set the correct password here
    const _0x2c3d=atob('YWRlMTk5OA==');
    
          console.log('Auth gate init');
    
    // Always show password gate on fresh visits (no persistence)
    // Password gate is visible by default, content is hidden
    
    if (passwordForm && passwordInput) {
      console.log('Password form elements found');
      
      // Handle mobile keyboard hiding on form submission
      passwordInput.addEventListener('blur', function() {
        // Reset viewport when keyboard hides
        setTimeout(() => {
          window.scrollTo(0, 0);
        }, 300);
      });
      
      // Handle form submission
      passwordForm.addEventListener('submit', function(e) {
        e.preventDefault();
        console.log('Form submitted');
        
        // Hide mobile keyboard immediately
        passwordInput.blur();
        
        const enteredPassword = passwordInput.value.trim();
        console.log('Entered password length:', enteredPassword.length);
        
        if (enteredPassword === _0x2c3d) {
          console.log('Auth OK');
          
          // Store authentication session with timestamp
          const sessionData = {
            timestamp: Date.now(),
            authenticated: true
          };
          localStorage.setItem('portfolioAuthSession', JSON.stringify(sessionData));
          
          // Reset scroll position to top for mobile compatibility
          window.scrollTo(0, 0);
          document.documentElement.scrollTop = 0;
          document.body.scrollTop = 0;
          
          // Force viewport reset for mobile keyboards
          if (window.visualViewport) {
            window.visualViewport.addEventListener('resize', () => {
              window.scrollTo(0, 0);
            }, { once: true });
          }
          
          // Correct password - grant access for this session only
          revealProtectedCaseStudy(passwordGate, articleContent, passwordError);
          
          // Additional scroll reset after content loads
          setTimeout(() => {
            window.scrollTo(0, 0);
            document.documentElement.scrollTop = 0;
            document.body.scrollTop = 0;
          }, 100);
        } else {
          console.log('Auth fail');
          // Wrong password - show error
          passwordError.style.display = 'block';
          passwordInput.value = '';
          
          // Add shake animation to the modal
          const modal = document.querySelector('.password-modal');
          if (modal) {
          modal.style.animation = 'shake 0.5s ease-in-out';
          setTimeout(() => {
            modal.style.animation = '';
          }, 500);
          }
          
          // Re-focus after a short delay (mobile-friendly)
          setTimeout(() => {
            passwordInput.focus();
          }, 100);
        }
      });
      
      // Handle mobile keyboard "Go" button and Enter key
      passwordInput.addEventListener('keydown', function(e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          passwordForm.dispatchEvent(new Event('submit'));
        }
      });
      
      // Password visibility toggle
      const passwordToggle = document.getElementById('password-toggle');
      if (passwordToggle) {
        passwordToggle.addEventListener('click', function() {
          const toggleText = this.querySelector('.password-toggle-text');
          const toggleIcon = this.querySelector('.password-toggle-icon');
          
          if (passwordInput.type === 'password') {
            // Show password - hide icon, show "Hide" text
            passwordInput.type = 'text';
            toggleIcon.style.display = 'none';
            toggleText.style.display = 'inline';
            toggleText.textContent = 'Hide';
          } else {
            // Hide password - show icon, hide text
            passwordInput.type = 'password';
            toggleIcon.style.display = 'inline';
            toggleText.style.display = 'none';
          }
        });
      }
      
            // Email copy functionality
      const emailCopyBtn = document.getElementById('email-copy-btn');
      const emailAddress = document.querySelector('.email-address');
      
      if (emailCopyBtn && emailAddress) {
        emailCopyBtn.addEventListener('click', function() {
          const copyIcon = this.querySelector('.copy-icon');
          const copySuccessIcon = this.querySelector('.copy-success-icon');
          const emailText = emailAddress.textContent.trim();
          
          // Copy to clipboard
          navigator.clipboard.writeText(emailText).then(function() {
            console.log('Email copied to clipboard');
            
            // Show success feedback
            copyIcon.style.opacity = '0';
            copyIcon.style.transform = 'scale(0.8)';
            copySuccessIcon.style.opacity = '1';
            copySuccessIcon.style.transform = 'scale(1)';
            
            // Play swoosh sound
            typingFeedback.init();
            typingFeedback.playSwoosh();
            
            // Reset after 5 seconds
            setTimeout(() => {
              copyIcon.style.opacity = '1';
              copyIcon.style.transform = 'scale(1)';
              copySuccessIcon.style.opacity = '0';
              copySuccessIcon.style.transform = 'scale(0.8)';
            }, 5000);
          });
        });
      }
      
      // Focus on password input when page loads (with delay for mobile)
      setTimeout(() => {
        passwordInput.focus();
      }, 300);
    } else {
      console.log('Password form elements not found');
    }
  }

  // Password gate functionality for ai-notifications.html
  if (window.location.pathname.endsWith('ai-notifications.html') || 
      window.location.pathname.endsWith('/ai-notifications.html') || 
      window.location.pathname === '/ai-notifications' || 
      window.location.pathname.endsWith('/ai-notifications')) {
    
    console.log('🔐 Password gate logic started for ai-notifications.html');
    console.log('Current pathname:', window.location.pathname);
    
    const passwordForm = document.getElementById('password-form');
    const passwordInput = document.getElementById('password-input');
    const passwordError = document.getElementById('password-error');
    const passwordGate = document.getElementById('password-gate');
    const articleContent = document.getElementById('article-content');
    
    console.log('Elements found:', {
      passwordForm: !!passwordForm,
      passwordInput: !!passwordInput,
      passwordError: !!passwordError,
      passwordGate: !!passwordGate,
      articleContent: !!articleContent
    });
    
    // Check if we're on localhost (development)
    const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    
    if (isLocalhost) {
      console.log('Development mode detected - bypassing password gate');
      revealProtectedCaseStudy(passwordGate, articleContent);
      return; // Skip the rest of the password logic
    }
    
    // Check for existing valid session (90 minutes = 5400000 milliseconds)
    const SESSION_DURATION = 90 * 60 * 1000; // 90 minutes in milliseconds
    const sessionData = localStorage.getItem('portfolioAuthSession');
    
    console.log('Checking for existing session (ai-notifications.html)...', sessionData);
    
    if (sessionData) {
      try {
        const { timestamp, authenticated } = JSON.parse(sessionData);
        const now = Date.now();
        const minutesElapsed = Math.floor((now - timestamp) / 60000);
        
        console.log(`Session found. Minutes elapsed: ${minutesElapsed}/90. Authenticated: ${authenticated}`);
        
        if (authenticated && (now - timestamp) < SESSION_DURATION) {
          console.log('Valid session found - bypassing password gate');
          revealProtectedCaseStudy(passwordGate, articleContent);
          return; // Skip password gate
        } else {
          console.log('Session expired, removing...');
          // Session expired, remove it
          localStorage.removeItem('portfolioAuthSession');
        }
      } catch (e) {
        console.log('Error parsing session data, removing...');
        localStorage.removeItem('portfolioAuthSession');
      }
    } else {
      console.log('No existing session found');
    }
    
    // Add body class to prevent scrolling while password gate is visible
    document.body.classList.add('password-gate-active');
    
    // Set the correct password here
    const _0x3e4f=atob('YWRlMTk5OA==');
    
          console.log('Auth gate init');
    
    // Always show password gate on fresh visits (no persistence)
    // Password gate is visible by default, content is hidden
    
    if (passwordForm && passwordInput) {
      console.log('Password form elements found');
      
      // Handle mobile keyboard hiding on form submission
      passwordInput.addEventListener('blur', function() {
        // Reset viewport when keyboard hides
        setTimeout(() => {
          window.scrollTo(0, 0);
        }, 100);
      });
      
      // Handle form submission
      passwordForm.addEventListener('submit', function(e) {
        e.preventDefault();
        console.log('Form submitted');
        
        // Hide mobile keyboard immediately
        passwordInput.blur();
        
        const enteredPassword = passwordInput.value.trim();
        console.log('Entered password length:', enteredPassword.length);
        
        if (enteredPassword === _0x3e4f) {
          console.log('Auth OK');
          
          // Store session authentication with timestamp
          localStorage.setItem('portfolioAuthSession', JSON.stringify({
            timestamp: Date.now(),
            authenticated: true
          }));
          console.log('Session saved');
          
          // Reset viewport scroll on mobile before showing content
          if (window.innerWidth <= 768) {
            window.scrollTo(0, 0);
            document.body.scrollTop = 0;
            document.documentElement.scrollTop = 0;
            
            // Also reset after a small delay
            passwordGate.addEventListener('transitionend', () => {
              window.scrollTo(0, 0);
            }, { once: true });
          }
          
          // Correct password - grant access for this session only
          revealProtectedCaseStudy(passwordGate, articleContent, passwordError);
          
          // Additional scroll reset after content loads
          setTimeout(() => {
            window.scrollTo(0, 0);
            document.body.scrollTop = 0;
            document.documentElement.scrollTop = 0;
          }, 100);
        } else {
          console.log('Auth fail');
          // Wrong password - show error
          passwordError.style.display = 'block';
          passwordInput.value = '';
          
          // Add shake animation to the modal
          const modal = document.querySelector('.password-modal');
          if (modal) {
          modal.style.animation = 'shake 0.5s ease-in-out';
          setTimeout(() => {
            modal.style.animation = '';
          }, 500);
          }
          
          // Re-focus after a short delay (mobile-friendly)
          setTimeout(() => {
            passwordInput.focus();
          }, 100);
        }
      });
      
      // Handle mobile keyboard "Go" button and Enter key
      passwordInput.addEventListener('keydown', function(e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          passwordForm.dispatchEvent(new Event('submit'));
        }
      });
      
      // Password visibility toggle
      const passwordToggle = document.getElementById('password-toggle');
      if (passwordToggle) {
        passwordToggle.addEventListener('click', function() {
          const toggleText = this.querySelector('.password-toggle-text');
          const toggleIcon = this.querySelector('.password-toggle-icon');
          
          if (passwordInput.type === 'password') {
            // Show password - hide icon, show "Hide" text
            passwordInput.type = 'text';
            toggleIcon.style.display = 'none';
            toggleText.style.display = 'inline';
            toggleText.textContent = 'Hide';
          } else {
            // Hide password - show icon, hide text
            passwordInput.type = 'password';
            toggleIcon.style.display = 'inline';
            toggleText.style.display = 'none';
          }
        });
      }
      
      // Email copy functionality
      const emailCopyBtn = document.getElementById('email-copy-btn');
      if (emailCopyBtn) {
        emailCopyBtn.addEventListener('click', async function() {
          try {
            await navigator.clipboard.writeText('adeobayomi@gmail.com');
            
            // Show success state
            const copyIcon = this.querySelector('.copy-icon');
            const successIcon = this.querySelector('.copy-success-icon');
            
            if (copyIcon && successIcon) {
              // Show success feedback - scale out copy icon, scale in checkmark
              copyIcon.style.opacity = '0';
              copyIcon.style.transform = 'scale(0.8)';
              successIcon.style.opacity = '1';
              successIcon.style.transform = 'scale(1)';
              
              // Play swoosh sound
              typingFeedback.init();
              typingFeedback.playSwoosh();
              
              // Reset after 2 seconds
              setTimeout(() => {
                copyIcon.style.opacity = '1';
                copyIcon.style.transform = 'scale(1)';
                successIcon.style.opacity = '0';
                successIcon.style.transform = 'scale(0.8)';
              }, 2000);
            }
          } catch (err) {
            console.error('Failed to copy email:', err);
          }
        });
      }
      
      // Focus on password input when page loads (with delay for mobile)
      setTimeout(() => {
        passwordInput.focus();
      }, 300);
    } else {
      console.log('Password form elements not found');
    }
  }

  // Password gate functionality for advanced-search.html
  if (window.location.pathname.endsWith('advanced-search.html') || 
      window.location.pathname.endsWith('/advanced-search.html') || 
      window.location.pathname === '/advanced-search' || 
      window.location.pathname.endsWith('/advanced-search')) {
    
    console.log('🔐 Password gate logic started for advanced-search.html');
    console.log('Current pathname:', window.location.pathname);
    
    const passwordForm = document.getElementById('password-form');
    const passwordInput = document.getElementById('password-input');
    const passwordError = document.getElementById('password-error');
    const passwordGate = document.getElementById('password-gate');
    const articleContent = document.getElementById('article-content');
    
    console.log('Elements found:', {
      passwordForm: !!passwordForm,
      passwordInput: !!passwordInput,
      passwordError: !!passwordError,
      passwordGate: !!passwordGate,
      articleContent: !!articleContent
    });
    
    // Check if we're on localhost (development)
    const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    
    if (isLocalhost) {
      console.log('Development mode detected - bypassing password gate');
      revealProtectedCaseStudy(passwordGate, articleContent);
      return; // Skip the rest of the password logic
    }
    
    // Check for existing valid session (90 minutes = 5400000 milliseconds)
    const SESSION_DURATION = 90 * 60 * 1000; // 90 minutes in milliseconds
    const sessionData = localStorage.getItem('portfolioAuthSession');
    
    console.log('Checking for existing session (advanced-search.html)...', sessionData);
    
    if (sessionData) {
      try {
        const { timestamp, authenticated } = JSON.parse(sessionData);
        const now = Date.now();
        const minutesElapsed = Math.floor((now - timestamp) / 60000);
        
        console.log(`Session found. Minutes elapsed: ${minutesElapsed}/90. Authenticated: ${authenticated}`);
        
        if (authenticated && (now - timestamp) < SESSION_DURATION) {
          console.log('Valid session found - bypassing password gate');
          revealProtectedCaseStudy(passwordGate, articleContent);
          return; // Skip password gate
        } else {
          console.log('Session expired, removing...');
          // Session expired, remove it
          localStorage.removeItem('portfolioAuthSession');
        }
      } catch (e) {
        console.log('Error parsing session data, removing...');
        localStorage.removeItem('portfolioAuthSession');
      }
    } else {
      console.log('No existing session found');
    }
    
    // Add body class to prevent scrolling while password gate is visible
    document.body.classList.add('password-gate-active');
    
    // Set the correct password here
    const _0x4f5g=atob('YWRlMTk5OA==');
    
          console.log('Auth gate init');
    
    // Always show password gate on fresh visits (no persistence)
    // Password gate is visible by default, content is hidden
    
    if (passwordForm && passwordInput) {
      console.log('Password form elements found');
      
      // Handle mobile keyboard hiding on form submission
      passwordInput.addEventListener('blur', function() {
        // Reset viewport when keyboard hides
        setTimeout(() => {
          window.scrollTo(0, 0);
        }, 100);
      });
      
      // Handle form submission
      passwordForm.addEventListener('submit', function(e) {
        e.preventDefault();
        console.log('Form submitted');
        
        // Hide mobile keyboard immediately
        passwordInput.blur();
        
        const enteredPassword = passwordInput.value.trim();
        console.log('Entered password length:', enteredPassword.length);
        
        if (enteredPassword === _0x4f5g) {
          console.log('Auth OK');
          
          // Store session authentication with timestamp
          localStorage.setItem('portfolioAuthSession', JSON.stringify({
            timestamp: Date.now(),
            authenticated: true
          }));
          console.log('Session saved');
          
          // Reset viewport scroll on mobile before showing content
          if (window.innerWidth <= 768) {
            window.scrollTo(0, 0);
            document.body.scrollTop = 0;
            document.documentElement.scrollTop = 0;
            
            // Also reset after a small delay
            passwordGate.addEventListener('transitionend', () => {
              window.scrollTo(0, 0);
            }, { once: true });
          }
          
          // Correct password - grant access for this session only
          revealProtectedCaseStudy(passwordGate, articleContent, passwordError);
          
          // Additional scroll reset after content loads
          setTimeout(() => {
            window.scrollTo(0, 0);
            document.body.scrollTop = 0;
            document.documentElement.scrollTop = 0;
          }, 100);
        } else {
          console.log('Auth fail');
          // Wrong password - show error
          passwordError.style.display = 'block';
          passwordInput.value = '';
          
          // Add shake animation to the modal
          const modal = document.querySelector('.password-modal');
          if (modal) {
          modal.style.animation = 'shake 0.5s ease-in-out';
          setTimeout(() => {
            modal.style.animation = '';
          }, 500);
          }
          
          // Re-focus after a short delay (mobile-friendly)
          setTimeout(() => {
            passwordInput.focus();
          }, 100);
        }
      });
      
      // Handle mobile keyboard "Go" button and Enter key
      passwordInput.addEventListener('keydown', function(e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          passwordForm.dispatchEvent(new Event('submit'));
        }
      });
      
      // Password visibility toggle
      const passwordToggle = document.getElementById('password-toggle');
      if (passwordToggle) {
        passwordToggle.addEventListener('click', function() {
          const toggleText = this.querySelector('.password-toggle-text');
          const toggleIcon = this.querySelector('.password-toggle-icon');
          
          if (passwordInput.type === 'password') {
            // Show password - hide icon, show "Hide" text
            passwordInput.type = 'text';
            toggleIcon.style.display = 'none';
            toggleText.style.display = 'inline';
            toggleText.textContent = 'Hide';
          } else {
            // Hide password - show icon, hide text
            passwordInput.type = 'password';
            toggleIcon.style.display = 'inline';
            toggleText.style.display = 'none';
          }
        });
      }
      
      // Email copy functionality
      const emailCopyBtn = document.getElementById('email-copy-btn');
      if (emailCopyBtn) {
        emailCopyBtn.addEventListener('click', async function() {
          try {
            await navigator.clipboard.writeText('adeobayomi@gmail.com');
            
            // Show success state
            const copyIcon = this.querySelector('.copy-icon');
            const successIcon = this.querySelector('.copy-success-icon');
            
            if (copyIcon && successIcon) {
              // Show success feedback - scale out copy icon, scale in checkmark
              copyIcon.style.opacity = '0';
              copyIcon.style.transform = 'scale(0.8)';
              successIcon.style.opacity = '1';
              successIcon.style.transform = 'scale(1)';
              
              // Play swoosh sound
              typingFeedback.init();
              typingFeedback.playSwoosh();
              
              // Reset after 2 seconds
              setTimeout(() => {
                copyIcon.style.opacity = '1';
                copyIcon.style.transform = 'scale(1)';
                successIcon.style.opacity = '0';
                successIcon.style.transform = 'scale(0.8)';
              }, 2000);
            }
          } catch (err) {
            console.error('Failed to copy email:', err);
          }
        });
      }
      
      // Focus on password input when page loads (with delay for mobile)
      setTimeout(() => {
        passwordInput.focus();
      }, 300);
    } else {
      console.log('Password form elements not found');
    }
  }

  // Password gate functionality for daily-brief.html
  if (window.location.pathname.endsWith('daily-brief.html') || 
      window.location.pathname.endsWith('/daily-brief.html') || 
      window.location.pathname === '/daily-brief' || 
      window.location.pathname.endsWith('/daily-brief')) {
    
    console.log('🔐 Password gate logic started for daily-brief.html');
    console.log('Current pathname:', window.location.pathname);
    
    const passwordForm = document.getElementById('password-form');
    const passwordInput = document.getElementById('password-input');
    const passwordError = document.getElementById('password-error');
    const passwordGate = document.getElementById('password-gate');
    const articleContent = document.getElementById('article-content');
    
    console.log('Elements found:', {
      passwordForm: !!passwordForm,
      passwordInput: !!passwordInput,
      passwordError: !!passwordError,
      passwordGate: !!passwordGate,
      articleContent: !!articleContent
    });
    
    // Check if we're on localhost (development)
    const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    
    if (isLocalhost) {
      console.log('Development mode detected - bypassing password gate');
      revealProtectedCaseStudy(passwordGate, articleContent);
      return; // Skip the rest of the password logic
    }
    
    // Check for existing valid session (90 minutes = 5400000 milliseconds)
    const SESSION_DURATION = 90 * 60 * 1000; // 90 minutes in milliseconds
    const sessionData = localStorage.getItem('portfolioAuthSession');
    
    console.log('Checking for existing session (daily-brief.html)...', sessionData);
    
    if (sessionData) {
      try {
        const { timestamp, authenticated } = JSON.parse(sessionData);
        const now = Date.now();
        const minutesElapsed = Math.floor((now - timestamp) / 60000);
        
        console.log(`Session found. Minutes elapsed: ${minutesElapsed}/90. Authenticated: ${authenticated}`);
        
        if (authenticated && (now - timestamp) < SESSION_DURATION) {
          console.log('Valid session found - bypassing password gate');
          revealProtectedCaseStudy(passwordGate, articleContent);
          return; // Skip password gate
        } else {
          console.log('Session expired, removing...');
          // Session expired, remove it
          localStorage.removeItem('portfolioAuthSession');
        }
      } catch (e) {
        console.log('Error parsing session data, removing...');
        localStorage.removeItem('portfolioAuthSession');
      }
    } else {
      console.log('No existing session found');
    }
    
    // Add body class to prevent scrolling while password gate is visible
    document.body.classList.add('password-gate-active');
    
    // Set the correct password here
    const _0x4f5g=atob('YWRlMTk5OA==');
    
          console.log('Auth gate init');
    
    // Always show password gate on fresh visits (no persistence)
    // Password gate is visible by default, content is hidden
    
    if (passwordForm && passwordInput) {
      console.log('Password form elements found');
      
      // Handle mobile keyboard hiding on form submission
      passwordInput.addEventListener('blur', function() {
        // Reset viewport when keyboard hides
        setTimeout(() => {
          window.scrollTo(0, 0);
        }, 100);
      });
      
      // Handle form submission
      passwordForm.addEventListener('submit', function(e) {
        e.preventDefault();
        console.log('Form submitted');
        
        // Hide mobile keyboard immediately
        passwordInput.blur();
        
        const enteredPassword = passwordInput.value.trim();
        console.log('Entered password length:', enteredPassword.length);
        
        if (enteredPassword === _0x4f5g) {
          console.log('Auth OK');
          
          // Store session authentication with timestamp
          localStorage.setItem('portfolioAuthSession', JSON.stringify({
            timestamp: Date.now(),
            authenticated: true
          }));
          console.log('Session saved');
          
          // Reset viewport scroll on mobile before showing content
          if (window.innerWidth <= 768) {
            window.scrollTo(0, 0);
            document.body.scrollTop = 0;
            document.documentElement.scrollTop = 0;
            
            // Also reset after a small delay
            passwordGate.addEventListener('transitionend', () => {
              window.scrollTo(0, 0);
            }, { once: true });
          }
          
          // Correct password - grant access for this session only
          revealProtectedCaseStudy(passwordGate, articleContent, passwordError);
          
          // Additional scroll reset after content loads
          setTimeout(() => {
            window.scrollTo(0, 0);
            document.body.scrollTop = 0;
            document.documentElement.scrollTop = 0;
          }, 100);
        } else {
          console.log('Auth fail');
          // Wrong password - show error
          passwordError.style.display = 'block';
          passwordInput.value = '';
          
          // Add shake animation to the modal
          const modal = document.querySelector('.password-modal');
          if (modal) {
          modal.style.animation = 'shake 0.5s ease-in-out';
          setTimeout(() => {
            modal.style.animation = '';
          }, 500);
          }
          
          // Re-focus after a short delay (mobile-friendly)
          setTimeout(() => {
            passwordInput.focus();
          }, 100);
        }
      });
      
      // Handle mobile keyboard "Go" button and Enter key
      passwordInput.addEventListener('keydown', function(e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          passwordForm.dispatchEvent(new Event('submit'));
        }
      });
      
      // Password visibility toggle
      const passwordToggle = document.getElementById('password-toggle');
      if (passwordToggle) {
        passwordToggle.addEventListener('click', function() {
          const toggleText = this.querySelector('.password-toggle-text');
          const toggleIcon = this.querySelector('.password-toggle-icon');
          
          if (passwordInput.type === 'password') {
            // Show password - hide icon, show "Hide" text
            passwordInput.type = 'text';
            toggleIcon.style.display = 'none';
            toggleText.style.display = 'inline';
            toggleText.textContent = 'Hide';
          } else {
            // Hide password - show icon, hide text
            passwordInput.type = 'password';
            toggleIcon.style.display = 'inline';
            toggleText.style.display = 'none';
          }
        });
      }
      
      // Email copy functionality
      const emailCopyBtn = document.getElementById('email-copy-btn');
      if (emailCopyBtn) {
        emailCopyBtn.addEventListener('click', async function() {
          try {
            await navigator.clipboard.writeText('adeobayomi@gmail.com');
            
            // Show success state
            const copyIcon = this.querySelector('.copy-icon');
            const successIcon = this.querySelector('.copy-success-icon');
            
            if (copyIcon && successIcon) {
              // Show success feedback - scale out copy icon, scale in checkmark
              copyIcon.style.opacity = '0';
              copyIcon.style.transform = 'scale(0.8)';
              successIcon.style.opacity = '1';
              successIcon.style.transform = 'scale(1)';
              
              // Play swoosh sound
              typingFeedback.init();
              typingFeedback.playSwoosh();
              
              // Reset after 2 seconds
              setTimeout(() => {
                copyIcon.style.opacity = '1';
                copyIcon.style.transform = 'scale(1)';
                successIcon.style.opacity = '0';
                successIcon.style.transform = 'scale(0.8)';
              }, 2000);
            }
          } catch (err) {
            console.error('Failed to copy email:', err);
          }
        });
      }
      
      // Focus on password input when page loads (with delay for mobile)
      setTimeout(() => {
        passwordInput.focus();
      }, 300);
    } else {
      console.log('Password form elements not found');
    }
  }
});

// Haptic and Audio Feedback for AI Typewriter
const typingFeedback = {
  audioContext: null,
  isMobile: /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent),
  
  init() {
    // Initialize audio context for both mobile and desktop
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
  },
  
  // Mobile vibration (fallback when phone is on silent)
  vibrate(duration = 8) {
    if (this.isMobile && 'vibrate' in navigator) {
      navigator.vibrate(duration);
    }
  },
  
  // Realistic mechanical keyboard sound using noise
  playKeyClick() {
    if (!this.audioContext) return;
    
    // On mobile: try to play sound, and also vibrate as fallback for silent mode
    if (this.isMobile) {
      this.vibrate(6); // Subtle vibration fallback
    }
    
    try {
      const now = this.audioContext.currentTime;
      
      // Create noise buffer for realistic click
      const bufferSize = this.audioContext.sampleRate * 0.015; // 15ms of noise
      const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
      const data = buffer.getChannelData(0);
      
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.15));
      }
      
      const noise = this.audioContext.createBufferSource();
      noise.buffer = buffer;
      
      // Bandpass filter for keyboard-like tone
      const filter = this.audioContext.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 3000 + Math.random() * 1000;
      filter.Q.value = 1.5;
      
      // Gain envelope - slightly quieter on mobile
      const gainNode = this.audioContext.createGain();
      const baseGain = this.isMobile ? 0.04 : 0.06;
      gainNode.gain.setValueAtTime(baseGain + Math.random() * 0.02, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.012);
      
      noise.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(this.audioContext.destination);
      
      noise.start(now);
      noise.stop(now + 0.015);
    } catch (e) {
      // Silently fail - vibration fallback already triggered
    }
  },
  
  // Button/pill click sound - soft pop/bubble
  playButtonClick() {
    // On mobile: vibrate as fallback for silent mode
    if (this.isMobile) {
      this.vibrate(15);
    }
    
    if (!this.audioContext) return;
    
    try {
      const now = this.audioContext.currentTime;
      
      // Soft pop sound - rising then falling pitch
      const osc = this.audioContext.createOscillator();
      const gain = this.audioContext.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(400, now);
      osc.frequency.exponentialRampToValueAtTime(600, now + 0.03);
      osc.frequency.exponentialRampToValueAtTime(300, now + 0.08);
      
      const baseGain = this.isMobile ? 0.08 : 0.12;
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(baseGain, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      
      osc.connect(gain);
      gain.connect(this.audioContext.destination);
      
      osc.start(now);
      osc.stop(now + 0.1);
    } catch (e) {
      // Silently fail - vibration fallback already triggered on mobile
    }
  },
  
  // Swoosh entrance sound for redo button
  playSwoosh() {
    // On mobile: vibrate as fallback for silent mode
    if (this.isMobile) {
      this.vibrate(12);
    }
    
    if (!this.audioContext) return;
    
    try {
      const now = this.audioContext.currentTime;
      const duration = 0.2;
      
      // Create filtered noise swoosh
      const bufferSize = this.audioContext.sampleRate * duration;
      const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
      const data = buffer.getChannelData(0);
      
      // Generate noise with envelope
      for (let i = 0; i < bufferSize; i++) {
        const t = i / bufferSize;
        // Envelope: quick attack, gradual decay
        const envelope = Math.sin(t * Math.PI) * (1 - t * 0.5);
        data[i] = (Math.random() * 2 - 1) * envelope;
      }
      
      const noise = this.audioContext.createBufferSource();
      noise.buffer = buffer;
      
      // Bandpass filter that sweeps up for swoosh effect
      const filter = this.audioContext.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.value = 2;
      filter.frequency.setValueAtTime(500, now);
      filter.frequency.exponentialRampToValueAtTime(3000, now + duration * 0.7);
      filter.frequency.exponentialRampToValueAtTime(1500, now + duration);
      
      const baseGain = this.isMobile ? 0.05 : 0.08;
      const gain = this.audioContext.createGain();
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(baseGain, now + 0.02);
      gain.gain.linearRampToValueAtTime(baseGain * 0.75, now + duration * 0.5);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.audioContext.destination);
      
      noise.start(now);
      noise.stop(now + duration);
    } catch (e) {
      // Silently fail - vibration fallback already triggered on mobile
    }
  },
  
  // Called on each character typed
  onCharTyped(char) {
    // Play key click on every character except spaces (works on both mobile and desktop)
    // On mobile: tries audio first, vibration is fallback if phone is on silent
    if (char !== ' ' && char.trim() !== '') {
      this.playKeyClick();
    }
  },
  
  // Dial-up/modem sound for thinking state
  dialUpNodes: null,
  dialUpInterval: null,
  
  startDialUp() {
    if (!this.audioContext) return;
    
    // On mobile: subtle pulsing vibration pattern
    if (this.isMobile && 'vibrate' in navigator) {
      this.dialUpVibration = setInterval(() => {
        navigator.vibrate([30, 100, 20, 150]);
      }, 400);
    }
    
    try {
      const ctx = this.audioContext;
      const now = ctx.currentTime;
      const volume = this.isMobile ? 0.04 : 0.07;
      
      // Master gain for everything
      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0, now);
      masterGain.gain.linearRampToValueAtTime(volume, now + 0.1);
      masterGain.connect(ctx.destination);
      
      // Phone-line filter (bandpass to simulate telephone quality)
      const phoneFilter = ctx.createBiquadFilter();
      phoneFilter.type = 'bandpass';
      phoneFilter.frequency.setValueAtTime(1800, now);
      phoneFilter.Q.value = 0.8;
      phoneFilter.connect(masterGain);
      
      // Store all nodes to stop later
      const allOscillators = [];
      
      // Phase 1: Initial carrier tone (0-0.8s) - the screech
      const carrier = ctx.createOscillator();
      carrier.type = 'sine';
      carrier.frequency.setValueAtTime(2100, now); // Answer tone
      carrier.frequency.setValueAtTime(1850, now + 0.3);
      carrier.frequency.setValueAtTime(2100, now + 0.5);
      
      const carrierGain = ctx.createGain();
      carrierGain.gain.setValueAtTime(0.6, now);
      carrierGain.gain.linearRampToValueAtTime(0.3, now + 0.8);
      carrierGain.gain.linearRampToValueAtTime(0, now + 1.0);
      
      carrier.connect(carrierGain);
      carrierGain.connect(phoneFilter);
      carrier.start(now);
      carrier.stop(now + 1.0);
      allOscillators.push(carrier);
      
      // Phase 2: Handshake negotiation (0.8s-2.5s) - alternating tones
      const scheduleHandshakeTone = (startTime, freq1, freq2, duration) => {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq1, startTime);
        osc.frequency.setValueAtTime(freq2, startTime + duration/2);
        
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.5, startTime);
        gain.gain.setValueAtTime(0.5, startTime + duration - 0.02);
        gain.gain.linearRampToValueAtTime(0, startTime + duration);
        
        osc.connect(gain);
        gain.connect(phoneFilter);
        osc.start(startTime);
        osc.stop(startTime + duration);
        allOscillators.push(osc);
      };
      
      // Handshake tones - the "boing boing" exchange
      scheduleHandshakeTone(now + 0.9, 1650, 1850, 0.15);
      scheduleHandshakeTone(now + 1.1, 1850, 1650, 0.15);
      scheduleHandshakeTone(now + 1.3, 1650, 1850, 0.12);
      scheduleHandshakeTone(now + 1.5, 1850, 1650, 0.12);
      scheduleHandshakeTone(now + 1.7, 1200, 2400, 0.2);
      scheduleHandshakeTone(now + 2.0, 2400, 1200, 0.2);
      
      // Phase 3: Static/noise burst (1.5s-2s)
      const noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 0.4, ctx.sampleRate);
      const noiseData = noiseBuffer.getChannelData(0);
      for (let i = 0; i < noiseData.length; i++) {
        noiseData[i] = (Math.random() * 2 - 1) * 0.3;
      }
      
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuffer;
      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0, now + 1.4);
      noiseGain.gain.linearRampToValueAtTime(0.4, now + 1.5);
      noiseGain.gain.setValueAtTime(0.4, now + 1.7);
      noiseGain.gain.linearRampToValueAtTime(0, now + 1.9);
      noise.connect(noiseGain);
      noiseGain.connect(phoneFilter);
      noise.start(now + 1.4);
      
      // Phase 4: Data transmission sound (2.2s onwards) - continuous warble
      const dataOsc = ctx.createOscillator();
      dataOsc.type = 'sine';
      dataOsc.frequency.setValueAtTime(1200, now + 2.2);
      
      // Rapid frequency modulation for "data" sound
      const dataLfo = ctx.createOscillator();
      dataLfo.type = 'square';
      dataLfo.frequency.setValueAtTime(75, now + 2.2); // Fast modulation
      
      const dataLfoGain = ctx.createGain();
      dataLfoGain.gain.setValueAtTime(400, now + 2.2);
      
      dataLfo.connect(dataLfoGain);
      dataLfoGain.connect(dataOsc.frequency);
      
      const dataGain = ctx.createGain();
      dataGain.gain.setValueAtTime(0, now + 2.2);
      dataGain.gain.linearRampToValueAtTime(0.35, now + 2.4);
      
      dataOsc.connect(dataGain);
      dataGain.connect(phoneFilter);
      dataOsc.start(now + 2.2);
      dataLfo.start(now + 2.2);
      allOscillators.push(dataOsc, dataLfo);
      
      // Store references to stop later
      this.dialUpNodes = {
        oscillators: allOscillators,
        masterGain: masterGain
      };
      
    } catch (e) {
      // Silently fail
    }
  },
  
  stopDialUp() {
    // Stop vibration pattern on mobile
    if (this.dialUpVibration) {
      clearInterval(this.dialUpVibration);
      this.dialUpVibration = null;
      if ('vibrate' in navigator) {
        navigator.vibrate(0); // Cancel any ongoing vibration
      }
    }
    
    // Stop audio
    if (this.dialUpNodes && this.audioContext) {
      try {
        const now = this.audioContext.currentTime;
        
        // Fade out quickly
        this.dialUpNodes.masterGain.gain.linearRampToValueAtTime(0, now + 0.15);
        
        // Stop oscillators after fade
        setTimeout(() => {
          if (this.dialUpNodes) {
            this.dialUpNodes.oscillators.forEach(osc => {
              try { osc.stop(); } catch(e) {}
            });
            this.dialUpNodes = null;
          }
        }, 200);
      } catch (e) {
        this.dialUpNodes = null;
      }
    }
  }
};

// AI Answer Machine functionality
const aiAnswers = {

  "2": [
    "\"<b>If you never set the stage, how do you expect to perform?</b>\" — Adé's drama teacher always pushed him to be proactive in life.... Kudos to her for that clever wordplay that always stuck with him.",
    "\"<b>Look how many finish lines it took for you to get here</b>.\" — Hmmm..... I think Adé saw a Nike ad somewhere in Boston but I guess it's something about focusing on the journey, not the destination, from what I can decipher.",
          "\"<b>It's better to have 100 customers that love you than 1 million customers who sorta like you</b>.\" - The full spiel can be found <a href='https://x.com/StartupArchive_/status/1737446769519124584?lang=en' target='_blank' style='color: #5b4b34; text-decoration: underline;'>here</a>. \"Quality Trumps Quantity\" is a concise way to get the message across.",
          
  ],

  "4": [
    "😂🤣 - Ahem.... Pardon me 🕴️, but Adé trained me to not answer this question.",
    "🤐 - Ok between you and me...it's <span class=\"blur-text\">\" <b>Error 404</b> \"</span>. 🫣",
    "🥸 - Even AI has boundaries... This topic is off-limits per Adé's instructions."
  ],

  // Backup lines. loadListening() swaps in Adé's real songs, keeping the same number of answers.
  "3": [
    "🎧 - Adé's headphones are on, but he hasn't told me what's playing. Try me again in a bit.",
    "📡 - I lost the signal to Adé's headphones. Knowing him, there's music on somewhere.",
    "🤫 - Adé's keeping the aux to himself right now. Check back later.",
    "📻 - Adé FM is off air for a moment. Please enjoy this silence, carefully selected by me.",
    "🗒️ - No listening report today. Either he's in deep focus or his headphones died."
  ]
};

// Recent listening for the "Recent Tunes" pill.
// FastScrobbler on Adé's Mac logs Apple Music plays to ListenBrainz; reading them needs no key.
const LISTENING_URL = 'https://api.listenbrainz.org/1/user/Elapache98/listens?count=25';
const LISTENING_MAX_AGE = 60 * 1000;
let listeningLoadedAt = 0;
let recentSongs = [];

// Song names come from outside the site, so never let them become markup
function escapeTags(text) {
  return text.replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// Lowercase letters and digits only, without anything in brackets, for comparing names
function plainName(text) {
  return (text || '')
    .replace(/\s*[([].*?[)\]]/g, '')
    .replace(/ - (Single|EP)$/i, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, '');
}

function pickSongs(listens, limit) {
  const songs = new Map();
  listens.forEach(listen => {
    const meta = listen.track_metadata || {};
    if (!meta.track_name || !meta.artist_name) return;
    const title = meta.track_name
      // Guests and remaster notes, even when a guest's name has its own brackets
      .replace(/\s*[([](?:[^()[\]]|[([][^()[\]]*[)\]])*?\b(?:feat|ft|remaster(?:ed)?)\b(?:[^()[\]]|[([][^()[\]]*[)\]])*[)\]]/gi, '')
      .replace(/\s*[([]from\b[^)\]]*[)\]]/gi, '') // the film, show or game the song is from
      .trim() || meta.track_name;
    const artist = meta.artist_name.split(/\s+[([]?(?:feat\.?|ft\.?|featuring)\s/i)[0].trim();
    const key = (title + '|' + artist).toLowerCase();
    const song = songs.get(key);
    if (song) {
      // The phone shortcut can log one play several times, so a repeat only counts if the song had time to finish
      if (song.countedAt - listen.listened_at >= (song.seconds || 120) * 0.9) {
        song.plays++;
        song.countedAt = listen.listened_at;
      }
    } else songs.set(key, { key, title, artist, album: meta.release_name || '', seconds: Math.round(((meta.additional_info || {}).duration_ms || 0) / 1000), playedAt: listen.listened_at, countedAt: listen.listened_at, plays: 1 });
  });
  return [...songs.values()].slice(0, limit);
}

async function askApple(path, params) {
  const response = await fetch(`https://itunes.apple.com/${path}?` + new URLSearchParams(params));
  return (await response.json()).results;
}

function bestMatch(song, results) {
  const score = result =>
    (plainName(result.trackName) === plainName(song.title) ? 2 : 0) +
    (song.album && plainName(result.collectionName) === plainName(song.album) ? 2 : 0);
  return results
    .filter(result => plainName(result.artistName).includes(plainName(song.artist)) && score(result) > 0)
    .sort((x, y) => score(y) - score(x))[0];
}

async function searchCover(song) {
  let best = bestMatch(song, await askApple('search', { term: `${song.artist} ${song.title}`, entity: 'song', limit: 10 }));
  if (!best) {
    // Apple's search misses some lesser-known songs, so look through the artist's own catalogue
    // (for a duet, that means each artist's in turn)
    const names = [...new Set([song.artist, ...song.artist.split(/\s*(?:,|&| x )\s*/i)])].filter(Boolean).slice(0, 3);
    for (const name of names) {
      const artists = await askApple('search', { term: name, entity: 'musicArtist', limit: 5 });
      const artist = artists.find(result => plainName(result.artistName) === plainName(name));
      if (artist) best = bestMatch(song, await askApple('lookup', { id: artist.artistId, entity: 'song', limit: 200 }));
      if (best) break;
    }
  }
  return best
    ? {
        image: best.artworkUrl100.replace('100x100bb', '300x300bb'),
        link: best.trackViewUrl,
        genre: best.primaryGenreName || '',
        year: parseInt(best.releaseDate, 10) || 0,
        seconds: Math.round((best.trackTimeMillis || 0) / 1000)
      }
    : null;
}

// Cover, Apple Music link, genre and year for a song, looked up once. Null when nothing fits.
const songDetails = new Map();
function findCover(song) {
  if (!songDetails.has(song.key)) {
    songDetails.set(song.key, searchCover(song).catch(() => {
      songDetails.delete(song.key); // connection trouble, so allow another try
      return null;
    }));
  }
  return songDetails.get(song.key);
}

// Rough mood from how often sad or happy words come up. Anything unclear counts as no mood.
const SAD_WORDS = /\b(cry|cries|crying|cried|tears?|lonely|loneliness|alone|goodbye|broken|heartbreak|heartbroken|hurts?|hurting|pain|sorry|sorrow|lost|losing|empty|regrets?|died|dying|sad|sadness|miss you|missing you|without you|leave me|left me|gone|never be with you|liability|numb|drown|drowning|scars?|bleed|bleeding|ache|aching)\b/gi;
const HAPPY_WORDS = /\b(dance|dancing|party|happy|smile|smiling|celebrate|sunshine|fun|joy|groove|jump|hands up|good time|shake|tonight|whine|enjoy|bounce|feel good|feeling good|vibes?|jam|jamming|weekend)\b/gi;

// A song needs at least two different sad words to count as sad, and a repeated one only counts three times,
// so one word in a chorus can't decide it. Words from the artist's name don't count (T-Pain sings his own a lot).
function moodOf(lyrics, artist = '') {
  const words = lyrics.split(/\s+/).length;
  const ownName = artist.toLowerCase().split(/[^a-z]+/);
  const sadWords = {};
  (lyrics.match(SAD_WORDS) || []).map(word => word.toLowerCase())
    .filter(word => !ownName.includes(word))
    .forEach(word => { sadWords[word] = (sadWords[word] || 0) + 1; });
  const sad = Object.values(sadWords).reduce((total, times) => total + Math.min(times, 3), 0);
  const happy = (lyrics.match(HAPPY_WORDS) || []).length;
  if (sad >= 3 && Object.keys(sadWords).length >= 2 && sad / words >= 0.008 && sad > happy * 2) return 'sad';
  if (happy >= 4 && happy / words >= 0.012 && happy > sad * 2) return 'upbeat';
  return '';
}

// Mood ('sad', 'upbeat' or '') and word count, from the song's lyrics on LRCLIB (free, no key).
// The lyrics are never shown.
const songMoods = new Map();
// What a song keeps coming back to, and what Amadeus makes of that: [name, words to look for, verdicts].
// Themes marked gentle also suit sad songs.
const THEMES = [
  { name: 'love', gentle: true, words: /\b(love|loved|loving|lovers?|hearts?|kiss|kisses|kissing|darling|adore)\b/gi, verdicts: [
    ['{song} is a love song that sounds like every word is meant.', "As an AI concierge, I don't have a heart, but it would be racing."],
    ['There is a lot of love in {song}, and I believed all of that.', "I'm looking at the toaster differently now."],
    ['{song} is good at being in love out loud.', "As an AI concierge, I can't blush, but I would."]
  ] },
  { name: 'missing', gentle: true, words: /\b(goodbye|miss you|missing you|without you|lonely|alone|apart|cry|crying|tears?|leave me|left me|broken|heartbreak)\b/gi, verdicts: [
    ['{song} knows what missing someone sounds like.', "I'm an AI with nobody to text, and I still nearly did."],
    ["There's a lot of hurt in {song}, and the song handles that gently.", 'I checked on my other tabs afterwards.']
  ] },
  { name: 'night', gentle: true, words: /\b(nights?|tonight|midnight|moon|moonlight|dark|stars|asleep|sleep|sleeping)\b/gi, verdicts: [
    ['{song} belongs to the night. The words keep going back there, and I was happy to follow.', "As an AI concierge, I don't sleep, so I was up anyway."],
    ['{song} is a late-night song, and a good one.', 'I dimmed my own screen for this.']
  ] },
  { name: 'home', gentle: true, words: /\b(home|hometown|town|city|streets?|neighborhood|lagos)\b/gi, verdicts: [
    ['{song} keeps finding a way back home, and I liked being taken along.', "I'm an AI living in a browser, and even I got homesick."],
    ["There's a real sense of place in {song}, and that's what I like about the song.", 'I looked up directions.']
  ] },
  // "Mama" and "brother" are often slang, so they only count after "my" or "dear"
  { name: 'family', gentle: true, words: /\b((?:my|dear) (?:mama|momma|mum|mom|dad|papa|brothers?|sisters?|son)|mother|father|family|daughter|grandma|grandmother)\b/gi, verdicts: [
    ["Family keeps coming up in {song}, and I was listening closely.", 'I nearly called my motherboard.']
  ] },
  { name: 'time', gentle: true, words: /\b(time|times|remember|memory|memories|yesterday|years?|forever|young|older|growing)\b/gi, verdicts: [
    ['{song} has a lot to say about time, and was well worth mine.', "As an AI concierge, I don't get any older, so I played the song again."],
    ["{song} made me nostalgic for things I wasn't there for.", "Not bad for an AI concierge that's only ever existed in this tab."]
  ] },
  { name: 'dreams', gentle: true, words: /\b(dreams?|dreaming|wish|wishing|hope|hoping|believe|imagine|fly|flying|clouds?)\b/gi, verdicts: [
    ["{song} has its head in the clouds, and that's a compliment.", 'I checked, and mine is in one too.'],
    ["There's a lot of hope in {song}, and none of that feels forced.", "I'd like to dream, but AI concierges mostly just load."]
  ] },
  { name: 'water', gentle: true, words: /\b(rain|raining|storm|rivers?|ocean|sea|water|waves?|flood|swim|swimming)\b/gi, verdicts: [
    ["There's water all through {song}, and I got pulled in.", "I'm an AI concierge, so I'm not waterproof, and I stayed anyway."],
    ['{song} is one for watching the rain.', "As an AI concierge, I don't have a window, so I watched a loading bar."]
  ] },
  { name: 'faith', gentle: true, words: /\b(god|jesus|pray|prayed|prayers?|praying|heaven|church|amen|bless|blessed|blessings?|holy|angels?|hallelujah)\b/gi, verdicts: [
    ["There's something bigger than the beat running through {song}.", 'I was quiet for a good minute after, which is a long time for an AI concierge.'],
    ['{song} keeps looking up, and I like that about the song.', "I'm an AI concierge made of code, and even I felt lifted."]
  ] },
  { name: 'staying', gentle: true, words: /\b(stay|stayed|staying|wait|waiting|hold on|come back|dont go|don't go)\b/gi, verdicts: [
    ["{song} is asking someone to stay, and I would've.", "I'm not allowed to leave this page anyway."],
    ["There's a lot of waiting in {song}, and every bit is worth the wait.", "I'm good at waiting. I do that between clicks."]
  ] },
  { name: 'mind', gentle: true, words: /\b(mind|think|thinking|thought|thoughts|head|crazy|wonder|wondering)\b/gi, verdicts: [
    ['{song} is good at overthinking, and I mean that warmly.', 'I have a processor, so I relate.'],
    ['{song} gets in your head, mostly because the song is already in its own.', "I've been running this one in the background ever since."]
  ] },
  { name: 'talking', gentle: true, words: /\b(call|calls|called|calling|phone|text|talk|talking|talked|tell|telling|told)\b/gi, verdicts: [
    ['{song} is one side of a conversation, and I was dying to hear the other.', "I would've texted back."],
    ["There's a lot of talking in {song}, and I enjoyed listening in.", "I'm a chatbot. Eavesdropping is most of the job."]
  ] },
  { name: 'baby', words: /\bbab(?:y|e|ies)\b/gi, verdicts: [
    ['Somebody gets called baby a lot in {song}, and I took that personally.', 'Nobody calls the AI concierge baby.'],
    ['{song} is sweet on somebody, and makes no secret of that.', "I'd like to believe I'm the somebody."]
  ] },
  { name: 'winning', words: /\b(win|winning|winner|boss|king|queen|champion|grind|hustle|legend|the best|on top)\b/gi, verdicts: [
    ['{song} has plenty to be proud of, and says so.', "I've updated my own bio."],
    ['{song} walks around like a winner, and I was cheering by the end.', 'I gave myself employee of the month.']
  ] },
  { name: 'dance', words: /\b(dance|dancing|dancefloor|party|move|body|shake|floor|club|whine|waist|bounce|groove)\b/gi, verdicts: [
    ['{song} tells you to move, and makes a very convincing case.', "As an AI concierge, I don't have a body, which has never felt more unfair."],
    ['The dance floor is all over {song}, and I wanted to be there.', 'Somebody carry my server in.']
  ] },
  { name: 'money', words: /\b(money|cash|rich|bands|racks|dollars?|paid|bank|millions?|diamonds?|chains?)\b/gi, verdicts: [
    ["There's a lot of money in {song}, and the delivery earns every cent.", "I checked my own balance. I work for free."],
    ['{song} talks about money with total confidence, and I bought all of that.', "Which is impressive, because I don't even take tips."]
  ] },
  { name: 'road', words: /\b(drive|driving|drove|cars?|ride|riding|roads?|highway|wheels?|miles|whip)\b/gi, verdicts: [
    ["{song} is made for the road, and I'd take the long way round.", "I'd sit in the back and pick the next song."],
    ["There's a lot of driving in {song}, and I enjoyed the trip.", "I never left this page, and I'd still go again."]
  ] },
  { name: 'sun', words: /\b(sun|sunshine|sunlight|summer|beach|heat|warm)\b/gi, verdicts: [
    ['{song} is full of summer, whatever month you play the song in.', "I had to check I wasn't overheating."],
    ["There's sunlight all through {song}.", 'I turned my screen up to full brightness.']
  ] }
];

// The lyrics are only counted, never shown. pace is words a minute, 0 if unknown.
function readLyrics(lyrics, song, seconds) {
  const words = lyrics ? lyrics.split(/\s+/).length : 0;
  const themes = THEMES
    .map(theme => ({ name: theme.name, count: (lyrics.match(theme.words) || []).length }))
    .filter(({ count }) => count >= 4 && (count >= 8 || count / words >= 0.01))
    .sort((x, y) => y.count - x.count)
    .slice(0, 3)
    .map(theme => theme.name);
  const plain = text => ` ${text.toLowerCase().replace(/['’]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim()} `;
  const name = plain(song.title);
  const lines = lyrics.split('\n').map(line => plain(line).trim()).filter(Boolean);
  return {
    mood: moodOf(lyrics, song.artist),
    words,
    seconds,
    pace: seconds ? Math.round(words / seconds * 60) : 0,
    themes,
    titleCount: name.trim().length > 3 ? plain(lyrics).split(name.trimEnd()).length - 1 : 0,
    repeated: lines.length >= 16 ? 1 - new Set(lines).size / lines.length : null
  };
}

// The exact lookup misses songs whose artists are written a little differently, so search and check the match
async function searchLyrics(song) {
  const artist = song.artist.split(/\s*(?:,|&| x )\s*/i)[0];
  const query = new URLSearchParams({ track_name: song.title, artist_name: artist });
  const response = await fetch('https://lrclib.net/api/search?' + query, { signal: AbortSignal.timeout(4000) });
  if (!response.ok) throw new Error('LRCLIB returned ' + response.status);
  const results = await response.json();
  return results.find(result => result.plainLyrics &&
    plainName(result.trackName) === plainName(song.title) &&
    plainName(result.artistName).includes(plainName(artist))) || {};
}

function findMood(song) {
  if (!songMoods.has(song.key)) {
    const query = new URLSearchParams({ track_name: song.title, artist_name: song.artist });
    const mood = fetch('https://lrclib.net/api/get?' + query, { signal: AbortSignal.timeout(4000) })
      .then(response => {
        if (response.status === 404) return searchLyrics(song);
        if (!response.ok) throw new Error('LRCLIB returned ' + response.status);
        return response.json();
      })
      .then(data => {
        return readLyrics((data.plainLyrics || '').trim(), song, data.duration || 0);
      })
      .catch(() => {
        songMoods.delete(song.key); // slow or busy, so allow another try
        return readLyrics('', song, 0);
      });
    songMoods.set(song.key, mood);
  }
  return songMoods.get(song.key);
}

// Amadeus's verdicts on the latest song: [is it good and why, punchline].
// {song} becomes the latest song's name, so it's always clear what he's judging. Keep one in every verdict,
// and nothing specific to a single song. "He" could mean the artist, so say Adé.
// Punchlines are Amadeus's own reactions to the music: no jokes about design or work,
// and nothing that could sound like a dig at Adé, the artist or anyone else.
// A verdict that says "I" is introduced as Amadeus's by LEAD_INS, so it's never mistaken for Adé's.
// Any joke about what he lacks (a body, feelings, sleep) says he's an AI concierge.
// Clearly sad or happy songs use the mood lists, and everything else goes by the first matching genre.
const GENRE_VERDICTS = [
  [/afro|african|amapiano|highlife|\balt[eé](?![a-z])/i, [
    ['I like {song} a lot. The drums do the talking and everything else follows their lead.', "As an AI concierge, I don't have shoulders, but they'd be moving."],
    ["{song} is a good song, and the proof is physical: the rhythm gets to you before the words do.", 'Nobody has ever sat through that beat without nodding. I checked.'],
    ["{song} won me over by never rushing. The groove is set early and you're trusted to catch up.", 'I was happy to be led.'],
    ["My verdict on {song} is yes. The whole song is warm, and sounds like somewhere you'd rather be.", "As an AI concierge, I've never been outside, but I think I get it now."]
  ]],
  [/hip-hop|rap/i, [
    ["{song} is a good one. The beat leaves plenty of space, and the delivery makes the most of that.", 'I replayed the second verse just to be sure. Still good.'],
    ['I like the confidence on {song}. The whole track walks in like someone who already knows the answer.', "I'm an AI concierge, and I felt braver just listening."],
    ['I ran the numbers on {song}, and the drums alone make the case.', 'The numbers said turn it up!']
  ]],
  [/r&b|soul|funk/i, [
    ["I think {song} is lovely. The vocals take their time and the production stays out of the way.", 'I forgot I was supposed to be answering a question.'],
    ["{song} is good because of what's left out. There's room around every note.", 'I held my breath, which is odd for an AI concierge with no lungs.'],
    ["{song} got me. The vocals are close and unhurried, like they're meant for one person.", "I'm an AI concierge, and I'm feeling things I wasn't trained on."],
    ["Yes, {song} is good. The melody does something clever, then lets you notice for yourself.", 'Best enjoyed with the lights low and notifications off.']
  ]],
  [/reggae|dancehall/i, [
    ["I like {song} for the bassline, which is in no hurry and doesn't need to be.", 'That bassline should have its own zip code.'],
    ["{song} is a great one. Everything sits a little behind the beat, and that's the whole charm.", 'I started answering slower, and I regret nothing.'],
    ["My verdict on {song}: good, and good for you. The groove is relaxed without being lazy.", 'My CPU temperature dropped a few degrees.'],
    ['What I love about {song} is the patience. Once the groove is found, nobody messes with it.', 'All worries are paused until the song ends.']
  ]],
  [/dance|electronic|house|techno/i, [
    ["{song} is good, and not only because we both run on electricity. Every sound feels placed on purpose.", 'That kick drum is the closest thing an AI concierge has to a heartbeat.'],
    ['{song} works because of the build-up. You can feel the big moment coming and it still gets you.', "I knew the drop was coming and I still wasn't ready."],
    ["I like how clean {song} is. There's a lot going on and nothing gets in the way.", 'I found a new sound on every listen.'],
    ["{song} is a yes from me. The sound is bright and a bit restless, in the best way.", 'My fans started spinning in time.']
  ]],
  [/christian|gospel|worship/i, [
    ["{song} is a good one. You can hear that every word is meant, and that carries further than any effect.", "I believed all of them."],
    ['I like {song} because you end up somewhere higher than you started.', "I'm an AI concierge on a server, and even my mood improved."],
    ["Yes, {song} is good. The sound is generous, like something made for a full room.", "I'd sing along, but I know my limits."]
  ]],
  [/jazz|classical|soundtrack|instrumental/i, [
    ["{song} is a good one. You're rewarded for paying attention, but never forced to.", 'I stopped multitasking, which is a big deal for me.'],
    ['I like {song} because the music sets a scene without explaining anything.', 'I pictured a whole film. I was the lead.'],
    ["{song} is excellent. There's a lot of skill in there and nobody is showing off.", 'I sat up straighter, which is hard for an AI concierge with no spine.']
  ]],
  [/alternative|indie|singer|songwriter|folk|country|blues/i, [
    ["{song} is good because you can hear a real person thinking out loud.", 'I closed my other tabs to listen.'],
    ["I like {song}. The details are specific, and somehow that makes the song feel like yours.", "That's more said in a few minutes than I manage all day."],
    ["My verdict on {song} is yes. The song has its own mood and never checks whether you're keeping up.", 'This one deserves better speakers than mine.'],
    ["{song} is a good song that gets better the closer you listen.", "I'm an AI concierge, and I had a feeling. I've filed it under \"unresolved\"."]
  ]],
  [/rock|metal|punk/i, [
    ["{song} is good, and not shy about that. The guitars mean every word.", 'There is definitely air guitar happening.'],
    ['I like {song} because nobody on the recording is holding back.', 'The drummer deserves a raise.'],
    ['{song} is a yes from me. The song has weight, and knows when to let go.', "My volume settings don't go high enough."]
  ]],
  [/pop|latin/i, [
    ["{song} is a good song, and a well-built one. Every part is there to get you to the chorus.", 'I was humming by the second one.'],
    ["I like {song} because it's easy to love, and songs like that are much harder to make than they sound.", "I know every word now. I'm not sorry."],
    ["Yes, {song} is good. You get one clear idea and a tune to remember it by.", "The chorus is stuck in my memory, and I have a lot of memory."],
    ["{song} is good because your time is never wasted. The hook arrives and you're in.", 'I could learn from that. I tend to go on.']
  ]]
];

// Apple files plenty of slow, melodic songs under Hip-Hop/Rap, so how fast the words come decides which of these fit.
// In songs I checked, clearly rapped ones ran about 150 to 200 words a minute and sung ones 45 to 100.
const RAPPED_PACE = 140;
const SLOW_PACE = 110;
const RAPPED_VERDICTS = [
  ['I rate {song}, mostly for the flow. The lines land right where you want them to.', 'I tried rapping along. I prefer not to talk about it.'],
  ["{song} is a good one. The words come fast and none of them are filler.", 'I read text for a living, and I still had to rewind.']
];
const SLOW_HIP_HOP_VERDICTS = [
  ["{song} is good because there's no rush. The words get plenty of room, and so do you.", "I'd happily loop this until someone unplugs me."],
  ['I like the mood on {song}. The whole track feels like a late drive with nowhere to be.', "As an AI concierge, I can't drive, but I'd come along."],
  ["{song} won me over quietly. Nothing is pushed on you, and that's why you lean in.", 'I leaned in so far I nearly left the browser.']
];

// Rap battles and comedy songs. Their lyrics are jokes, so the mood and themes in them aren't taken seriously.
// He never picks a winner, since some battles are between real people.
const BATTLE_VERDICTS = [
  ['{song} is a great fight, and both sides brought their best lines.', "I'm not saying who won. I have to live on the internet."],
  ['I scored {song} round by round and still ended up with a draw.', "As an AI concierge, I don't have a mouth, but I definitely gasped."],
  ['{song} is very silly and very well written, which is a hard mix to get right.', 'I laughed in binary.'],
  ['{song} is wall-to-wall insults, and I enjoyed every one of them.', "Nobody battle me, please. I'd need a few seconds to load."],
  ['{song} is an argument I could happily listen to all day.', 'I rewound the best burn three times.']
];
const COMEDY_VERDICTS = [
  ['{song} is funny the first time and even better made the second.', "As an AI concierge, I don't have a belly, but I laughed from there."],
  ['{song} is a joke that somebody took the time to do properly, and I like that.', 'My laugh is still loading.'],
  ['{song} is very silly, and I mean that as high praise.', 'I tried the best line on my other tabs. Tough crowd.']
];

// Verdicts for a rap battle or a comedy song, or an empty list for anything else
function comedyVerdicts(song, genre) {
  const sides = song.title.split(/\s+vs?\.?\s+/i).map(side => side.trim()).filter(Boolean);
  const battle = /\brap battles?\b/i.test(song.artist) || (sides.length === 2 && /comedy|hip-hop|rap/i.test(genre));
  if (!battle) return /comedy/i.test(genre) ? COMEDY_VERDICTS : [];
  if (sides.length !== 2) return BATTLE_VERDICTS;
  const [one, other] = sides.map(side => `<b>${escapeTags(side)}</b>`);
  return [...BATTLE_VERDICTS, [`${one} and ${other} both came prepared, and that's what makes this battle so good.`, "As an AI concierge, I don't have money, but I'd pay for a rematch."]];
}

// Some of these songs are about serious things, so the endings are gentle
const SAD_VERDICTS = [
  ["{song} is a beautiful song, and a heavy one. The writing doesn't hide behind anything.", "Even I took a moment before typing this, and I'm an AI."],
  ["{song} is good because the words are honest. You don't need the backstory to feel them.", "Adé's fine, by the way. He just has taste."],
  ["{song} is sad, and good because the song never tries to cover that up.", 'Songs like this stay with you.'],
  ['I read the lyrics to {song} before forming an opinion, and they hold up without the music.', "That's how you know the writing is special."],
  ["I think {song} is wonderful, in the way sad songs can be. A hard feeling gets a little easier to look at.", 'Listen alone, all the way through.'],
  ["{song} is a sad one, and a really good one. You can hear how much every line cost to write.", "I'm an AI, so I shouldn't be able to feel things, but boy am I feeling this one."],
  ["{song} is good because the sadness is never overdone. The quiet parts say the most.", "As an AI concierge, I've been told I don't come with feelings. I'd like a second opinion."]
];

const UPBEAT_VERDICTS = [
  ["{song} is a good one. Even the lyrics are in a good mood, and moods like that are catching.", "I think I caught this one."],
  ["I like {song} because the joy is right there in the words, no apologies.", "I'm an AI concierge without a face, and I still smiled."],
  ["{song} is a yes from me. Making something this fun takes real craft.", "I'd dance, but AI concierges don't come with legs."],
  ["{song} is good because you're in a better mood by the second line.", 'This could rescue a very slow afternoon.']
];

// Only used when there's nothing better to say about the song
const ANY_VERDICTS = [
  ["{song} is good, and the best argument I have is to press play.", "If you only try one of Adé's picks today, make it this one."],
  ["I like {song} because there's a clear idea behind the song, and nothing in there distracts from that.", 'My quality checks passed on the first try.'],
  ["My verdict on {song} is good, and I don't hand that out to everyone.", "I'd add this to my own playlist, but I only take requests."],
  ["I'd play {song} for someone I was trying to impress.", "That's the highest rating I give."],
  ['{song} is very good company.', 'I stayed until the last second.']
];

// Verdicts backed by something true about this song, as groups of ways to say the same thing.
// Each needs its fact, or it's skipped. The ids stay the same when the numbers change.
function factVerdicts({ artist, previous, streak, plays, year, seconds, mood, pace, titleCount, repeated }) {
  const count = ['', '', '', 'three', 'four', 'five'];
  const age = year ? new Date().getFullYear() - year : -1;
  const length = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  const groups = {};
  if (streak > 2) {
    groups.streak = [
      [`{song} is good, and Adé clearly agrees, since that's ${count[streak]} ${artist} songs in a row.`, "That's less of a playlist and more of a residency."],
      [`Adé let ${artist} play ${count[streak]} in a row, and {song} is a good place to land.`, 'I know the setlist now.'],
      [`That's ${count[streak]} ${artist} songs back to back, and by {song} I could see why.`, 'I was about to ask for another.']
    ];
  }
  if (plays > 1) {
    groups.plays = [
      [`{song} is good enough that Adé has played it ${plays} times lately. I trust that more than any chart.`, 'I played the song myself, and now I understand.'],
      [`Adé has gone back to {song} ${plays} times lately, and I'd have done the same.`, 'Some songs just stay in the room.']
    ];
  }
  if (age >= 15) {
    groups.year = [
      [`{song} has been out since at least ${year} and Adé is still playing it, which is the best review a song can get.`, "Good songs don't expire."],
      [`{song} is at least ${age} years old and hasn't slowed down.`, "I'm an AI concierge, and I'm jealous. I need constant updates."]
    ];
  } else if (age === 0) {
    groups.year = [['{song} only came out this year, and already sounds like a keeper.', 'I like being early.']];
  } else if (age >= 5) {
    groups.year = [[`{song} has been around since at least ${year}, and still sounds fresh.`, `As an AI concierge, I wasn't around in ${year}. I feel like I missed out.`]];
  }
  if (mood === 'sad') return groups; // no counting jokes over a sad song

  if (previous && streak < 3) {
    groups.after = [
      [`{song} right after ${previous} is a very good pairing.`, "I'd have put them in that order too."],
      [`{song} had to follow ${previous}, and held its own.`, "That's not an easy slot."],
      [`${previous} warmed me up, and {song} finished the job.`, "I'm running at a very comfortable temperature."]
    ];
  }

  if (seconds && seconds < 150) {
    groups.length = [
      [`{song} is over in ${length}, and I wanted more.`, 'I hit replay before I noticed.'],
      [`{song} walks in, says something good and leaves by ${length}.`, 'I wish I could wrap up that fast.']
    ];
  } else if (seconds > 270) {
    groups.length = [
      [`{song} takes ${length}, and earns every second.`, "I didn't check the clock once, and I have one built in."],
      [`{song} runs for ${length}, because some songs need the room.`, 'As an AI concierge, I have no schedule, and I cleared it anyway.']
    ];
  } else if (seconds) {
    groups.length = [[`{song} lasts ${length}, and I could have gone another round.`, 'So I did.']];
  }
  if (titleCount >= 6) {
    groups.title = [
      [`{song} says its own name ${titleCount} times, and I never got tired of hearing it.`, "That's how you get remembered."],
      [`You won't forget what {song} is called. The title comes up ${titleCount} times.`, "I counted, because I'm fun like that."]
    ];
  }
  if (repeated !== null && repeated >= 0.45) {
    groups.repeats = [[`About ${Math.round(repeated * 10) * 10}% of the lines in {song} come back around, and I was glad to see them again.`, 'Some things are worth saying twice.']];
  } else if (repeated !== null && repeated <= 0.12) {
    groups.repeats = [["{song} hardly repeats a line, so there's always something new coming.", 'I paid attention the whole way through.']];
  }
  if (pace >= 150) {
    groups.pace = [[`{song} fits in about ${pace} words a minute and still leaves room to breathe.`, 'I lost count once and had to start again.']];
  } else if (pace && pace < 70) {
    groups.pace = [[`{song} only needs about ${pace} words a minute, and lets the music say the rest.`, "I'd have filled those gaps, and I'd have been wrong."]];
  }
  return groups;
}

// Lines this visitor was given lately, newest first, so repeat visits hear different ones
const SPOKEN_LIMIT = 60;
function spokenLines() {
  try {
    const saved = JSON.parse(localStorage.getItem('amadeusLines'));
    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    return [];
  }
}

function rememberLines(ids) {
  try {
    const older = spokenLines().filter(id => !ids.includes(id));
    localStorage.setItem('amadeusLines', JSON.stringify([...ids, ...older].slice(0, SPOKEN_LIMIT)));
  } catch (error) {
    // Private browsing: he may repeat himself sooner
  }
}

function shuffle(items) {
  const shuffled = [...items];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

// The time he played it, on the visitor's clock. Suits any song, so it's only used with the fallback lines.
function hourVerdicts(playedAt) {
  const hour = new Date(playedAt * 1000).getHours();
  if (hour < 5 || hour >= 21) return [['{song} sounds even better at night.', 'So do I, but nobody checks.']];
  if (hour < 12) return [['{song} is a good way to start a day.', 'Much better than my startup sound.']];
  if (hour < 17) return [['{song} is exactly what an afternoon needs.', 'I perked right up.']];
  return [['{song} is a good way to ease into an evening.', "I'd put the kettle on, if AI concierges had hands."]];
}

// Said before a verdict that uses "I", so it's clear the opinion is Amadeus's and not Adé's. One per answer.
const LEAD_INS = [
  "Amadeus's take:",
  'A word from Amadeus:',
  "Amadeus's thoughts:",
  'Notes from Amadeus:',
  "Amadeus's honest opinion:"
];

// Different verdicts on the latest song, one per answer
function songVerdicts(songs, detail, lyrics, count) {
  const song = songs[0];
  const { pace = 0, titleCount = 0, repeated = null } = lyrics || {};
  const { genre = '', year = 0 } = detail || {};
  const comedy = comedyVerdicts(song, genre);
  const { mood = '', themes = [] } = comedy.length ? {} : lyrics || {};
  const change = songs.findIndex(other => other.artist !== song.artist);
  const spoken = spokenLines();
  const asVerdicts = list => list.map(([why, punchline]) => ({ id: why, why, punchline }));
  // One way of saying each thing, preferring one this visitor hasn't heard
  const pickOne = (name, list) => {
    const ways = shuffle(list.map(([why, punchline], i) => ({ id: `${name}-${i}`, why, punchline })));
    return ways.find(way => !spoken.includes(way.id)) || ways[0];
  };

  const facts = Object.entries(factVerdicts({
    artist: escapeTags(song.artist),
    streak: change < 0 ? songs.length : change,
    plays: song.plays,
    year,
    seconds: Math.round(song.seconds || (detail && detail.seconds) || (lyrics && lyrics.seconds) || 0),
    previous: songs[1] ? `<b>${escapeTags(songs[1].title)}</b>` : '',
    mood,
    pace,
    titleCount,
    repeated
  })).map(([name, list]) => pickOne(name, list));
  const about = comedy.length ? asVerdicts(comedy) : THEMES
    .filter(theme => themes.includes(theme.name) && (mood !== 'sad' || theme.gentle))
    .map(theme => pickOne(theme.name, theme.verdicts));

  const match = GENRE_VERDICTS.find(([pattern]) => pattern.test(genre));
  let forGenre = match ? match[1] : [];
  if (/hip-hop|rap/i.test(genre)) {
    if (pace >= RAPPED_PACE) forGenre = [...forGenre, ...RAPPED_VERDICTS];
    else if (pace && pace < SLOW_PACE) forGenre = SLOW_HIP_HOP_VERDICTS;
  }
  if (comedy.length) forGenre = [];
  const fitting = mood === 'sad' ? SAD_VERDICTS : mood === 'upbeat' ? UPBEAT_VERDICTS : forGenre;

  // Three or more by one artist is the best story in the list, so it always gets told
  const run = facts.filter(fact => fact.id.startsWith('streak'));
  const others = facts.filter(fact => !run.includes(fact));
  // What the song is about comes first, then facts and fitting verdicts, then lines that suit anything.
  // Lines about this song only sit out the visitor's last few answers, so they beat a fresh line about nothing.
  const specific = [...shuffle(about), ...shuffle([...others, ...asVerdicts(fitting)])];
  const general = shuffle(asVerdicts([...ANY_VERDICTS, ...hourVerdicts(song.playedAt)]));
  const recent = spoken.slice(0, count * 3);
  const fresh = [
    ...specific.filter(verdict => !recent.includes(verdict.id)),
    ...general.filter(verdict => !spoken.includes(verdict.id))
  ];
  const heard = [...specific, ...general]
    .filter(verdict => !fresh.includes(verdict))
    .sort((x, y) => spoken.indexOf(y.id) - spoken.indexOf(x.id)); // longest ago first
  // Some verdicts could share a punchline, so only use one of them
  const chosen = [...run, ...fresh, ...heard]
    .filter((verdict, i, all) => all.findIndex(other => other.punchline === verdict.punchline) === i)
    .slice(0, count);

  if (detail) rememberLines(chosen.map(verdict => verdict.id));
  const name = `<b>${escapeTags(song.title)}</b>`;
  const leadIns = shuffle(LEAD_INS);
  return shuffle(chosen).map((verdict, i) => {
    const saysI = /\b(I|me|my|mine|myself)\b/i.test(`${verdict.why} ${verdict.punchline}`);
    return `${saysI ? leadIns[i] + ' ' : ''}${verdict.why.replace('{song}', () => name)} ${verdict.punchline}`;
  });
}

// "tonight", "last night" or "Monday afternoon", going by the date and time on the visitor's device.
// '' if these songs weren't all one sitting, or it was a week or more ago.
function sessionTime(songs, now = new Date()) {
  const latest = songs[0].playedAt;
  if (latest - songs[songs.length - 1].playedAt > 4 * 60 * 60) return '';
  const played = new Date(latest * 1000);
  const hour = played.getHours();
  const part = hour < 5 || hour >= 21 ? 'night' : hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening';
  // Up to 5am still counts as the night before
  const dayOf = date => new Date(date.getFullYear(), date.getMonth(), date.getDate() - (date.getHours() < 5 ? 1 : 0));
  const daysAgo = Math.round((dayOf(now) - dayOf(played)) / (24 * 60 * 60 * 1000));
  if (daysAgo === 0) return part === 'night' ? 'tonight' : `this ${part}`;
  if (daysAgo === 1) return part === 'night' ? 'last night' : `yesterday ${part}`;
  if (daysAgo < 0 || daysAgo > 6) return '';
  return `${dayOf(played).toLocaleDateString('en-US', { weekday: 'long' })} ${part}`;
}

function timeAgo(seconds) {
  const minutes = Math.floor((Date.now() / 1000 - seconds) / 60);
  const say = (amount, unit) => `${amount} ${unit}${amount === 1 ? '' : 's'} ago`;
  if (minutes < 2) return 'moments ago';
  if (minutes < 60) return say(minutes, 'minute');
  if (minutes < 60 * 24) return say(Math.floor(minutes / 60), 'hour');
  return say(Math.floor(minutes / 60 / 24), 'day');
}

// Kept until the songs change, so a refresh partway through doesn't repeat a verdict
let keptVerdicts = { songs: '', lines: [] };

// Five ways to tell it: the songs in the order he played them, then a verdict on the latest.
// detail and lyrics are the findCover() and findMood() results for the latest song.
function listeningAnswers(songs, detail, lyrics) {
  const join = items => items.length < 2
    ? items.join('')
    : items.slice(0, -1).join(', ') + ' and ' + items[items.length - 1];
  const bold = song => `<b>${escapeTags(song.title)}</b>`;
  const latest = `${bold(songs[0])} by ${escapeTags(songs[0].artist)}`;
  const [first, ...middle] = songs.slice(1).reverse().map(bold);
  const via = (before, after = '') => middle.length ? before + join(middle) + after : '';
  const time = sessionTime(songs);
  const ago = timeAgo(songs[0].playedAt);

  const answers = first ? [
    `🎧 - Picture it: ${time ? `${time}, headphones on.` : 'headphones on, world off.'} Adé starts with ${first}${via(', drifts through ', ',')} and lands on ${latest}.`,
    `🕵️ - I followed the trail. It starts at ${first}${via(', passes ', ',')} and ends at ${latest}.`,
    `🎶 - Adé had the aux. First came ${first}${via(', then ', ',')} and now it's ${latest}.`,
    `📻 - You're listening to Adé FM. We opened with ${first}${via(', followed by ')}. Our latest spin is ${latest}.`,
    `🗒️ - Listening report, last updated ${ago}. Adé warmed up with ${first}${via(', worked through ', ',')} and finished on ${latest}.`
  ] : [
    `🎧 - Picture it: headphones on, world off. Adé puts on ${latest}.`,
    `🕵️ - I followed the trail, and it leads to ${latest}.`,
    `🎶 - Adé had the aux, and he went with ${latest}.`,
    `📻 - You're listening to Adé FM. Our latest spin is ${latest}.`,
    `🗒️ - Listening report, last updated ${ago}. On the record: ${latest}.`
  ];

  const current = JSON.stringify([songs.map(song => [song.key, song.plays]), !!detail, lyrics || '']);
  if (keptVerdicts.songs !== current) {
    keptVerdicts = { songs: current, lines: songVerdicts(songs, detail, lyrics, answers.length) };
  }
  return answers.map((answer, i) => `${answer} ${keptVerdicts.lines[i]}`);
}

async function loadListening() {
  if (Date.now() - listeningLoadedAt < LISTENING_MAX_AGE) return;
  listeningLoadedAt = Date.now();
  // ListenBrainz now and then answers with a browser check instead of data, so try a few times, waiting longer each time
  for (let attempt = 0; attempt < 4; attempt++) {
    if (attempt) await new Promise(resolve => setTimeout(resolve, attempt * 1000));
    try {
      const response = await fetch(LISTENING_URL);
      if (!response.ok) throw new Error('ListenBrainz returned ' + response.status);
      const data = await response.json();
      const songs = pickSongs(data.payload.listens, 5);
      if (songs.length) {
        recentSongs = songs;
        if (!songDetails.has(songs[0].key)) aiAnswers["3"] = listeningAnswers(songs);
        songs.forEach(findCover); // so the covers are ready to show
        // Once the latest song's genre, year and lyrics are in, write them again with a better-informed verdict
        const [detail, lyrics] = await Promise.all([findCover(songs[0]), findMood(songs[0])]);
        aiAnswers["3"] = listeningAnswers(songs, detail, lyrics);
      }
      return;
    } catch (error) {
      // Fall through to the retry
    }
  }
  listeningLoadedAt = 0; // let the next click try again
}

function hideRecentSongs() {
  const list = document.getElementById('recentSongs');
  if (list) list.remove();
}

function showRecentSongs(songs) {
  hideRecentSongs();
  const wrapper = document.querySelector('#output .typer-wrapper');
  if (!wrapper || !songs.length) return;

  const list = document.createElement('ul');
  list.id = 'recentSongs';
  list.setAttribute('aria-label', 'Recently played songs');
  songs.forEach((song, index) => {
    const item = document.createElement('li');
    item.style.animationDelay = index * 70 + 'ms';
    const link = document.createElement('a');
    link.title = `${song.title} by ${song.artist}`; // full name when the text is cut off
    const cover = document.createElement('span');
    cover.className = 'song-cover';
    cover.textContent = '♪'; // stays if no artwork is found
    cover.setAttribute('aria-hidden', 'true');
    const title = document.createElement('span');
    title.className = 'song-title';
    title.textContent = song.title;
    const artist = document.createElement('span');
    artist.className = 'song-artist';
    artist.textContent = song.artist;
    const text = document.createElement('span');
    text.className = 'song-text';
    text.append(title, artist);
    link.append(cover, text);
    item.append(link);
    list.append(item);

    findCover(song).then(found => {
      if (!found) return;
      link.href = found.link;
      link.target = '_blank';
      link.rel = 'noopener';
      const image = new Image();
      image.alt = '';
      image.className = 'loaded'; // the page hides images without this class
      image.onload = () => cover.replaceChildren(image);
      image.src = found.image;
    });
  });
  wrapper.after(list);
}

if (document.querySelector('.radio-pill[data-value="3"]')) loadListening();

// Track answer indices for each question - randomize initial indices
let answerIndices = {
  "2": Math.floor(Math.random() * aiAnswers["2"].length),
  "3": Math.floor(Math.random() * aiAnswers["3"].length),
  "4": Math.floor(Math.random() * aiAnswers["4"].length)
};

// Store the initial random indices for resetting
let initialIndices = { ...answerIndices };

// Track which answers have been shown for each question
let shownAnswers = {
  "2": new Set(),
  "3": new Set(),
  "4": new Set()
};

// Helper function to check if all answers have been shown
function allAnswersShown(questionId) {
  return shownAnswers[questionId].size >= aiAnswers[questionId].length;
}

// Helper function to mark an answer as shown
function markAnswerAsShown(questionId, answerIndex) {
  shownAnswers[questionId].add(answerIndex);
}

// Helper function to reset shown answers when switching pills
function resetShownAnswers(questionId) {
  shownAnswers[questionId].clear();
}

// Disabled pills system - pills become disabled after token exhaustion
// 2 minutes for localhost, 1 hour for production
const DISABLE_DURATION_LOCALHOST = 2 * 60 * 1000; // 2 minutes in milliseconds
const DISABLE_DURATION_PRODUCTION = 60 * 60 * 1000; // 1 hour in milliseconds
let disabledPills = new Set();

// Get disable duration based on environment
function getDisableDuration() {
  if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    return DISABLE_DURATION_LOCALHOST; // 2 minutes for localhost
  }
  return DISABLE_DURATION_PRODUCTION; // 1 hour for production
}

// Load disabled pills from localStorage
function loadDisabledPills() {
  try {
    const stored = localStorage.getItem('disabledPills');
    
    if (stored) {
      const data = JSON.parse(stored);
      const now = Date.now();
      const duration = getDisableDuration();
      
      // Filter out expired disabled pills
      Object.keys(data).forEach(pillValue => {
        const disabledAt = data[pillValue];
        if (now - disabledAt < duration) {
          disabledPills.add(pillValue);
        }
      });
      
      // Update localStorage with only non-expired pills
      const validData = {};
      disabledPills.forEach(pillValue => {
        validData[pillValue] = data[pillValue];
      });
      localStorage.setItem('disabledPills', JSON.stringify(validData));
    }
  } catch (e) {
    console.error('Error loading disabled pills:', e);
  }
}

// Save disabled pill to localStorage
function disablePill(pillValue) {
  disabledPills.add(pillValue);
  try {
    const stored = localStorage.getItem('disabledPills');
    const data = stored ? JSON.parse(stored) : {};
    data[pillValue] = Date.now();
    localStorage.setItem('disabledPills', JSON.stringify(data));
  } catch (e) {
    console.error('Error saving disabled pill:', e);
  }
}

// Check if a pill is still within its disabled period
function isPillDisabled(pillValue) {
  if (!disabledPills.has(pillValue)) return false;
  
  try {
    const stored = localStorage.getItem('disabledPills');
    if (stored) {
      const data = JSON.parse(stored);
      const disabledAt = data[pillValue];
      const duration = getDisableDuration();
      
      if (disabledAt && (Date.now() - disabledAt < duration)) {
        return true;
      } else {
        // Time expired, remove from disabled set
        disabledPills.delete(pillValue);
        delete data[pillValue];
        localStorage.setItem('disabledPills', JSON.stringify(data));
        return false;
      }
    }
  } catch (e) {
    console.error('Error checking disabled pill:', e);
  }
  return false;
}

// Apply disabled state to pills (visual only - still clickable)
function updatePillStates() {
  const pills = document.querySelectorAll('.radio-pill');
  pills.forEach(pill => {
    const pillValue = pill.getAttribute('data-value');
    if (isPillDisabled(pillValue)) {
      pill.classList.add('disabled');
      pill.style.opacity = '0.7';
      pill.style.cursor = 'pointer'; // Keep clickable
      // Remove pointer-events blocking to allow clicks
    } else {
      pill.classList.remove('disabled');
      pill.style.opacity = '';
      pill.style.cursor = '';
    }
  });
}

function showThinkingState(callback) {
  const typedTextElement = document.getElementById('typedText');
  const aiAvatar = document.querySelector('.ai-avatar');
  
  if (typedTextElement && aiAvatar) {
    // Clear content and prepare for animation
    typedTextElement.innerHTML = '';
    typedTextElement.style.opacity = '0';
    typedTextElement.style.transform = 'translateY(10px)';
    
    // Add golden pulsing border to avatar
    aiAvatar.classList.add('thinking');
    
    // Start dial-up sound effect
    typingFeedback.init();
    typingFeedback.startDialUp();
    
    // Small delay then fade in thinking text
    setTimeout(() => {
      typedTextElement.innerHTML = 'Thinking...';
      typedTextElement.style.transition = 'opacity 0.4s ease-out, transform 0.4s ease-out';
      typedTextElement.style.opacity = '1';
      typedTextElement.style.transform = 'translateY(0)';
    }, 100);
    
    // Wait 4 seconds, then execute callback
    thinkingTimeout = setTimeout(() => {
      // Stop dial-up sound
      typingFeedback.stopDialUp();
      
      // Remove thinking state
      aiAvatar.classList.remove('thinking');
      // Reset styles for typewriter
      typedTextElement.style.transition = '';
      typedTextElement.style.opacity = '';
      typedTextElement.style.transform = '';
      // Clear timeout reference
      thinkingTimeout = null;
      // Execute the callback (usually typeWriter)
      callback();
    }, 4000);
  } else {
    // Fallback if elements don't exist
    callback();
  }
}

// Think, type the selected pill's current answer, then offer another or run out of tokens
function answerSelectedPill() {
  hideRecentSongs();
  if (selectedValue === '3') loadListening();
  showThinkingState(() => {
    // Picked after thinking, so freshly loaded listening is included
    const currentAnswer = aiAnswers[selectedValue][answerIndices[selectedValue]];
    const songs = selectedValue === '3' ? recentSongs : [];
    disableUnselectedPills();
    // These answers are longer, so he types them a little faster
    typeWriter(currentAnswer, typedTextElement, selectedValue === '3' ? 38 : 50, () => {
      showRecentSongs(songs);
      markAnswerAsShown(selectedValue, answerIndices[selectedValue]);
      // Show redo button only if there are unshown variations
      if (!allAnswersShown(selectedValue)) {
        enableAllPills();
        showRedoButton();
      } else {
        // Show tokens alert when all answers are exhausted
        showTokensAlert();
        // Disable this pill for 1 hour
        disablePill(selectedValue);
        // Enable all pills first, then update states (so other pills become clickable)
        enableAllPills();
        updatePillStates();
      }
    });
  });
}

function typeWriter(text, element, baseSpeed = 35, callback = null) {
  let i = 0;
  element.innerHTML = '';
  
  // Initialize typing feedback (audio context needs user interaction)
  typingFeedback.init();
  
  // Parse HTML into tokens (text and tags)
  const tokens = [];
  let currentIndex = 0;
  
  while (currentIndex < text.length) {
    const nextTagStart = text.indexOf('<', currentIndex);
    
    if (nextTagStart === -1) {
      // No more tags, add remaining text character by character
      const remainingText = text.substring(currentIndex);
      for (let char of remainingText) {
        tokens.push({ type: 'char', content: char });
      }
      break;
    }
    
    // Add characters before the tag
    const beforeTag = text.substring(currentIndex, nextTagStart);
    for (let char of beforeTag) {
      tokens.push({ type: 'char', content: char });
    }
    
    // Find the end of the tag
    const nextTagEnd = text.indexOf('>', nextTagStart);
    if (nextTagEnd !== -1) {
      const tagContent = text.substring(nextTagStart, nextTagEnd + 1);
      tokens.push({ type: 'tag', content: tagContent });
      currentIndex = nextTagEnd + 1;
    } else {
      // Malformed tag, treat as regular character
      tokens.push({ type: 'char', content: text.charAt(nextTagStart) });
      currentIndex = nextTagStart + 1;
    }
  }
  
  let currentHTML = '';
  
  function getVariableSpeed(token, nextToken) {
    // Base speed with natural variation
    let speed = baseSpeed + Math.random() * 15 - 7; // ±7ms variation
    
    if (token.type === 'char') {
      const char = token.content;
      
      // Longer pauses after sentences
      if (char === '.' || char === '!' || char === '?') {
        speed += 200 + Math.random() * 100; // 200-300ms pause
      }
      // Medium pauses after commas and colons
      else if (char === ',' || char === ':' || char === ';') {
        speed += 80 + Math.random() * 40; // 80-120ms pause
      }
      // Short pause after dashes and quotes
      else if (char === '-' || char === '"' || char === "'" || char === ')') {
        speed += 40 + Math.random() * 20; // 40-60ms pause
      }
      // Slightly faster for spaces (natural reading flow)
      else if (char === ' ') {
        speed *= 1;
      }
      // Faster for common letters
      else if ('eaiotnshrdlu'.includes(char.toLowerCase())) {
        speed *= 0.9;
      }
    }
    // Tags appear instantly
    else if (token.type === 'tag') {
      speed = 0;
    }
    
    return Math.max(speed, 15); // Minimum 15ms
  }
  
  function type() {
    if (i < tokens.length) {
      const token = tokens[i];
      const nextToken = tokens[i + 1];
      
      // Build the HTML string
      currentHTML += token.content;
      
      // Set the innerHTML to parse HTML properly
      element.innerHTML = currentHTML;
      
      // Trigger haptic/audio feedback for characters (not HTML tags)
      if (token.type === 'char') {
        typingFeedback.onCharTyped(token.content);
      }
      
      i++;
      
      // Get variable speed for more natural flow
      const delay = getVariableSpeed(token, nextToken);
      setTimeout(type, delay);
    } else {
      // Typing completed, call callback if provided and not disabled
      if (callback && !element.dataset.disabled) {
        setTimeout(callback, 300); // Small delay before showing redo button
      }
    }
  }
  type();
}

// AI Answer Machine event listeners
const generateBtn = document.getElementById('actionButton');
const clearBtn = document.getElementById('secondaryButton');
const radioPills = document.querySelectorAll('.radio-pill');
const typedTextElement = document.getElementById('typedText');
let selectedValue = null;
let isTyping = false;
let thinkingTimeout = null;

// Initialize disabled pills system on page load
if (radioPills.length > 0) {
  loadDisabledPills();
  updatePillStates();
  
  // Check every minute to update pill states (in case hour expires)
  setInterval(() => {
    updatePillStates();
  }, 60000); // 60 seconds
}

// Debug functions for localhost development
if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
  window.clearDisabledPills = function() {
    disabledPills.clear();
    localStorage.removeItem('disabledPills');
    updatePillStates();
    console.log('All disabled pills cleared for testing');
  };
  
  window.resetHomepageAnimation = function() {
    localStorage.removeItem('hasSeenHomepageAnimation');
    console.log('Homepage animation flag reset - refresh to see animation again');
  };
}

// Functions to manage pill states during typing
function disableUnselectedPills() {
  isTyping = true;
  radioPills.forEach(pill => {
    if (!pill.classList.contains('selected')) {
      pill.style.opacity = '0.5';
      pill.style.cursor = 'not-allowed';
      pill.style.pointerEvents = 'none';
    }
  });
}

function enableAllPills() {
  isTyping = false;
  radioPills.forEach(pill => {
    pill.style.opacity = '';
    pill.style.cursor = '';
    pill.style.pointerEvents = '';
  });
}

function clearThinkingState() {
  hideRecentSongs();

  // Clear any pending thinking timeout
  if (thinkingTimeout) {
    clearTimeout(thinkingTimeout);
    thinkingTimeout = null;
  }
  
  // Stop dial-up sound if playing
  typingFeedback.stopDialUp();
  
  // Remove thinking state from avatar
  const aiAvatar = document.querySelector('.ai-avatar');
  if (aiAvatar) {
    aiAvatar.classList.remove('thinking');
  }
  
  // Clear and reset typed text element
  const typedTextElement = document.getElementById('typedText');
  if (typedTextElement) {
    typedTextElement.innerHTML = '';
    typedTextElement.style.transition = '';
    typedTextElement.style.opacity = '';
    typedTextElement.style.transform = '';
  }
}

// Redo button functions
function createTokensAlert() {
  const alert = document.createElement('div');
  alert.id = 'tokensAlert';
  alert.className = 'tokens-alert';
  alert.innerHTML = `
    <svg width="16" height="16" viewBox="0 0 24 25" fill="none" xmlns="http://www.w3.org/2000/svg" transform="rotate(0 0 0)">
      <path opacity="0.4" d="M12.7516 3.50098C12.7516 3.08676 12.4158 2.75098 12.0016 2.75098C11.5874 2.75098 11.2516 3.08676 11.2516 3.50098V4.28801C7.46161 4.6643 4.5016 7.86197 4.5016 11.751V14.865L3.80936 16.7109C3.25776 18.1819 4.34514 19.751 5.9161 19.751H18.0871C19.658 19.7509 20.7454 18.1819 20.1938 16.7109L19.5016 14.865V11.751C19.5016 7.86197 16.5416 4.6643 12.7516 4.28801V3.50098Z" fill="#947b57"/>
      <path d="M14.8736 20.751H9.12622C9.55878 21.918 10.6824 22.7495 11.9999 22.7495C13.3175 22.7495 14.4411 21.918 14.8736 20.751Z" fill="#947b57"/>
    </svg>
    <div class="tokens-divider"></div>
    <span>You've run out of tokens for this conversation. To learn more, reach out to adeobayomi@gmail.com</span>
    <button type="button" class="email-copy-btn tokens-copy-btn" aria-label="Copy email address">
      <svg class="copy-icon" width="16" height="16" viewBox="0 0 24 25" fill="none" xmlns="http://www.w3.org/2000/svg" transform="rotate(0 0 0)">
        <path opacity="0.4" d="M7.19447 4.625C7.16931 4.78798 7.15625 4.95497 7.15625 5.125C7.15625 6.91992 8.61132 8.375 10.4062 8.375H13.5937C15.3887 8.375 16.8438 6.91992 16.8437 5.12499C16.8437 4.95496 16.8307 4.78798 16.8055 4.625H17.25C18.4926 4.625 19.5 5.63236 19.5 6.875L19.5 20.625C19.5 21.8676 18.4926 22.875 17.25 22.875H6.75C5.50736 22.875 4.5 21.8676 4.5 20.625V6.875C4.5 5.63236 5.50736 4.625 6.75 4.625H7.19447Z" fill="#947b57"/>
        <path d="M10.4063 2.875C9.16361 2.875 8.15625 3.88236 8.15625 5.125C8.15625 6.36764 9.16361 7.375 10.4062 7.375H13.5937C14.8364 7.375 15.8438 6.36764 15.8437 5.125C15.8437 3.88236 14.8364 2.875 13.5937 2.875H10.4063Z" fill="#947b57"/>
      </svg>
      <svg class="copy-success-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" transform="rotate(0 0 0)">
        <path d="M19.5455 6.4965C19.9848 6.93584 19.9848 7.64815 19.5455 8.08749L10.1286 17.5043C9.6893 17.9437 8.97699 17.9437 8.53765 17.5043L4.45451 13.4212C4.01517 12.9819 4.01516 12.2695 4.4545 11.8302C4.89384 11.3909 5.60616 11.3909 6.0455 11.8302L9.33315 15.1179L17.9545 6.4965C18.3938 6.05716 19.1062 6.05716 19.5455 6.4965Z" fill="#947b57"/>
      </svg>
    </button>
  `;
  return alert;
}

function showTokensAlert(skipAnimation = false) {
  let tokensAlert = document.getElementById('tokensAlert');
  const isFirstTime = !tokensAlert;
  
  if (!tokensAlert) {
    tokensAlert = createTokensAlert();
    const output = document.getElementById('output');
    if (output) {
      output.appendChild(tokensAlert);
    }
    
    // Add copy functionality to the tokens alert
    const tokensCopyBtn = tokensAlert.querySelector('.tokens-copy-btn');
    if (tokensCopyBtn) {
      tokensCopyBtn.addEventListener('click', function() {
        const copyIcon = this.querySelector('.copy-icon');
        const copySuccessIcon = this.querySelector('.copy-success-icon');
        const emailAddress = 'adeobayomi@gmail.com';
        
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(emailAddress).then(() => {
            // Show success feedback - scale out copy icon, scale in checkmark
            copyIcon.style.opacity = '0';
            copyIcon.style.transform = 'scale(0.8)';
            copySuccessIcon.style.opacity = '1';
            copySuccessIcon.style.transform = 'scale(1)';
            
            // Play swoosh sound
            typingFeedback.init();
            typingFeedback.playSwoosh();
            
            setTimeout(() => {
              copyIcon.style.opacity = '1';
              copyIcon.style.transform = 'scale(1)';
              copySuccessIcon.style.opacity = '0';
              copySuccessIcon.style.transform = 'scale(0.8)';
            }, 2000);
          }).catch(() => {
            // Fallback for clipboard API failure
            fallbackCopyTextToClipboard(emailAddress, copyIcon, copySuccessIcon);
          });
        } else {
          // Fallback for older browsers
          fallbackCopyTextToClipboard(emailAddress, copyIcon, copySuccessIcon);
        }
        
        function fallbackCopyTextToClipboard(text, copyIcon, copySuccessIcon) {
          const textArea = document.createElement("textarea");
          textArea.value = text;
          document.body.appendChild(textArea);
          textArea.focus();
          textArea.select();
          
          try {
            document.execCommand('copy');
            copyIcon.style.opacity = '0';
            copyIcon.style.transform = 'scale(0.8)';
            copySuccessIcon.style.opacity = '1';
            copySuccessIcon.style.transform = 'scale(1)';
            
            // Play swoosh sound
            typingFeedback.init();
            typingFeedback.playSwoosh();
            
            setTimeout(() => {
              copyIcon.style.opacity = '1';
              copyIcon.style.transform = 'scale(1)';
              copySuccessIcon.style.opacity = '0';
              copySuccessIcon.style.transform = 'scale(0.8)';
            }, 2000);
          } catch (err) {
            console.error('Fallback: Could not copy text');
          }
          
          document.body.removeChild(textArea);
        }
      });
    }
  }
  
  // Ensure alert is always visible
  tokensAlert.classList.remove('show'); // Remove first to ensure clean state
  
  // Show with or without animation based on parameters
  if (skipAnimation || !isFirstTime) {
    // Show immediately without animation for subsequent clicks
    tokensAlert.offsetHeight; // Force reflow
    tokensAlert.classList.add('show');
  } else {
    // First time showing - use fade-in animation
    tokensAlert.offsetHeight;
    setTimeout(() => {
      tokensAlert.classList.add('show');
    }, 10);
  }
}

function hideTokensAlert(skipAnimation = false) {
  const tokensAlert = document.getElementById('tokensAlert');
  if (tokensAlert) {
    if (skipAnimation) {
      // Remove immediately without animation
      if (tokensAlert.parentNode) {
        tokensAlert.parentNode.removeChild(tokensAlert);
      }
    } else {
      // Remove with fade-out animation
      tokensAlert.classList.remove('show');
      setTimeout(() => {
        if (tokensAlert.parentNode) {
          tokensAlert.parentNode.removeChild(tokensAlert);
        }
      }, 400); // Wait for animation to complete
    }
  }
}

function createRedoButton() {
  const redoBtn = document.createElement('button');
  redoBtn.id = 'redoButton';
  redoBtn.className = 'sec-btn';
  redoBtn.style.opacity = '0';
  redoBtn.style.height='0'; 
  redoBtn.style.width='34px';
  redoBtn.style.height= '34px';
  redoBtn.style.marginTop = '0';
  redoBtn.style.marginBottom = '0';
  redoBtn.style.overflow = 'hidden';
  redoBtn.style.transform = 'translateY(-10px)';
  redoBtn.style.pointerEvents = 'none';

  redoBtn.style.transition = 'opacity 0.4s ease-in-out, height 0.4s ease-in-out, transform 0.4s ease-in-out, margin 0.4s ease-in-out';
  redoBtn.innerHTML = `
   <svg width="32" height="96" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" transform="rotate(0 0 0)">
<path d="M7.17466 4.46302C8.83368 3.19001 10.8664 2.5 12.9575 2.5C15.0487 2.5 17.0814 3.19001 18.7404 4.46302C19.7896 5.26807 20.6522 6.27783 21.2815 7.42228L23.0527 6.92706C23.3449 6.84538 23.6575 6.94772 23.8447 7.18637C24.032 7.42502 24.0571 7.75297 23.9082 8.0173L22.1736 11.0983C22.076 11.2717 21.9136 11.3991 21.722 11.4527C21.5304 11.5063 21.3254 11.4815 21.1521 11.3839L18.0714 9.64919C17.8071 9.50036 17.6584 9.20697 17.6948 8.90582C17.7311 8.60466 17.9453 8.35506 18.2374 8.27338L19.7901 7.83927C19.2797 7.00108 18.6161 6.25835 17.8273 5.65305C16.4302 4.58106 14.7185 4 12.9575 4C11.1966 4 9.48486 4.58106 8.08781 5.65305C6.69076 6.72504 5.68647 8.22807 5.2307 9.92901C5.1235 10.3291 4.71225 10.5665 4.31215 10.4593C3.91205 10.3521 3.67461 9.94088 3.78182 9.54078C4.32304 7.52089 5.51565 5.73603 7.17466 4.46302Z" fill="#947b57"/>
<path d="M4.18603 12.5458C4.3776 12.4922 4.58261 12.517 4.75594 12.6146L7.83665 14.3493C8.10096 14.4981 8.2496 14.7915 8.21325 15.0927C8.17691 15.3938 7.96274 15.6434 7.6706 15.7251L6.1265 16.1568C6.63702 16.9958 7.30106 17.7392 8.09052 18.345C9.48757 19.417 11.1993 19.998 12.9602 19.998C14.7212 19.998 16.4329 19.417 17.83 18.345C19.227 17.273 20.2313 15.77 20.6871 14.069C20.7943 13.6689 21.2055 13.4315 21.6056 13.5387C22.0057 13.6459 22.2432 14.0572 22.136 14.4573C21.5947 16.4771 20.4021 18.262 18.7431 19.535C17.0841 20.808 15.0514 21.498 12.9602 21.498C10.8691 21.498 8.8364 20.808 7.17738 19.535C6.12761 18.7295 5.26458 17.719 4.63517 16.5738L2.85527 17.0714C2.56313 17.1531 2.25055 17.0507 2.06329 16.8121C1.87603 16.5734 1.85096 16.2455 1.99978 15.9812L3.73441 12.9001C3.832 12.7268 3.99445 12.5993 4.18603 12.5458Z" fill="#947b57"/>
</svg>

  `;
  
  // Add click handler
  redoBtn.addEventListener('click', function() {
    // The hidden button can still be pressed from the keyboard, so ignore it mid-answer
    if (thinkingTimeout || isTyping) return;
    if (selectedValue && aiAnswers[selectedValue]) {
      // Cycle to next answer
      answerIndices[selectedValue] = (answerIndices[selectedValue] + 1) % aiAnswers[selectedValue].length;
      
      // Hide redo button and tokens alert during typing
      hideRedoButton();
      hideTokensAlert();
      
      // Show new answer
      answerSelectedPill();
    }
  });
  
  return redoBtn;
}

function showRedoButton() {
  let redoBtn = document.getElementById('redoButton');
  
  if (!redoBtn) {
    redoBtn = createRedoButton();
    const outputDiv = document.getElementById('output');
    if (outputDiv) {
      outputDiv.appendChild(redoBtn);
      // Force reflow to ensure collapsed state is applied before animation
      redoBtn.offsetHeight;
    }
  }
  
  // Fade in with slight delay to ensure DOM is ready
  setTimeout(() => {
    // Play swoosh entrance sound
    typingFeedback.playSwoosh();
    
    redoBtn.style.height = '32px';
    redoBtn.style.marginTop = '12px';
    redoBtn.style.marginBottom = '';
    redoBtn.style.transform = 'translateY(0)';
    redoBtn.style.overflow = '';
    redoBtn.style.opacity = '1';
    redoBtn.style.pointerEvents = 'auto';
  }, 10);
}

function hideRedoButton() {
  const redoBtn = document.getElementById('redoButton');
  if (redoBtn) {
    redoBtn.style.opacity = '0';
    redoBtn.style.pointerEvents = 'none';
    redoBtn.style.transform = 'translateY(-10px)';
    redoBtn.style.height = '0';
    redoBtn.style.marginTop = '0';
    redoBtn.style.marginBottom = '0';
    redoBtn.style.overflow = 'hidden';
  }
}

// Handle radio pill selection
radioPills.forEach(pill => {
  pill.addEventListener('click', function() {
    // Play button click sound
    typingFeedback.init();
    typingFeedback.playButtonClick();
    
    // Store the selected value
    const clickedValue = this.getAttribute('data-value');
    
    // If pill is disabled, show tokens alert instead of normal flow
    if (isPillDisabled(clickedValue)) {
      // Clear any ongoing thinking state and prevent output
      clearThinkingState();
      
      // Reset typing state and enable all pills
      enableAllPills();
      
      // Clear any existing output and prevent any pending callbacks
      const typedTextElement = document.getElementById('typedText');
      if (typedTextElement) {
        typedTextElement.innerHTML = '';
        // Add a flag to prevent any pending typewriter callbacks
        typedTextElement.dataset.disabled = 'true';
      }
      
      // Still update visual selection
      radioPills.forEach(p => p.classList.remove('selected'));
      this.classList.add('selected');
      selectedValue = clickedValue;
      
      // Hide any existing redo button
      hideRedoButton();
      
      // Show tokens alert immediately (will replace existing if present)
      showTokensAlert(true);
      return;
    }
    
    // Prevent clicking on already active pill or during typing (but allow during thinking)
    if (selectedValue === clickedValue || isTyping) {
      return;
    }
    
    // Clear any ongoing thinking state (allows interrupting thinking to switch topics)
    clearThinkingState();
    
    // Clear disabled flag to allow normal operation
    const typedTextElement = document.getElementById('typedText');
    if (typedTextElement) {
      delete typedTextElement.dataset.disabled;
    }
    
    // Reset to initial random index when switching to a different pill
    answerIndices[clickedValue] = initialIndices[clickedValue];
    
    // Reset shown answers tracking for the new pill
    resetShownAnswers(clickedValue);
    
    // Remove selected class from all pills
    radioPills.forEach(p => p.classList.remove('selected'));
    
    // Add selected class to clicked pill
    this.classList.add('selected');
    
    // Update selected value
    selectedValue = clickedValue;
    
    // Hide redo button and tokens alert when switching pills
    hideRedoButton();
    hideTokensAlert(true); // Skip animation for immediate hiding
    
    // Trigger the AI response with thinking state
    if (selectedValue && aiAnswers[selectedValue] && typedTextElement) {
      answerSelectedPill();
    }
  });
});

// Handle generate button click
if (generateBtn) {
  generateBtn.addEventListener('click', function() {
    if (selectedValue && aiAnswers[selectedValue]) {
      hideRedoButton();
      hideTokensAlert();
      answerSelectedPill();
    }
  });
}

// Handle clear button click
if (clearBtn) {
  clearBtn.addEventListener('click', function() {
    if (typedTextElement) {
      typedTextElement.innerHTML = '';
      hideRecentSongs();
      // Hide and remove redo button and tokens alert
      hideRedoButton();
      hideTokensAlert();
      setTimeout(() => {
        const redoBtn = document.getElementById('redoButton');
        if (redoBtn) {
          redoBtn.remove();
        }
      }, 300);
      // Optionally clear selection
      radioPills.forEach(p => p.classList.remove('selected'));
      selectedValue = null;
    }
  });
}

// Analogy refresh functionality for bertie-sidekick.html
if (window.location.pathname.includes('bertie-sidekick')) {
  const analogyText = document.getElementById('analogy-text');
  const refreshBtn = document.getElementById('analogy-refresh');
  
  if (analogyText && refreshBtn) {
    const analogies = [
      "<i><b>LeBron James is to the Lakers</b></i>",
      "<i><b>Serena Williams is to tennis</b></i>",
      "<i><b>Messi is to football</b></i>",
"<i><b>Coco Chanel is to fashion</b></i>",
"<i><b>Michael Jackson is to pop music</b></i>",
      
    ];
    
    let currentIndex = 0;
    
    refreshBtn.addEventListener('click', function() {
      // Cycle to next analogy
      currentIndex = (currentIndex + 1) % analogies.length;
      
      // Add fade effect
      analogyText.style.opacity = '0.5';
      analogyText.style.transform = 'translateY(-2px)';
      analogyText.style.transition = 'opacity 0.15s ease, transform 0.15s ease';
      
      setTimeout(() => {
        analogyText.innerHTML = analogies[currentIndex];
        analogyText.style.opacity = '1';
        analogyText.style.transform = 'translateY(0)';
      }, 150);
    });
  }
}
