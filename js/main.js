document.addEventListener("DOMContentLoaded", () => {
  // ==========================================
  // 1. ハンバーガーメニューの開閉処理
  // ==========================================
  const hamburger = document.getElementById("js-hamburger");
  const nav = document.getElementById("js-nav");
  const mask = document.getElementById("js-mask");

  if (hamburger && nav && mask) {
    let closingTimer;

    // メニューを開く
    const openMenu = () => {
      clearTimeout(closingTimer);
      nav.classList.remove("is-closing");
      hamburger.classList.add("is-active");
      nav.classList.add("is-active");
      mask.classList.add("is-active");
    };

    // メニューを閉じる（スライドアウトのアニメーション付き）
    const closeMenu = () => {
      if (!nav.classList.contains("is-active")) return;

      // 閉じるアニメーション中だけ is-closing を付与
      nav.classList.add("is-closing");
      hamburger.classList.remove("is-active");
      nav.classList.remove("is-active");
      mask.classList.remove("is-active");

      clearTimeout(closingTimer);
      closingTimer = setTimeout(() => {
        nav.classList.remove("is-closing");
      }, 500);
    };

    // メニューを即座に閉じる（リサイズ時用・アニメーションなし）
    const closeMenuImmediately = () => {
      clearTimeout(closingTimer);
      nav.classList.remove("is-closing");
      hamburger.classList.remove("is-active");
      nav.classList.remove("is-active");
      mask.classList.remove("is-active");
    };

    // ボタンクリックで開閉切り替え
    hamburger.addEventListener("click", () => {
      if (nav.classList.contains("is-active")) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    // 背景マスククリックで閉じる
    mask.addEventListener("click", closeMenu);

    // メニュー内のリンククリックで閉じる
    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    // ウィンドウリサイズ中は全アニメーションを停止してチラつきを防ぐ
    let resizeTimer;
    window.addEventListener("resize", () => {
      nav.classList.add("is-resizing");
      closeMenuImmediately();

      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        nav.classList.remove("is-resizing");
      }, 150);
    });
  }

  // ==========================================
  // 2. Swiper（FV画像3枚スライダー）の初期化
  // ==========================================
  const fvSliderElement = document.querySelector(".p-front-fv__slider");
  if (fvSliderElement) {
    new Swiper(fvSliderElement, {
      loop: true, // ループ再生
      effect: "fade", // フェード切り替え
      fadeEffect: {
        crossFade: true,
      },
      speed: 1500, // 切り替わりのスピード（1.5秒）
      autoplay: {
        delay: 4000, // 4秒ごとに自動切り替え
        disableOnInteraction: false, // ユーザー操作後も自動再生を継続
      },
    });
  }

  // ==========================================
  // 3. フッター到達時にSP下部固定バーを隠す処理
  // ==========================================
  const spBar = document.querySelector('[class*="__sp-bar"]');
  const footer = document.querySelector(".l-footer");

  if (spBar && footer) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            spBar.classList.add("is-hidden");
          } else {
            spBar.classList.remove("is-hidden");
          }
        });
      },
      {
        root: null,
        threshold: 0,
      },
    );

    observer.observe(footer);
  }

  // ==========================================
  // 4. 施工事例一覧の絞り込み・ページネーション・並び順
  // ==========================================
  const archive = document.querySelector(".p-works-archive");
  if (archive) {
    const filterBtns = Array.from(
      archive.querySelectorAll(".p-works-archive__filter-btn"),
    );
    const items = Array.from(
      archive.querySelectorAll(".p-works-archive__item"),
    );
    const numBtns = Array.from(archive.querySelectorAll("[data-page-num]"));
    const prevBtn = archive.querySelector('[data-page-nav="prev"]');
    const nextBtn = archive.querySelector('[data-page-nav="next"]');
    const countNumEl = archive.querySelector(".p-works-archive__count span");
    const paginationEl = archive.querySelector(".p-works-archive__pagination");
    const sortSelect = archive.querySelector("#works-sort");

    const perPage = 9;
    let currentCategory = "all";
    let currentPage = 1;
    let currentSort = "newest";

    const getFilteredItems = () => {
      const matched =
        currentCategory === "all"
          ? [...items]
          : items.filter((item) => item.dataset.category === currentCategory);

      if (currentSort === "oldest") {
        matched.reverse();
      }
      return matched;
    };

    const render = (shouldScroll = false) => {
      const matchedItems = getFilteredItems();
      const totalMatched = matchedItems.length;
      const totalPages = Math.max(1, Math.ceil(totalMatched / perPage));

      if (currentPage > totalPages) {
        currentPage = 1;
      }

      const startIndex = (currentPage - 1) * perPage;
      const endIndex = startIndex + perPage;
      const visibleSet = new Set(matchedItems.slice(startIndex, endIndex));

      items.forEach((item) => {
        item.style.display = visibleSet.has(item) ? "" : "none";
      });

      if (countNumEl) {
        countNumEl.textContent = String(totalMatched);
      }

      if (paginationEl) {
        paginationEl.style.display = totalMatched === 0 ? "none" : "";
      }

      numBtns.forEach((btn) => {
        const btnPage = Number(btn.dataset.pageNum);
        const isCurrent = btnPage === currentPage;
        const isAvailable = btnPage <= totalPages;

        btn.style.display = isAvailable ? "" : "none";
        btn.classList.toggle("is-current", isCurrent);
        if (isCurrent) {
          btn.setAttribute("aria-current", "page");
        } else {
          btn.removeAttribute("aria-current");
        }
      });

      if (prevBtn) {
        const isFirst = currentPage <= 1;
        prevBtn.classList.toggle("is-disabled", isFirst);
        prevBtn.setAttribute("aria-disabled", String(isFirst));
      }

      if (nextBtn) {
        const isLast = currentPage >= totalPages;
        nextBtn.classList.toggle("is-disabled", isLast);
        nextBtn.setAttribute("aria-disabled", String(isLast));
      }

      if (shouldScroll) {
        archive.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    };

    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        currentCategory = btn.dataset.category || "all";
        currentPage = 1;

        filterBtns.forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");

        render(false);
      });
    });

    if (sortSelect) {
      sortSelect.addEventListener("change", () => {
        currentSort = sortSelect.value;
        currentPage = 1;
        render(false);
      });
    }

    numBtns.forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        currentPage = Number(btn.dataset.pageNum) || 1;
        render(true);
      });
    });

    if (prevBtn) {
      prevBtn.addEventListener("click", (e) => {
        e.preventDefault();
        if (currentPage > 1) {
          currentPage -= 1;
          render(true);
        }
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", (e) => {
        e.preventDefault();
        const matchedItems = getFilteredItems();
        const totalPages = Math.max(
          1,
          Math.ceil(matchedItems.length / perPage),
        );
        if (currentPage < totalPages) {
          currentPage += 1;
          render(true);
        }
      });
    }

    render(false);
  }

  // ==========================================
  // 5. 施工事例 詳細ページ：関連する施工事例の前後切り替え
  // ==========================================
  const relatedSlider = document.querySelector(
    ".p-works-detail__related-slider",
  );
  if (relatedSlider) {
    const relatedGrid = relatedSlider.querySelector(
      ".p-works-detail__related-grid",
    );
    const relatedPrevBtn = relatedSlider.querySelector(
      ".p-works-detail__related-arrow--prev",
    );
    const relatedNextBtn = relatedSlider.querySelector(
      ".p-works-detail__related-arrow--next",
    );

    if (relatedGrid && relatedPrevBtn && relatedNextBtn) {
      relatedNextBtn.addEventListener("click", () => {
        const firstCard = relatedGrid.firstElementChild;
        if (firstCard) {
          relatedGrid.appendChild(firstCard);
        }
      });

      relatedPrevBtn.addEventListener("click", () => {
        const lastCard = relatedGrid.lastElementChild;
        if (lastCard) {
          relatedGrid.prepend(lastCard);
        }
      });
    }
  }

  // ==========================================
  // 6. 先輩の声一覧の部署絞り込み（URLクエリ対応）
  // ==========================================
  const staffArchive = document.querySelector(".p-staff-archive");
  if (staffArchive) {
    const filterBtns = Array.from(
      staffArchive.querySelectorAll(".p-staff-archive__filter-btn"),
    );
    const cards = Array.from(
      staffArchive.querySelectorAll(".p-staff-archive__card"),
    );

    const applyDepartmentFilter = (targetDept) => {
      const matchedBtn = filterBtns.find(
        (btn) => btn.dataset.department === targetDept,
      );
      const activeDept = matchedBtn ? targetDept : "all";

      filterBtns.forEach((btn) => {
        btn.classList.toggle(
          "is-active",
          btn.dataset.department === activeDept,
        );
      });

      cards.forEach((card) => {
        const cardDept = card.dataset.department || "";
        const isMatch = activeDept === "all" || cardDept === activeDept;
        card.style.display = isMatch ? "" : "none";
      });
    };

    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        applyDepartmentFilter(btn.dataset.department || "all");
      });
    });

    const params = new URLSearchParams(window.location.search);
    const initialDept = params.get("department");
    if (initialDept) {
      applyDepartmentFilter(initialDept);
    }
  }

  // ==========================================
  // 7. お知らせ一覧のカテゴリ絞り込み・ページネーション（1ページ6件）
  // ==========================================
  const newsSection = document.querySelector("[data-news-section]");
  if (newsSection) {
    const tabs = Array.from(newsSection.querySelectorAll("[data-filter]"));
    const newsItems = Array.from(
      newsSection.querySelectorAll("[data-category]"),
    );
    const pageButtons = Array.from(newsSection.querySelectorAll("[data-page]"));
    const prevBtn = newsSection.querySelector("[data-page-prev]");
    const nextBtn = newsSection.querySelector("[data-page-next]");

    const perPage = 6;
    const maxPage = Math.max(1, pageButtons.length);
    let currentFilter = "all";
    let currentPage = 1;

    const getFilteredNews = () => {
      if (currentFilter === "all") return newsItems;
      return newsItems.filter(
        (item) => item.dataset.category === currentFilter,
      );
    };

    const renderNews = (shouldScroll = false) => {
      const matched = getFilteredNews();
      const totalPages = Math.max(1, Math.ceil(matched.length / perPage));

      if (currentPage > totalPages) {
        currentPage = 1;
      }

      const start = (currentPage - 1) * perPage;
      const end = start + perPage;
      const visibleSet = new Set(matched.slice(start, end));

      newsItems.forEach((item) => {
        item.classList.toggle("is-hidden", !visibleSet.has(item));
      });

      pageButtons.forEach((btn) => {
        const pageNum = Number(btn.dataset.page);
        const isCurrent = pageNum === currentPage;
        btn.classList.toggle("is-current", isCurrent);
        if (isCurrent) {
          btn.setAttribute("aria-current", "page");
        } else {
          btn.removeAttribute("aria-current");
        }
      });

      if (prevBtn) {
        const isFirst = currentPage <= 1;
        prevBtn.disabled = isFirst;
        prevBtn.classList.toggle("is-disabled", isFirst);
      }

      if (nextBtn) {
        const isLast = currentPage >= totalPages || currentPage >= maxPage;
        nextBtn.disabled = isLast;
        nextBtn.classList.toggle("is-disabled", isLast);
      }

      if (shouldScroll) {
        newsSection.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    };

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        currentFilter = tab.dataset.filter || "all";
        currentPage = 1;

        tabs.forEach((t) => {
          const isSelected = t === tab;
          t.classList.toggle("is-active", isSelected);
          t.setAttribute("aria-selected", String(isSelected));
        });

        renderNews(false);
      });
    });

    pageButtons.forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        currentPage = Number(btn.dataset.page) || 1;
        renderNews(true);
      });
    });

    if (prevBtn) {
      prevBtn.addEventListener("click", (e) => {
        e.preventDefault();
        if (currentPage > 1) {
          currentPage -= 1;
          renderNews(true);
        }
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", (e) => {
        e.preventDefault();
        const totalPages = Math.max(
          1,
          Math.ceil(getFilteredNews().length / perPage),
        );
        if (currentPage < totalPages && currentPage < maxPage) {
          currentPage += 1;
          renderNews(true);
        }
      });
    }

    renderNews(false);
  }

  // ==========================================
  // 8. トップへ戻るボタンの表示制御
  // ==========================================
  const pageTopBtn = document.querySelector(".l-footer__pagetop");
  if (pageTopBtn) {
    const fvEl = document.querySelector(".p-front-fv");

    const togglePageTop = () => {
      const triggerY = fvEl
        ? fvEl.offsetHeight * 0.8
        : window.innerHeight * 0.8;
      const isShow = window.scrollY > triggerY;
      pageTopBtn.classList.toggle("is-visible", isShow);
    };

    window.addEventListener("scroll", togglePageTop, { passive: true });
    window.addEventListener("resize", togglePageTop);
    togglePageTop();

    pageTopBtn.addEventListener("click", (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // ==========================================
  // 9. FV通過後にヘッダーを白背景に切り替える処理
  // ==========================================
  const header = document.querySelector(".l-header");
  if (header) {
    const fvEl = document.querySelector(".p-front-fv");

    const toggleHeaderBg = () => {
      const triggerY = fvEl
        ? Math.max(0, fvEl.offsetHeight - header.offsetHeight)
        : 80;
      const isScrolled = window.scrollY >= triggerY;
      header.classList.toggle("is-scrolled", isScrolled);
    };

    window.addEventListener("scroll", toggleHeaderBg, { passive: true });
    window.addEventListener("resize", toggleHeaderBg);
    toggleHeaderBg();
  }
});
