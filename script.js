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
        featured: {
            category: 'SolidWorks Assembly · Robotics & Mechanism',
            title: 'Articulated Robotic Arm & Gripper Assembly',
            image: 'assets/img/robotic-gripper-arm.png',
            alt: 'SolidWorks assembly of articulated robotic arm with rotary yoke, wrist module, and dual-jaw gripper',
            summary:
                'Full 3D mechanical assembly modeled and mated in SolidWorks, combining an articulated manipulator arm with a compact dual-jaw gripper end-effector. Overall bounding envelope is 275 × 344 × 290 mm (MMGS/SI units).',
            objective:
                'Design a modular articulated arm and gripper assembly with cleanly mated structural links, rotary joints, and a dedicated actuator housing for the paired gripper jaws.',
            outcome:
                'Sub-assemblies & parts modeled (8 unique parts, 9 instances): Base, Lower Link Arm, Upper Link Arm, Shoulder Drive Unit, Rotary Yoke, Wrist Module, Gripper Actuator, and Gripper Jaws (×2).',
            specs: [
                { label: 'Software', value: 'SolidWorks' },
                { label: 'Components', value: '8 parts / 9 instances' },
                { label: 'Envelope', value: '275 × 344 × 290 mm' },
                { label: 'Last Saved', value: 'Dec 20, 2026' }
            ]
        }
    };

    const modal = document.getElementById('projectModal');
    const modalClose = document.getElementById('modalClose');

    function openDialog(dialogEl) {
        if (typeof dialogEl.showModal === 'function') {
            dialogEl.showModal();
        } else {
            dialogEl.setAttribute('open', '');
        }
    }

    function closeDialog(dialogEl) {
        if (typeof dialogEl.close === 'function') {
            dialogEl.close();
        } else {
            dialogEl.removeAttribute('open');
        }
    }

    function bindDialogClose(dialogEl, closeBtn) {
        if (!dialogEl || !closeBtn) return;
        closeBtn.addEventListener('click', function () {
            closeDialog(dialogEl);
        });
        dialogEl.addEventListener('click', function (e) {
            if (e.target === dialogEl) {
                closeDialog(dialogEl);
            }
        });
    }

    function openProjectModal(key) {
        const data = projectDetails[key];
        if (!modal || !data) return;

        const modalMedia = document.getElementById('modalMedia');
        const modalImage = document.getElementById('modalImage');
        if (modalMedia && modalImage) {
            if (data.image) {
                modalImage.src = data.image;
                modalImage.alt = data.alt || data.title;
                modalMedia.hidden = false;
            } else {
                modalMedia.hidden = true;
                modalImage.removeAttribute('src');
                modalImage.alt = '';
            }
        }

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

        openDialog(modal);
    }

    document.addEventListener('click', function (e) {
        const projectBtn = e.target.closest('[data-project]');
        if (projectBtn) {
            openProjectModal(projectBtn.dataset.project);
            return;
        }
        const certBtn = e.target.closest('[data-cert]');
        if (certBtn) {
            openCertModal(certBtn.dataset.cert);
        }
    });

    bindDialogClose(modal, modalClose);

    // ===========================
    // CERTIFICATE VIEWER MODAL
    // ===========================

    const certificateDetails = {
        'cswa-design': {
            issuer: 'Dassault Systèmes · Dec 20, 2026',
            title: 'SOLIDWORKS Design Associate (CSWA)',
            meta: 'Certificate ID: C-W9JZQT6UBG · Issued to Aryan Kumar Pal',
            image: 'assets/certs/cswa-design-associate.png',
            alt: 'SOLIDWORKS Design Associate (CSWA) certificate issued to Aryan Kumar Pal',
            pdf: 'assets/certs/cswa-design-associate.pdf'
        },
        cswa: {
            issuer: 'Dassault Systèmes · Dec 6, 2026',
            title: 'SOLIDWORKS Additive Manufacturing Associate',
            meta: 'Certificate ID: C-RNJEM2H54S · Issued to Aryan Kumar Pal',
            image: 'assets/certs/cswa-additive-manufacturing.png',
            alt: 'SOLIDWORKS Additive Manufacturing Associate certificate issued to Aryan Kumar Pal',
            pdf: 'assets/certs/cswa-additive-manufacturing.pdf'
        },
        nptel: {
            issuer: 'IIT Roorkee · Jul–Aug 2026',
            title: 'NPTEL – Product Design and Development',
            meta: 'Consolidated Score: 56% · Roll No: NPTEL26ME112S156100198',
            image: 'assets/certs/nptel-product-design.png',
            alt: 'NPTEL Product Design and Development certificate issued by IIT Roorkee to Aryan Kumar Pal',
            pdf: 'assets/certs/nptel-product-design.pdf'
        }
    };

    const certModal = document.getElementById('certModal');
    const certModalClose = document.getElementById('certModalClose');

    function openCertModal(key) {
        const cert = certificateDetails[key];
        if (!certModal || !cert) return;

        document.getElementById('certModalIssuer').textContent = cert.issuer;
        document.getElementById('certModalTitle').textContent = cert.title;
        document.getElementById('certModalMeta').textContent = cert.meta;

        const img = document.getElementById('certModalImage');
        img.src = cert.image;
        img.alt = cert.alt;

        document.getElementById('certModalPdf').href = cert.pdf;

        openDialog(certModal);
    }

    bindDialogClose(certModal, certModalClose);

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

            const recipient = 'aryankumarup1263@gmail.com';
            const body = `Hello Aryan Pal,\n\n${message}\n\nRegards,\n${name}\n${email}`;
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
