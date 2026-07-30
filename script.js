/* ==========================================================================
   Rajpal Medical Stores - JavaScript Logic
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  // --- 1. Sticky Navigation Header ---
  const header = document.querySelector('header');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });

  // --- 2. Mobile Menu Navigation ---
  const mobileNavToggle = document.getElementById('mobileNavToggle');
  const navMenu = document.getElementById('navMenu');
  const navLinks = document.querySelectorAll('.nav-link');

  mobileNavToggle.addEventListener('click', () => {
    mobileNavToggle.classList.toggle('active');
    navMenu.classList.toggle('active');
  });

  // Close menu when a navigation link is clicked
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      mobileNavToggle.classList.remove('active');
      navMenu.classList.remove('active');
    });
  });

  // --- 3. Scroll Reveal Animations (Intersection Observer) ---
  const revealElements = document.querySelectorAll('.reveal');
  
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
          observer.unobserve(entry.target); // Stop observing once animated
        }
      });
    }, {
      threshold: 0.15,
      rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(el => revealObserver.observe(el));
  } else {
    // Fallback if IntersectionObserver is not supported
    revealElements.forEach(el => el.classList.add('active'));
  }

  // --- 4. Active Section Highlighting in Navigation ---
  const sections = document.querySelectorAll('section');
  
  window.addEventListener('scroll', () => {
    let currentSectionId = 'home';
    const scrollPosition = window.scrollY + 120; // Offset for header height

    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.offsetHeight;
      if (scrollPosition >= sectionTop && scrollPosition < (sectionTop + sectionHeight)) {
        currentSectionId = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${currentSectionId}`) {
        link.classList.add('active');
      }
    });
  });

  // --- 5. Toast Notification System ---
  const toastContainer = document.getElementById('toastContainer');

  function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast ${type === 'error' ? 'toast-error' : ''}`;
    
    const iconClass = type === 'success' ? 'fa-solid fa-circle-check' : 'fa-solid fa-triangle-exclamation';
    
    toast.innerHTML = `
      <i class="${iconClass} toast-icon"></i>
      <span class="toast-message">${message}</span>
    `;

    toastContainer.appendChild(toast);

    // Trigger transition reflow
    setTimeout(() => {
      toast.classList.add('show');
    }, 10);

    // Hide and remove after delay
    setTimeout(() => {
      toast.classList.remove('show');
      // Wait for exit transition to finish before removing from DOM
      setTimeout(() => {
        toast.remove();
      }, 400);
    }, 4000);
  }

  // --- 6. Product Searching & Filtering ---
  const productSearch = document.getElementById('productSearch');
  const filterTabs = document.querySelectorAll('.filter-tab');
  const productsGrid = document.getElementById('productsGrid');
  const productCards = document.querySelectorAll('.product-card');

  let activeFilter = 'all';
  let searchQuery = '';

  // Setup "No Results" element
  const noResultsDiv = document.createElement('div');
  noResultsDiv.className = 'no-products-found';
  noResultsDiv.style.display = 'none';
  noResultsDiv.innerHTML = `
    <i class="fa-solid fa-face-frown"></i>
    <h3>No Products Found</h3>
    <p>We couldn't find any products matching your selection. Try searching for something else or browse another category!</p>
  `;
  productsGrid.appendChild(noResultsDiv);

  function filterProducts() {
    let visibleCount = 0;

    productCards.forEach(card => {
      const category = card.getAttribute('data-category');
      const name = card.querySelector('.product-name').textContent.toLowerCase();
      const matchSearch = name.includes(searchQuery);
      const matchFilter = (activeFilter === 'all' || category === activeFilter);

      if (matchSearch && matchFilter) {
        card.style.display = 'flex';
        visibleCount++;
        // Trigger reveal manually if filtered in to make sure user sees it
        card.classList.add('active');
      } else {
        card.style.display = 'none';
      }
    });

    if (visibleCount === 0) {
      noResultsDiv.style.display = 'block';
    } else {
      noResultsDiv.style.display = 'none';
    }
  }

  // Search input handler
  productSearch.addEventListener('input', (e) => {
    searchQuery = e.target.value.toLowerCase().trim();
    filterProducts();
  });

  // Category filter tabs handler
  filterTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      filterTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      activeFilter = tab.getAttribute('data-filter');
      filterProducts();
    });
  });

  // --- 7. Order Inquiry Modal Logic ---
  const orderModal = document.getElementById('orderModal');
  const modalCloseBtn = document.getElementById('modalCloseBtn');
  const modalProductName = document.getElementById('modalProductName');
  const modalProductPrice = document.getElementById('modalProductPrice');
  const modalProductIcon = document.getElementById('modalProductIcon');
  const orderForm = document.getElementById('orderForm');

  // Open modal handler
  document.addEventListener('click', (e) => {
    const buyBtn = e.target.closest('.buy-now-btn');
    if (!buyBtn) return;

    const productName = buyBtn.getAttribute('data-product');
    const productPrice = buyBtn.getAttribute('data-price');
    
    // Extract SVG from parent product card image area
    const card = buyBtn.closest('.product-card');
    const svgIcon = card.querySelector('.product-image-area svg').cloneNode(true);
    
    // Prepare Modal Fields
    modalProductName.textContent = productName;
    modalProductPrice.textContent = productPrice;
    
    // Clear and insert product SVG illustration
    modalProductIcon.innerHTML = '';
    modalProductIcon.appendChild(svgIcon);

    // Open Modal
    orderModal.classList.add('active');
    document.body.style.overflow = 'hidden'; // Stop scrolling background
  });

  // Close modal handler
  function closeModal() {
    orderModal.classList.remove('active');
    document.body.style.overflow = 'auto';
    orderForm.reset();
  }

  modalCloseBtn.addEventListener('click', closeModal);
  orderModal.addEventListener('click', (e) => {
    if (e.target === orderModal) {
      closeModal();
    }
  });

  // --- 8. Form Validation & Submission Handling ---

  // Order Form Submit
  orderForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('orderName').value.trim();
    const phone = document.getElementById('orderPhone').value.trim();
    const qty = document.getElementById('orderQuantity').value;
    const delivery = document.getElementById('deliveryType').value;
    const pName = modalProductName.textContent;

    if (!name || !phone) {
      showToast('Please fill in all required fields.', 'error');
      return;
    }

    if (phone.length < 8) {
      showToast('Please enter a valid phone number.', 'error');
      return;
    }

    // Success notification
    showToast(`Order inquiry submitted successfully for ${qty}x ${pName}! We will call you shortly.`);
    closeModal();
  });

  // Contact Form Submit
  const contactForm = document.getElementById('contactForm');
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('contactName').value.trim();
    const phone = document.getElementById('contactPhone').value.trim();
    const message = document.getElementById('contactMessage').value.trim();

    if (!name || !phone || !message) {
      showToast('Please fill in all required fields (*).', 'error');
      return;
    }

    if (phone.length < 8) {
      showToast('Please enter a valid phone number.', 'error');
      return;
    }

    // Success message
    showToast('Your message has been sent. Rajpal Pharmacy will contact you soon!');
    contactForm.reset();
  });

  // Newsletter Form Submit
  const newsletterForm = document.getElementById('newsletterForm');
  newsletterForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const email = document.getElementById('newsletterEmail').value.trim();
    
    // Simple email regex
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!email || !emailRegex.test(email)) {
      showToast('Please enter a valid email address.', 'error');
      return;
    }

    showToast('Thank you for subscribing to our newsletter!');
    newsletterForm.reset();
  });

});
