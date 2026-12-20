document.addEventListener('DOMContentLoaded', function () {
    const root = document.documentElement;
    const header = document.getElementById('siteHeader');
    const navToggle = document.getElementById('navToggle');
    const navLinks = document.getElementById('navLinks');
    const backToTopBtn = document.getElementById('backToTop');
    const scrollProgress = document.getElementById('scrollProgress');
    const themeToggle = document.getElementById('themeToggle');
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    // ===========================
    // THEME TOGGLE
    // ===========================

    function syncThemeIcon() {
        if (!themeToggle) return;
        const isLight = root.getAttribute('data-theme') === 'light';
        const icon = themeToggle.querySelector('i');
        if (icon) {
            icon.className = isLight ? 'fas fa-moon' : 'fas fa-sun';
        }
        themeToggle.setAttribute(
            'aria-label',
            isLight ? 'Switch to dark carbon theme' : 'Switch to blueprint light theme'
        );
    }

    syncThemeIcon();

    if (themeToggle) {
        themeToggle.addEventListener('click', function () {
            const isLight = root.getAttribute('data-theme') === 'light';
            if (isLight) {
                root.removeAttribute('data-theme');
                try { localStorage.setItem('portfolio-theme', 'dark'); } catch (e) {}
            } else {
                root.setAttribute('data-theme', 'light');
                try { localStorage.setItem('portfolio-theme', 'light'); } catch (e) {}
            }
            syncThemeIcon();
        });
    }

    // ===========================
    // MOBILE MENU
    // ===========================

    function setMenuOpen(open) {
        if (!header || !navToggle) return;
        header.classList.toggle('is-open', open);
        navToggle.setAttribute('aria-expanded', String(open));
        navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }

    if (header && navToggle && navLinks) {
        navToggle.addEventListener('click', function () {
            setMenuOpen(!header.classList.contains('is-open'));
        });

        navLinks.querySelectorAll('a').forEach(function (link) {
            link.addEventListener('click', function () {
                setMenuOpen(false);
            });
        });

        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && header.classList.contains('is-open')) {
                setMenuOpen(false);
                navToggle.focus();
            }
        });

        document.addEventListener('click', function (e) {
            if (!header.contains(e.target)) {
                setMenuOpen(false);
            }
        });

        window.matchMedia('(min-width: 861px)').addEventListener('change', function (e) {
            if (e.matches) {
                setMenuOpen(false);
            }
        });
    }

    // ===========================
    // HEADER, PROGRESS & BACK TO TOP
    // ===========================

    let scrollTicking = false;

    function updateOnScroll() {
        const y = window.scrollY;
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        const progress = maxScroll > 0 ? Math.min(y / maxScroll, 1) : 0;

        if (header) header.classList.toggle('is-scrolled', y > 12);
        if (backToTopBtn) backToTopBtn.classList.toggle('is-visible', y > 560);
        if (scrollProgress) scrollProgress.style.transform = `scaleX(${progress})`;

        scrollTicking = false;
    }

    window.addEventListener('scroll', function () {
        if (!scrollTicking) {
            window.requestAnimationFrame(updateOnScroll);
            scrollTicking = true;
        }
    }, { passive: true });

    updateOnScroll();

    if (backToTopBtn) {
        backToTopBtn.addEventListener('click', function () {
            window.scrollTo({
                top: 0,
                behavior: prefersReducedMotion.matches ? 'auto' : 'smooth'
            });
            const logo = document.querySelector('.site-header .logo');
            if (logo) logo.focus({ preventScroll: true });
        });
    }

    // ===========================
    // ACTIVE NAV LINK
    // ===========================

    const navItems = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('main section[id]');

    if ('IntersectionObserver' in window) {
        const sectionObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                const hash = '#' + entry.target.id;
                navItems.forEach(function (link) {
                    const isActive = link.getAttribute('href') === hash;
                    link.classList.toggle('is-active', isActive);
                    if (isActive) {
                        link.setAttribute('aria-current', 'true');
                    } else {
                        link.removeAttribute('aria-current');
                    }
                });
            });
        }, { rootMargin: '-45% 0px -50% 0px' });

        sections.forEach(function (section) {
            sectionObserver.observe(section);
        });
    }

    // ===========================
    // SCROLL REVEAL
    // ===========================

    document.querySelectorAll('[data-reveal-stagger]').forEach(function (group) {
        Array.from(group.children).forEach(function (child, index) {
            child.style.setProperty('--reveal-delay', Math.min(index * 80, 400) + 'ms');
        });
    });

    const revealItems = document.querySelectorAll('[data-reveal]');

    if (!('IntersectionObserver' in window) || prefersReducedMotion.matches) {
        revealItems.forEach(function (el) {
            el.classList.add('is-visible');
        });
    } else {
        const revealObserver = new IntersectionObserver(function (entries, observer) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.08,
            rootMargin: '0px 0px -50px 0px'
        });

        revealItems.forEach(function (el) {
            revealObserver.observe(el);
        });
    }

    // ===========================
    // CARD SPOTLIGHT
    // ===========================

    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        document.querySelectorAll('[data-spotlight]').forEach(function (card) {
            card.addEventListener('pointermove', function (e) {
                const rect = card.getBoundingClientRect();
                card.style.setProperty('--mx', (e.clientX - rect.left) + 'px');
                card.style.setProperty('--my', (e.clientY - rect.top) + 'px');
            });
        });
    }

    // ===========================
    // PROJECT CATEGORY FILTER
    // ===========================

    const filterBtns = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('#projectsGrid .project-card');

    filterBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
            const filter = btn.dataset.filter;

            filterBtns.forEach(function (b) {
                b.classList.toggle('is-active', b === btn);
            });

            projectCards.forEach(function (card) {
                const categories = (card.dataset.category || '').split(/\s+/);
                const show = filter === 'all' || categories.includes(filter);
                card.classList.toggle('is-hidden', !show);
            });
        });
    });

    // ===========================
    // PROJECT ENGINEERING MODAL
    // ===========================

    const projectDetails = {
        chassis: {
            category: 'CAD & Structural FEA · SolidWorks + ANSYS',
            title: 'All-Terrain Tubular Chassis & Suspension',
            summary:
                'Full 3D weldment design and structural finite element validation of an off-road space-frame roll cage engineered for stiffness, driver ergonomics, and rulebook compliance.',
            objective:
                'Minimize unsprung and frame mass while sustaining 4G front impact, 2.5G side impact, and rollover loads without plastic deformation.',
            outcome:
                'Achieved 34.2 kg total frame weight (14% lighter than baseline), peak von Mises stress of 214 MPa against 460 MPa yield strength, and minimum Factor of Safety of 2.15.',
            specs: [
                { label: 'Material', value: 'AISI 4130' },
                { label: 'Tube OD', value: '25.4 × 1.65 mm' },
                { label: 'Min FOS', value: '2.15' }
            ]
        },
        heatexchanger: {
            category: 'Thermal Simulation · ANSYS Fluent',
            title: 'Shell & Tube Heat Exchanger CFD Study',
            summary:
                'Conjugate heat transfer CFD investigation analyzing segmental baffle spacing and tube bundle arrangement for industrial water-to-oil cooling.',
            objective:
                'Identify the optimal baffle spacing that maximizes overall heat transfer rate without driving excessive shell-side pumping losses.',
            outcome:
                'Evaluated three baffle configurations (150 mm, 200 mm, 250 mm); the 200 mm spacing improved thermal effectiveness by 19% with acceptable pressure drop.',
            specs: [
                { label: 'Turbulence', value: 'k-ε Realizable' },
                { label: 'Hot Inlet', value: '363 K' },
                { label: 'Effectiveness', value: '+19%' }
            ]
        },
        robotarm: {
            category: 'Mechatronics & Fabrication · 3D Printing',
            title: '4-DOF Desktop Robotic Pick-and-Place Arm',
            summary:
                'Low-cost articulated manipulator designed from scratch in Fusion 360 with GT2 timing-belt reduction and stepper closed-loop homing.',
            objective:
                'Build a rigid desktop arm capable of lifting 1.2 kg payloads across a 420 mm work envelope using accessible FDM-printed brackets and off-the-shelf hardware.',
            outcome:
                'Successfully fabricated and calibrated all 4 axes, reaching ±0.4 mm repeatability during continuous pick-and-place test cycles.',
            specs: [
                { label: 'Reach', value: '420 mm' },
                { label: 'Payload', value: '1.2 kg' },
                { label: 'Repeatability', value: '±0.4 mm' }
            ]
        },
        bending: {
            category: 'Tooling & Fixture Design · AutoCAD + SolidWorks',
            title: 'Pneumatic Sheet-Metal V-Bending Fixture',
            summary:
                'Semi-automated benchtop pneumatic press fixture designed for repeatable 90° V-bending of 1.5 mm mild steel mounting brackets.',
            objective:
                'Replace manual vise bending to reduce operator fatigue, eliminate angle variation from springback, and speed up small-batch bracket production.',
            outcome:
                'Delivered full GD&T fabrication drawings for an 88° compensated die and 6-bar cylinder assembly, cutting cycle time to 3.2 seconds per part.',
            specs: [
                { label: 'Working Force', value: '4.8 kN' },
                { label: 'Air Supply', value: '6 Bar' },
                { label: 'Accuracy', value: '90° ±0.5°' }
            ]
        }
    };

    const modal = document.getElementById('projectModal');
    const modalClose = document.getElementById('modalClose');

    function openProjectModal(key) {
        const data = projectDetails[key];
        if (!modal || !data) return;

        document.getElementById('modalCategory').textContent = data.category;
        document.getElementById('modalTitle').textContent = data.title;
        document.getElementById('modalSummary').textContent = data.summary;
        document.getElementById('modalObjective').textContent = data.objective;
        document.getElementById('modalOutcome').textContent = data.outcome;

        const specsContainer = document.getElementById('modalSpecs');
        specsContainer.replaceChildren();
        data.specs.forEach(function (item) {
            const li = document.createElement('li');
            const span = document.createElement('span');
            span.textContent = item.label;
            const strong = document.createElement('strong');
            strong.textContent = item.value;
            li.append(span, strong);
            specsContainer.appendChild(li);
        });

        if (typeof modal.showModal === 'function') {
            modal.showModal();
        } else {
            modal.setAttribute('open', '');
        }
    }

    document.querySelectorAll('[data-project]').forEach(function (btn) {
        btn.addEventListener('click', function () {
            openProjectModal(btn.dataset.project);
        });
    });

    if (modal && modalClose) {
        modalClose.addEventListener('click', function () {
            if (typeof modal.close === 'function') {
                modal.close();
            } else {
                modal.removeAttribute('open');
            }
        });

        modal.addEventListener('click', function (e) {
            if (e.target === modal) {
                if (typeof modal.close === 'function') {
                    modal.close();
                } else {
                    modal.removeAttribute('open');
                }
            }
        });
    }

    // ===========================
    // CONTACT FORM
    // ===========================

    const contactForm = document.getElementById('contactForm');
    const formStatus = document.getElementById('formStatus');

    function showFormStatus(message) {
        if (!formStatus) return;
        formStatus.textContent = message;
        formStatus.classList.add('is-active');
    }

    if (contactForm) {
        contactForm.addEventListener('submit', function (e) {
            e.preventDefault();

            const data = new FormData(contactForm);
            const name = String(data.get('name') || '').trim();
            const email = String(data.get('email') || '').trim();
            const subject = String(data.get('subject') || '').trim();
            const message = String(data.get('message') || '').trim();

            if (!name || !email || !subject || !message) {
                showFormStatus('Please fill in all fields.');
                return;
            }

            const recipient = 'aryan.mech@example.com';
            const body = `Hello Aryan,\n\n${message}\n\nRegards,\n${name}\n${email}`;
            window.location.href = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
            showFormStatus('Opening your email app…');
        });
    }

    // ===========================
    // COPY EMAIL
    // ===========================

    const copyBtn = document.getElementById('copyEmail');

    if (copyBtn && navigator.clipboard && window.isSecureContext) {
        copyBtn.hidden = false;
        let resetTimer;

        copyBtn.addEventListener('click', function () {
            navigator.clipboard.writeText(copyBtn.dataset.copy).then(function () {
                const icon = copyBtn.querySelector('i');
                copyBtn.classList.add('is-copied');
                copyBtn.setAttribute('aria-label', 'Email address copied');
                icon.className = 'fas fa-check';

                clearTimeout(resetTimer);
                resetTimer = setTimeout(function () {
                    copyBtn.classList.remove('is-copied');
                    copyBtn.setAttribute('aria-label', 'Copy email address');
                    icon.className = 'far fa-copy';
                }, 2000);
            });
        });
    }

    // ===========================
    // FOOTER YEAR
    // ===========================

    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();
});
