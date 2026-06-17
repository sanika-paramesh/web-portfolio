document.addEventListener('DOMContentLoaded', () => {
    // 1. Custom Interactive Cursor (Desktop Only)
    const cursor = document.querySelector('.custom-cursor');
    const cursorDot = document.querySelector('.custom-cursor-dot');
    
    // Check if device supports hover interactions (not touch-only)
    if (window.matchMedia('(pointer: coarse)').matches) {
        if (cursor) cursor.style.display = 'none';
        if (cursorDot) cursorDot.style.display = 'none';
    } else {
        document.addEventListener('mousemove', (e) => {
            if (cursor && cursorDot) {
                cursor.style.left = e.clientX + 'px';
                cursor.style.top = e.clientY + 'px';
                cursorDot.style.left = e.clientX + 'px';
                cursorDot.style.top = e.clientY + 'px';
            }
        });

        // Interactive states: expand cursor when hovering over clickable selectors
        const clickables = document.querySelectorAll('a, button, input, textarea, .btn-filter, .project-card, .theme-switch');
        clickables.forEach(item => {
            item.addEventListener('mouseenter', () => {
                if (cursor) {
                    cursor.style.width = '35px';
                    cursor.style.height = '35px';
                    cursor.style.borderColor = 'var(--accent-cyan)';
                    cursor.style.backgroundColor = 'rgba(6, 182, 212, 0.08)';
                }
            });
            item.addEventListener('mouseleave', () => {
                if (cursor) {
                    cursor.style.width = '20px';
                    cursor.style.height = '20px';
                    cursor.style.borderColor = 'var(--accent-indigo)';
                    cursor.style.backgroundColor = 'transparent';
                }
            });
        });
    }

    // 2. Scroll Depth Tracker & Sticky Navigation Spacing
    const scrollProgress = document.getElementById('scroll-progress');
    const navbar = document.querySelector('.navbar');

    window.addEventListener('scroll', () => {
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        if (docHeight > 0) {
            const percentage = (window.scrollY / docHeight) * 100;
            if (scrollProgress) scrollProgress.style.width = percentage + '%';
        }

        if (window.scrollY > 50) {
            navbar.classList.add('py-2', 'shadow-lg');
            navbar.classList.remove('py-3');
        } else {
            navbar.classList.add('py-3');
            navbar.classList.remove('py-2', 'shadow-lg');
        }
    });

    // 3. Theme Selector Logic (Dark vs Light)
    const themeToggle = document.getElementById('theme-toggle');
    const activeTheme = localStorage.getItem('theme') || 'dark';

    // Apply the active theme on load
    document.documentElement.setAttribute('data-theme', activeTheme);
    if (activeTheme === 'light' && themeToggle) {
        themeToggle.checked = true;
    }

    if (themeToggle) {
        themeToggle.addEventListener('change', function() {
            if (this.checked) {
                document.documentElement.setAttribute('data-theme', 'light');
                localStorage.setItem('theme', 'light');
            } else {
                document.documentElement.setAttribute('data-theme', 'dark');
                localStorage.setItem('theme', 'dark');
            }
        });
    }

    // 4. Subtitle Typewriter Loop
    const typingSpan = document.querySelector(".typed-text");
    const phrases = ["Creative Web Developer", "UI/UX Design Enthusiast", "19-Year-Old Tech Learner", "Problem Solver"];
    const typeDelay = 100;
    const eraseDelay = 55;
    const wordPause = 2000;
    let phraseIdx = 0;
    let charIdx = 0;

    function runTypewriter() {
        if (charIdx < phrases[phraseIdx].length) {
            if (typingSpan) typingSpan.textContent += phrases[phraseIdx].charAt(charIdx);
            charIdx++;
            setTimeout(runTypewriter, typeDelay);
        } else {
            setTimeout(runEraser, wordPause);
        }
    }

    function runEraser() {
        if (charIdx > 0) {
            if (typingSpan) typingSpan.textContent = phrases[phraseIdx].substring(0, charIdx - 1);
            charIdx--;
            setTimeout(runEraser, eraseDelay);
        } else {
            phraseIdx = (phraseIdx + 1) % phrases.length;
            setTimeout(runTypewriter, typeDelay + 400);
        }
    }

    if (typingSpan && phrases.length > 0) {
        setTimeout(runTypewriter, 1000);
    }

    // 5. Scroll Reveals using Intersection Observer API
    const revealTargets = document.querySelectorAll('.reveal');
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -40px 0px'
    };

    const scrollRevealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target); // Trigger animation only once
            }
        });
    }, observerOptions);

    revealTargets.forEach(target => scrollRevealObserver.observe(target));

    // 6. Project Category Grid Filter Layout
    const filterBtns = document.querySelectorAll('.btn-filter');
    const projectBlocks = document.querySelectorAll('.project-item');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const selectedFilter = btn.getAttribute('data-filter');

            projectBlocks.forEach(card => {
                // Initial fade transition out
                card.style.opacity = '0';
                card.style.transform = 'scale(0.85)';
                
                setTimeout(() => {
                    if (selectedFilter === 'all' || card.getAttribute('data-category') === selectedFilter) {
                        card.style.display = 'block';
                        // Trigger CSS reflow to start fade in animation
                        void card.offsetWidth;
                        card.style.opacity = '1';
                        card.style.transform = 'scale(1)';
                    } else {
                        card.style.display = 'none';
                    }
                }, 300);
            });
        });
    });

    // 7. Contact Form Handling & Custom Notification Toast
    const contactForm = document.getElementById('contactForm');
    const successToast = document.getElementById('successToast');
    const toastLabel = document.getElementById('toastMessage');

    if (contactForm) {
        contactForm.addEventListener('submit', (event) => {
            event.preventDefault();

            const name = document.getElementById('formName').value;
            const email = document.getElementById('formEmail').value;
            const msg = document.getElementById('formMessage').value;

            if (!name || !email || !msg) {
                alert('Please enter values for all requested fields.');
                return;
            }

            // Simulate server delivery loading state
            const submitBtn = contactForm.querySelector('button[type="submit"]');
            const originalBtnLabel = submitBtn.innerHTML;
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Sending...';

            setTimeout(() => {
                // Trigger customized premium toast alert popup
                if (successToast) {
                    if (toastLabel) {
                        toastLabel.textContent = `Thank you, ${name}! Your email is recorded.`;
                    }
                    successToast.classList.add('show');
                    
                    // Automatically hide popup alert after 4.5 seconds
                    setTimeout(() => {
                        successToast.classList.remove('show');
                    }, 4500);
                }

                // Reset forms fields and button state
                contactForm.reset();
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalBtnLabel;
            }, 1400);
        });
    }
});
