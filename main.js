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
        
        // process.htmlなどの外部リンクの場合は通常の遷移を許可
        if (href && (href.startsWith('process.html') || href.startsWith('http'))) {
            // メニューを閉じる
            navToggle.classList.remove('active');
            navMenu.classList.remove('active');
            // 通常のリンク遷移を許可（preventDefaultしない）
            return;
        }
        
        // 内部リンクの場合のみ処理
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

// プロジェクト画像リンクのクリック処理（詳細ページへ遷移）
const projectLinks = document.querySelectorAll('.project-link');
projectLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        const href = link.getAttribute('href');
        if (href && href.startsWith('#')) {
            e.preventDefault();
            const targetSection = document.getElementById(href.substring(1));
            if (targetSection) {
                const targetIndex = Array.from(sections).indexOf(targetSection);
                if (targetIndex !== -1) {
                    scrollToSection(targetIndex);
                }
            }
        }
    });
});

// Worksページの画像リンクのクリック処理（詳細ページへ遷移）
const workLinks = document.querySelectorAll('.work-link');
workLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        const href = link.getAttribute('href');
        if (href && href.startsWith('#')) {
            e.preventDefault();
            const targetSection = document.getElementById(href.substring(1));
            if (targetSection) {
                const targetIndex = Array.from(sections).indexOf(targetSection);
                if (targetIndex !== -1) {
                    scrollToSection(targetIndex);
                }
            }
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

// リサイズ時の処理
let resizeTimeout;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
        updateActiveSection();
    }, 100);
});

// スクロール制御の定数
const SCROLL_THRESHOLD = 50; // スクロールの閾値（小さくしてより反応良く）
const SCROLL_COOLDOWN = 600; // スクロール後のクールダウン時間（ミリ秒）

// マウスホイールでのスクロール制御
let isScrolling = false;
let lastScrollTime = 0;
let scrollDirection = 0;

container.addEventListener('wheel', (e) => {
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
    const threshold = sectionHeight * 0.1; // 10%の閾値
    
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

// Worksページのアイテムクリック処理
const workItems = document.querySelectorAll('.work-item');

// ワークアイテムのその他の部分をクリックした場合（プロジェクトセクションにスクロール）
workItems.forEach(item => {
    item.addEventListener('click', (e) => {
        // 画像リンクをクリックした場合は処理しない（既にworkLinksで処理済み）
        if (e.target.closest('.work-link')) {
            return;
        }
        
        const projectId = item.getAttribute('data-project');
        const projectSection = document.getElementById(projectId);
        
        if (projectSection) {
            const targetIndex = Array.from(sections).indexOf(projectSection);
            if (targetIndex !== -1) {
                scrollToSection(targetIndex);
            }
            // メニューを閉じる（開いている場合）
            navToggle.classList.remove('active');
            navMenu.classList.remove('active');
        }
    });
});

// タッチデバイス対応（スワイプ）
let touchStartY = 0;
let touchEndY = 0;

container.addEventListener('touchstart', (e) => {
    touchStartY = e.touches[0].clientY;
}, { passive: true });

container.addEventListener('touchend', (e) => {
    touchEndY = e.changedTouches[0].clientY;
    handleSwipe();
}, { passive: true });

function handleSwipe() {
    if (isScrolling) {
        return;
    }
    
    const swipeThreshold = 50; // スワイプの閾値
    const diff = touchStartY - touchEndY;
    
    if (Math.abs(diff) > swipeThreshold) {
        isScrolling = true;
        
        const currentScroll = container.scrollTop;
        const sectionHeight = window.innerHeight;
        const currentSection = Math.round(currentScroll / sectionHeight);
        
        if (diff > 0 && currentSection < sections.length - 1) {
            // 下にスワイプ
            scrollToSection(currentSection + 1);
        } else if (diff < 0 && currentSection > 0) {
            // 上にスワイプ
            scrollToSection(currentSection - 1);
        } else {
            isScrolling = false;
        }
    }
}
