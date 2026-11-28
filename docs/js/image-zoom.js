// Lightweight click-to-zoom lightbox for documentation screenshots.
(function () {
    let overlay = null;
    let modalImg = null;
    let modalCaption = null;

    function ensureOverlay() {
        if (overlay) return overlay;
        overlay = document.createElement('div');
        overlay.className = 'mk-lightbox';
        overlay.setAttribute('role', 'dialog');
        overlay.setAttribute('aria-modal', 'true');
        overlay.setAttribute('aria-label', '放大查看图片');
        overlay.innerHTML =
            '<button type="button" class="mk-lightbox__close" aria-label="关闭预览">&times;</button>' +
            '<figure class="mk-lightbox__figure">' +
            '  <img class="mk-lightbox__img" alt="">' +
            '  <figcaption class="mk-lightbox__caption"></figcaption>' +
            '</figure>';
        modalImg = overlay.querySelector('.mk-lightbox__img');
        modalCaption = overlay.querySelector('.mk-lightbox__caption');
        overlay.addEventListener('click', closeLightbox);
        document.body.appendChild(overlay);
        return overlay;
    }

    function openLightbox(img) {
        const el = ensureOverlay();
        modalImg.src = img.currentSrc || img.src;
        modalImg.alt = img.alt || '';
        modalCaption.textContent = img.alt ? img.alt + '（点击任意处或按 ESC 关闭）' : '点击任意处或按 ESC 关闭';
        el.classList.add('is-open');
        document.documentElement.style.overflow = 'hidden';
    }

    function closeLightbox() {
        if (!overlay || !overlay.classList.contains('is-open')) return;
        overlay.classList.remove('is-open');
        document.documentElement.style.overflow = '';
    }

    document.addEventListener('click', function (event) {
        const target = event.target;
        if (!(target instanceof HTMLImageElement)) return;
        if (!target.closest('.md-typeset')) return;
        if (target.closest('.mk-lightbox')) return;
        if (target.naturalWidth && target.naturalWidth < 120) return;
        const anchor = target.closest('a');
        if (anchor) {
            const href = anchor.getAttribute('href') || '';
            if (!/\.(png|jpe?g|webp|gif|svg)(\?.*)?$/i.test(href)) return;
            event.preventDefault();
        }
        openLightbox(target);
    });

    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') closeLightbox();
    });
})();
