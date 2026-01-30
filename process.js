// ナビゲーションメニューの開閉
const navToggle = document.getElementById('navToggle');
const navMenu = document.getElementById('navMenu');
const navLinks = document.querySelectorAll('.nav-link');

navToggle.addEventListener('click', () => {
    navToggle.classList.toggle('active');
    navMenu.classList.toggle('active');
});

// メニューリンククリック時の処理
navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        const href = link.getAttribute('href');
        // 外部リンクの場合は通常の遷移
        if (href && !href.startsWith('#')) {
            return;
        }
        e.preventDefault();
        const targetId = href.substring(1);
        const targetSection = document.getElementById(targetId);
        
        if (targetSection) {
            const targetIndex = Array.from(sections).indexOf(targetSection);
            if (targetIndex !== -1) {
                scrollToSection(targetIndex);
            }
            // メニューを閉じる
            navToggle.classList.remove('active');
            navMenu.classList.remove('active');
        }
    });
});

// スクロールインジケーターのクリック処理
const scrollDots = document.querySelectorAll('.scroll-dot');
scrollDots.forEach(dot => {
    dot.addEventListener('click', () => {
        const sectionId = dot.getAttribute('data-section');
        const section = document.getElementById(sectionId);
        if (section) {
            const targetIndex = Array.from(sections).indexOf(section);
            if (targetIndex !== -1) {
                scrollToSection(targetIndex);
            }
        }
    });
});

// スクロール位置に応じてアクティブなセクションを更新
const sections = document.querySelectorAll('.section');
const container = document.getElementById('container');

function updateActiveSection() {
    const scrollPosition = container.scrollTop;
    const viewportHeight = container.clientHeight;
    const scrollCenter = scrollPosition + viewportHeight / 2;
    
    let activeIndex = 0;
    let minDistance = Infinity;
    
    sections.forEach((section, index) => {
        const sectionTop = section.offsetTop;
        const sectionCenter = sectionTop + viewportHeight / 2;
        const distance = Math.abs(scrollCenter - sectionCenter);
        
        // 最も近いセクションを探す
        if (distance < minDistance) {
            minDistance = distance;
            activeIndex = index;
        }
        
        // セクションの可視性に基づいてactiveクラスを追加/削除
        const sectionRect = section.getBoundingClientRect();
        const isVisible = sectionRect.top < viewportHeight && sectionRect.bottom > 0;
        
        if (isVisible && Math.abs(scrollPosition - sectionTop) < viewportHeight * 0.5) {
            section.classList.add('active');
        } else {
            section.classList.remove('active');
        }
    });
    
    // アクティブなセクションを確実にactiveにする
    sections[activeIndex].classList.add('active');
    
    // アクティブなドットを更新
    const activeSectionId = sections[activeIndex].getAttribute('id');
    scrollDots.forEach(dot => {
        dot.classList.remove('active');
        if (dot.getAttribute('data-section') === activeSectionId) {
            dot.classList.add('active');
        }
    });
}

// スクロールイベント
let scrollTimeout;
container.addEventListener('scroll', () => {
    clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(updateActiveSection, 100);
});

// 初期状態の設定
updateActiveSection();

// 最初のセクションをアクティブにする
if (sections.length > 0) {
    sections[0].classList.add('active');
}

// URLハッシュから該当セクションにスクロール
function scrollToHashSection() {
    const hash = window.location.hash;
    if (hash) {
        const targetId = hash.substring(1);
        const targetSection = document.getElementById(targetId);
        if (targetSection) {
            const targetIndex = Array.from(sections).indexOf(targetSection);
            if (targetIndex !== -1) {
                setTimeout(() => {
                    scrollToSection(targetIndex);
                }, 100);
            }
        }
    }
}

// ページ読み込み時にハッシュセクションにスクロール
window.addEventListener('load', () => {
    scrollToHashSection();
});

// ハッシュ変更時にもスクロール
window.addEventListener('hashchange', () => {
    scrollToHashSection();
});

// リサイズ時の処理
let resizeTimeout;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
        updateActiveSection();
    }, 100);
});

// スクロール制御の定数
const SCROLL_THRESHOLD = 50;
const SCROLL_COOLDOWN = 600;

// マウスホイールでのスクロール制御（縦スクロールのみ）
let isScrolling = false;
let lastScrollTime = 0;
let scrollDirection = 0;

