// Navigasi halaman lama (kompatibilitas bila dipanggil dari halaman detail portfolio/*.html)
function showPage(pageId) {
    const target = document.getElementById(pageId);
    if (!target) {
        if (window.location.pathname.includes('/portfolio/')) {
            window.location.href = '../index.html';
        }
        return;
    }

    if (target.classList.contains('page')) {
        document.querySelectorAll('.page').forEach((page) => {
            page.classList.remove('active');
        });
        target.classList.add('active');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
        target.scrollIntoView({ behavior: 'smooth' });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const header = document.querySelector('.site-header');
    const navToggle = document.querySelector('.nav-toggle');
    const navLinks = document.getElementById('navLinks');
    const navAnchors = Array.from(document.querySelectorAll('#navLinks a[href^="#"]'));
    const sections = navAnchors
        .map((link) => document.querySelector(link.getAttribute('href')))
        .filter(Boolean);

    // Menu mobile toggle
    if (navToggle && navLinks) {
        navToggle.addEventListener('click', () => {
            const isOpen = navLinks.classList.toggle('open');
            navToggle.setAttribute('aria-expanded', String(isOpen));
        });

        navLinks.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('open');
                navToggle.setAttribute('aria-expanded', 'false');
            });
        });
    }

    // Efek header saat di-scroll + penanda menu aktif
    const updateOnScroll = () => {
        const scrollY = window.scrollY;

        if (header) {
            header.classList.toggle('scrolled', scrollY > 24);
        }

        if (sections.length > 0) {
            const marker = scrollY + 180;
            let activeId = sections[0].id;

            sections.forEach((section) => {
                if (section.offsetTop <= marker) {
                    activeId = section.id;
                }
            });

            if (window.innerHeight + scrollY >= document.documentElement.scrollHeight - 40) {
                activeId = sections[sections.length - 1].id;
            }

            navAnchors.forEach((link) => {
                const isActive = link.getAttribute('href') === `#${activeId}`;
                link.classList.toggle('active', isActive);
            });
        }
    };

    window.addEventListener('scroll', updateOnScroll, { passive: true });
    updateOnScroll();

    // Animasi muncul saat di-scroll (reveal)
    const revealEls = document.querySelectorAll('.reveal');
    if (revealEls.length > 0) {
        if ('IntersectionObserver' in window) {
            const observer = new IntersectionObserver(
                (entries) => {
                    entries.forEach((entry) => {
                        if (entry.isIntersecting) {
                            entry.target.classList.add('is-visible');
                            observer.unobserve(entry.target);
                        }
                    });
                },
                { threshold: 0.12, rootMargin: '0px 0px -24px 0px' }
            );
            revealEls.forEach((el) => observer.observe(el));
        } else {
            revealEls.forEach((el) => el.classList.add('is-visible'));
        }
    }

    // Filter kategori proyek
    const filterButtons = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');
    if (filterButtons.length > 0 && projectCards.length > 0) {
        filterButtons.forEach((btn) => {
            btn.addEventListener('click', () => {
                const filter = btn.dataset.filter;

                filterButtons.forEach((b) => {
                    const active = b === btn;
                    b.classList.toggle('active', active);
                    b.setAttribute('aria-selected', String(active));
                });

                projectCards.forEach((card) => {
                    const categories = (card.dataset.category || '').split(' ');
                    const show = filter === 'semua' || categories.includes(filter);
                    card.classList.toggle('is-filtered-out', !show);
                    if (show) {
                        card.classList.add('is-visible');
                    }
                });
            });
        });
    }

    // Tampilkan semua / ringkas sertifikat
    const toggleCertsBtn = document.getElementById('toggleCertsBtn');
    const extraCerts = document.querySelectorAll('.cert-extra');
    if (toggleCertsBtn && extraCerts.length > 0) {
        toggleCertsBtn.addEventListener('click', () => {
            const expanded = toggleCertsBtn.getAttribute('aria-expanded') === 'true';
            const nextState = !expanded;

            extraCerts.forEach((card) => {
                card.classList.toggle('is-hidden', !nextState);
                if (nextState) {
                    card.classList.add('is-visible');
                }
            });

            toggleCertsBtn.setAttribute('aria-expanded', String(nextState));
            toggleCertsBtn.textContent = nextState
                ? 'Tampilkan Lebih Sedikit'
                : 'Tampilkan Semua Sertifikat (10)';
        });
    }

    // Modal lightbox pratinjau sertifikat
    const certModalEl = document.getElementById('certModal');
    const certModalImg = document.getElementById('certModalImg');
    const certModalTitle = document.getElementById('certModalTitle');
    const certModalLink = document.getElementById('certModalLink');

    if (certModalEl && typeof bootstrap !== 'undefined') {
        const certModal = new bootstrap.Modal(certModalEl);

        document.querySelectorAll('.cert-preview-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                const imgSrc = btn.dataset.certImg || '';
                const title = btn.dataset.certTitle || 'Sertifikat';
                const url = btn.dataset.certUrl || '#';

                if (certModalImg) {
                    certModalImg.src = imgSrc;
                    certModalImg.alt = title;
                }
                if (certModalTitle) {
                    certModalTitle.textContent = title;
                }
                if (certModalLink) {
                    certModalLink.href = url;
                }
                certModal.show();
            });
        });
    }

    // Galeri interaktif & lightbox pada halaman detail portfolio/*.html
    document.querySelectorAll('.project-gallery').forEach((gallery) => {
        const carouselEl = gallery.querySelector('.carousel');
        const counterEl = gallery.querySelector('.gallery-counter');
        const thumbsContainer = gallery.querySelector('.gallery-thumbs');
        const zoomBtn = gallery.querySelector('.gallery-zoom-btn');
        const isMobile = gallery.classList.contains('is-mobile');

        if (!carouselEl) return;

        const items = Array.from(carouselEl.querySelectorAll('.carousel-item'));
        const total = items.length;
        if (total === 0) return;

        let thumbButtons = [];
        if (thumbsContainer) {
            thumbsContainer.innerHTML = '';
            thumbButtons = items.map((item, idx) => {
                const img = item.querySelector('img');
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = `gallery-thumb-btn${idx === 0 ? ' active' : ''}`;
                btn.setAttribute('aria-label', `Tampilkan gambar ${idx + 1} dari ${total}`);
                btn.setAttribute('data-bs-target', `#${carouselEl.id}`);
                btn.setAttribute('data-bs-slide-to', String(idx));

                if (img) {
                    const thumbImg = document.createElement('img');
                    thumbImg.src = img.getAttribute('src') || '';
                    thumbImg.alt = `Thumbnail ${idx + 1}`;
                    thumbImg.loading = 'lazy';
                    btn.appendChild(thumbImg);
                }

                thumbsContainer.appendChild(btn);
                return btn;
            });
        }

        const updateState = (activeIndex) => {
            if (counterEl) {
                counterEl.textContent = `${activeIndex + 1} / ${total}`;
            }
            thumbButtons.forEach((btn, idx) => {
                const isActive = idx === activeIndex;
                btn.classList.toggle('active', isActive);
                if (isActive) {
                    btn.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' });
                }
            });
        };

        updateState(0);

        carouselEl.addEventListener('slid.bs.carousel', (event) => {
            updateState(event.to);
        });

        // Pastikan modal lightbox tersedia untuk memperbesar screenshot
        const openLightbox = () => {
            const activeItem = carouselEl.querySelector('.carousel-item.active');
            const activeImg = activeItem ? activeItem.querySelector('img') : null;
            if (!activeImg || typeof bootstrap === 'undefined') return;

            let modalEl = document.getElementById('imageLightboxModal');
            if (!modalEl) {
                modalEl = document.createElement('div');
                modalEl.className = 'modal fade';
                modalEl.id = 'imageLightboxModal';
                modalEl.tabIndex = -1;
                modalEl.setAttribute('aria-labelledby', 'imageLightboxTitle');
                modalEl.setAttribute('aria-hidden', 'true');
                modalEl.innerHTML = `
                    <div class="modal-dialog modal-xl modal-dialog-centered">
                        <div class="modal-content glass modal-glass">
                            <div class="modal-header">
                                <h3 class="modal-title fs-5" id="imageLightboxTitle">Pratinjau Gambar</h3>
                                <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Tutup"></button>
                            </div>
                            <div class="modal-body">
                                <div class="lightbox-scroll-body" id="imageLightboxBody">
                                    <img id="imageLightboxImg" src="" alt="">
                                </div>
                            </div>
                            <div class="modal-footer">
                                <button type="button" class="cta-button cta-secondary btn-sm-custom" data-bs-dismiss="modal">Tutup</button>
                            </div>
                        </div>
                    </div>
                `;
                document.body.appendChild(modalEl);
            }

            const titleEl = modalEl.querySelector('#imageLightboxTitle');
            const bodyEl = modalEl.querySelector('#imageLightboxBody');
            const imgEl = modalEl.querySelector('#imageLightboxImg');
            const currentIndex = items.indexOf(activeItem);

            if (titleEl) {
                titleEl.textContent = `${activeImg.alt || 'Pratinjau Gambar'} (${currentIndex + 1} / ${total})`;
            }
            if (bodyEl) {
                bodyEl.classList.toggle('is-desktop', !isMobile);
                bodyEl.scrollTop = 0;
            }
            if (imgEl) {
                imgEl.src = activeImg.getAttribute('src') || '';
                imgEl.alt = activeImg.alt || 'Pratinjau Gambar';
            }

            bootstrap.Modal.getOrCreateInstance(modalEl).show();
        };

        items.forEach((item) => {
            const img = item.querySelector('img');
            if (img) {
                img.addEventListener('click', openLightbox);
            }
        });

        if (zoomBtn) {
            zoomBtn.addEventListener('click', openLightbox);
        }
    });

    // Parallax halus untuk elemen latar belakang
    const shapes = document.querySelectorAll('.shape');
    if (shapes.length > 0) {
        document.addEventListener('mousemove', (e) => {
            const x = e.clientX / window.innerWidth - 0.5;
            const y = e.clientY / window.innerHeight - 0.5;

            shapes.forEach((shape, index) => {
                const speed = (index + 1) * 8;
                shape.style.marginLeft = `${x * speed}px`;
                shape.style.marginTop = `${y * speed}px`;
            });
        }, { passive: true });
    }
});
