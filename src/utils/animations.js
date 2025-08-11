// Enhanced animations and interactions
export const initializeAnimations = () => {
    // Scroll animation observer with staggered reveal
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                // Add staggered delay based on index for groups of elements
                setTimeout(() => {
                    entry.target.classList.add('animate');
                }, index * 100); // 100ms stagger between elements
            }
        });
    }, observerOptions);

    // Observe all elements with scroll-animate class
    document.querySelectorAll('.scroll-animate').forEach(el => {
        observer.observe(el);
    });
    
    // Add page transition class to main content
    const mainContent = document.querySelector('.main-content');
    if (mainContent) {
        mainContent.classList.add('page-transition-container');
    }

    // Smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Enhanced form interactions
    const formInputs = document.querySelectorAll('.form_container input, .form_container textarea, .form_container select');
    
    formInputs.forEach(input => {
        input.addEventListener('focus', function() {
            this.parentElement.classList.add('focused');
        });
        
        input.addEventListener('blur', function() {
            if (!this.value) {
                this.parentElement.classList.remove('focused');
            }
        });
    });

    // Parallax effect for hero background
    const heroBackground = document.querySelector('.hero_bg_box img');
    if (heroBackground) {
        window.addEventListener('scroll', function() {
            const scrolled = window.pageYOffset;
            const rate = scrolled * -0.5;
            heroBackground.style.transform = `translateY(${rate}px)`;
        });
    }

    // Add stagger animation to elements
    function staggerAnimation(elements, delay = 100) {
        elements.forEach((element, index) => {
            element.style.animationDelay = `${index * delay}ms`;
        });
    }

    // Apply stagger to service boxes
    staggerAnimation(document.querySelectorAll('.service_section .service-box'));
    
    // Apply stagger to country boxes
    staggerAnimation(document.querySelectorAll('.country_section .country-box'));

    // Apply stagger to cards
    staggerAnimation(document.querySelectorAll('.card-enhanced'));
};

// Counter animation function
export const animateCounter = (element, target, duration = 2000) => {
    let start = 0;
    const increment = target / (duration / 16);
    
    const timer = setInterval(() => {
        start += increment;
        element.textContent = Math.floor(start);
        
        if (start >= target) {
            element.textContent = target;
            clearInterval(timer);
        }
    }, 16);
};

// Page transition handler
const handlePageTransitions = () => {
    // Handle link clicks for page transitions
    document.querySelectorAll('a:not([target="_blank"]):not([href^="#"]):not([href^="mailto:"])').forEach(link => {
        link.addEventListener('click', (e) => {
            // Only handle internal links
            if (link.hostname === window.location.hostname) {
                const currentPath = window.location.pathname;
                const newPath = link.pathname;
                
                // Don't transition if it's the same page
                if (currentPath !== newPath) {
                    e.preventDefault();
                    
                    // Add exit animation class
                    document.body.classList.add('page-transitioning');
                    const mainContent = document.querySelector('.main-content');
                    if (mainContent) {
                        mainContent.classList.add('page-exit');
                        
                        // Navigate after animation completes
                        setTimeout(() => {
                            window.location.href = link.href;
                        }, 500); // Match this with your CSS transition duration
                    } else {
                        window.location.href = link.href;
                    }
                }
            }
        });
    });
    
    // Add entrance animation when page loads
    window.addEventListener('pageshow', () => {
        document.body.classList.remove('page-transitioning');
        const mainContent = document.querySelector('.main-content');
        if (mainContent) {
            mainContent.classList.add('page-enter');
            // Remove the class after animation completes
            setTimeout(() => {
                mainContent.classList.remove('page-enter');
            }, 500); // Match this with your CSS transition duration
        }
    });
};

// Initialize animations when DOM is loaded
export const setupAnimations = () => {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            initializeAnimations();
            handlePageTransitions();
        });
    } else {
        initializeAnimations();
        handlePageTransitions();
    }
};