container.addEventListener('wheel', (e) => {
    // 横スクロールコンテナ内の場合は横スクロールを許可
    const horizontalScroll = e.target.closest('.process-horizontal-scroll');
    if (horizontalScroll) {
        // 横スクロールの場合は通常の動作を許可
        return;
    }
    
    e.preventDefault();
    
    // スクロール中は無視
    if (isScrolling) {
        return;
    }
    
    const now = Date.now();
    const delta = e.deltaY;
    
    // スクロール方向を判定
    if (delta > 0) {
        scrollDirection = 1; // 下
    } else if (delta < 0) {
        scrollDirection = -1; // 上
    }
    
    // 連続スクロールの場合は累積
    if (now - lastScrollTime < 100) {
        return;
    }
    
    lastScrollTime = now;
    
    const currentScroll = container.scrollTop;
    const sectionHeight = window.innerHeight;
    const currentSection = Math.round(currentScroll / sectionHeight);
    
    // スクロール位置の精度を上げる
    const scrollOffset = currentScroll % sectionHeight;
    const threshold = sectionHeight * 0.1;
    
    if (Math.abs(delta) > SCROLL_THRESHOLD || scrollOffset > threshold) {
        isScrolling = true;
        
        if (scrollDirection > 0 && currentSection < sections.length - 1) {
            // 下にスクロール
            scrollToSection(currentSection + 1);
        } else if (scrollDirection < 0 && currentSection > 0) {
            // 上にスクロール
            scrollToSection(currentSection - 1);
        } else {
            isScrolling = false;
        }
    }
}, { passive: false });

// スムーズにセクションへスクロールする関数
function scrollToSection(index) {
    if (index < 0 || index >= sections.length) {
        isScrolling = false;
        return;
    }
    
    sections[index].scrollIntoView({ 
        behavior: 'smooth',
        block: 'start'
    });
    
    // アニメーション完了後にフラグをリセット
    setTimeout(() => {
        isScrolling = false;
    }, SCROLL_COOLDOWN);
}

// 横スクロール処理関数
function scrollProcess(scrollId, direction) {
    const scrollContainer = document.getElementById(scrollId);
    if (!scrollContainer) return;
    
    const steps = scrollContainer.querySelectorAll('.process-step');
    const scrollLeft = scrollContainer.scrollLeft;
    const containerWidth = scrollContainer.clientWidth;
    const currentIndex = Math.round(scrollLeft / containerWidth);
    const nextIndex = currentIndex + direction;
    
    if (nextIndex >= 0 && nextIndex < steps.length) {
        const targetStep = steps[nextIndex];
        targetStep.scrollIntoView({
            behavior: 'smooth',
            block: 'nearest',
            inline: 'start'
        });
        
        // アクティブなステップを更新
        setTimeout(() => {
            updateActiveStep(scrollContainer);
        }, 300);
    }
}

// アクティブなステップを更新
function updateActiveStep(scrollContainer) {
    const steps = scrollContainer.querySelectorAll('.process-step');
    const scrollLeft = scrollContainer.scrollLeft;
    const containerWidth = scrollContainer.clientWidth;
    const currentIndex = Math.round(scrollLeft / containerWidth);
    
    steps.forEach((step, index) => {
        if (index === currentIndex) {
            step.classList.add('active');
        } else {
            step.classList.remove('active');
        }
    });
}

// 横スクロールイベント
document.querySelectorAll('.process-horizontal-scroll').forEach(scroll => {
    scroll.addEventListener('scroll', () => {
        updateActiveStep(scroll);
    });
});

// タッチデバイス対応（スワイプ）
let touchStartY = 0;
let touchEndY = 0;
let touchStartX = 0;
let touchEndX = 0;

container.addEventListener('touchstart', (e) => {
    touchStartY = e.touches[0].clientY;
    touchStartX = e.touches[0].clientX;
}, { passive: true });

container.addEventListener('touchend', (e) => {
    touchEndY = e.changedTouches[0].clientY;
    touchEndX = e.changedTouches[0].clientX;
    handleSwipe();
}, { passive: true });

function handleSwipe() {
    if (isScrolling) {
        return;
    }
    
    const diffY = touchStartY - touchEndY;
    const diffX = Math.abs(touchStartX - touchEndX);
    
    // 横スクロールが縦スクロールより大きい場合は無視
    if (diffX > Math.abs(diffY)) {
        return;
    }
    
    const swipeThreshold = 50;
    
    if (Math.abs(diffY) > swipeThreshold) {
        isScrolling = true;
        
        const currentScroll = container.scrollTop;
        const sectionHeight = window.innerHeight;
        const currentSection = Math.round(currentScroll / sectionHeight);
        
        if (diffY > 0 && currentSection < sections.length - 1) {
            // 下にスワイプ
            scrollToSection(currentSection + 1);
        } else if (diffY < 0 && currentSection > 0) {
            // 上にスワイプ
            scrollToSection(currentSection - 1);
        } else {
            isScrolling = false;
        }
    }
}

// カルーセルの横スクロール処理
function scrollCarousel(carouselId, direction) {
    const carousel = document.getElementById(carouselId);
    if (!carousel) return;
    
    const items = carousel.querySelectorAll('.carousel-image-item');
    const scrollLeft = carousel.scrollLeft;
    const containerWidth = carousel.clientWidth;
    const currentIndex = Math.round(scrollLeft / containerWidth);
    const nextIndex = currentIndex + direction;
    
    if (nextIndex >= 0 && nextIndex < items.length) {
        const targetItem = items[nextIndex];
        targetItem.scrollIntoView({
            behavior: 'smooth',
            block: 'nearest',
            inline: 'start'
        });
    }
}
