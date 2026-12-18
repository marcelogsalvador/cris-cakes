// Cris Cakes: menu mobile acessível, scroll-spy, galeria progressiva, lightbox <dialog> e conversão Google Ads
document.addEventListener("DOMContentLoaded", () => {
  // 1. Menu mobile acessível (fecha com Escape, clique em link ou clique fora)
  const header = document.querySelector(".site-header");
  const menuBtn = document.querySelector(".menu-toggle");
  const nav = document.querySelector("#nav-menu");

  const closeMenu = () => {
    if (!nav || !menuBtn) return;
    nav.classList.remove("is-open");
    menuBtn.setAttribute("aria-expanded", "false");
  };

  if (menuBtn && nav) {
    menuBtn.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", String(isOpen));
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("click", (e) => {
      if (nav.classList.contains("is-open") && header && !header.contains(e.target)) {
        closeMenu();
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        closeMenu();
        menuBtn.focus();
      }
    });
  }

  // 2. Indicador de seção ativa no cabeçalho (scroll-spy)
  const navLinks = Array.from(document.querySelectorAll('.nav-list a[href^="#"]'));
  const observedSections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window && observedSections.length > 0) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = `#${entry.target.id}`;
          navLinks.forEach((link) => {
            const isCurrent = link.getAttribute("href") === id;
            link.classList.toggle("is-active", isCurrent);
            if (isCurrent) {
              link.setAttribute("aria-current", "location");
            } else {
              link.removeAttribute("aria-current");
            }
          });
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );
    observedSections.forEach((sec) => sectionObserver.observe(sec));
  }

  // 3. Galeria com divulgação progressiva (6 iniciais em "Todos"), filtros e sincronização de URL
  const filterBtns = document.querySelectorAll(".filter-btn");
  const galleryItems = document.querySelectorAll(".gallery-item");
  const galleryStatus = document.querySelector("#gallery-status");
  const expandBtn = document.querySelector("#gallery-expand-btn");
  const expandWrap = document.querySelector(".gallery-expand-wrap");
  let isExpanded = false;
  let currentFilter = "todos";

  const filterLabels = {
    todos: "Todos",
    floral: "Florais",
    vintage: "Vintage e clássicos",
    festas: "Festas e brigadeiros",
  };

  const applyFilter = (targetFilter, updateUrl = true, announce = false) => {
    currentFilter = targetFilter;
    filterBtns.forEach((b) => {
      const isMatch = b.getAttribute("data-filter") === targetFilter;
      b.classList.toggle("active", isMatch);
      b.setAttribute("aria-pressed", String(isMatch));
    });

    let visibleCount = 0;
    galleryItems.forEach((item) => {
      const category = item.getAttribute("data-category");
      const isExtra = item.getAttribute("data-extra") === "true";
      const matchesCategory = targetFilter === "todos" || category === targetFilter;
      const shouldShow = matchesCategory && (targetFilter !== "todos" || isExpanded || !isExtra);

      if (shouldShow) {
        item.removeAttribute("hidden");
        visibleCount += 1;
      } else {
        item.setAttribute("hidden", "");
      }
    });

    if (expandWrap && expandBtn) {
      const showExpand = targetFilter === "todos" && !isExpanded;
      expandWrap.hidden = !showExpand;
      expandBtn.setAttribute("aria-expanded", String(isExpanded));
    }

    if (announce && galleryStatus) {
      const label = filterLabels[targetFilter] || targetFilter;
      galleryStatus.textContent = `Exibindo ${visibleCount} ${visibleCount === 1 ? "modelo" : "modelos"} na categoria ${label}.`;
    }

    if (updateUrl && window.history && window.history.replaceState) {
      const url = new URL(window.location.href);
      if (targetFilter === "todos") {
        url.searchParams.delete("estilo");
      } else {
        url.searchParams.set("estilo", targetFilter);
      }
      window.history.replaceState({}, "", url.toString());
    }
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      applyFilter(btn.getAttribute("data-filter"), true, true);
    });
  });

  if (expandBtn) {
    expandBtn.addEventListener("click", () => {
      isExpanded = true;
      applyFilter(currentFilter, false, true);
    });
  }

  const initialFilter = new URLSearchParams(window.location.search).get("estilo");
  if (initialFilter && ["todos", "floral", "vintage", "festas"].includes(initialFilter)) {
    applyFilter(initialFilter, false, false);
  } else {
    applyFilter("todos", false, false);
  }

  // 4. Lightbox acessível (<dialog>) para ampliar fotos da galeria
  const lightbox = document.querySelector("#gallery-lightbox");
  const lightboxImg = document.querySelector("#lightbox-img");
  const lightboxTitle = document.querySelector("#lightbox-title");
  const lightboxDesc = document.querySelector("#lightbox-desc");
  const lightboxWa = document.querySelector("#lightbox-wa");
  const lightboxClose = document.querySelector("#lightbox-close");

  if (lightbox && typeof lightbox.showModal === "function") {
    document.querySelectorAll(".gallery-img-btn").forEach((imgBtn) => {
      imgBtn.addEventListener("click", () => {
        const figure = imgBtn.closest(".gallery-item");
        if (!figure) return;
        const img = imgBtn.querySelector("img");
        const title = figure.querySelector(".gallery-caption strong");
        const desc = figure.querySelector(".gallery-caption span");
        const waLink = figure.querySelector(".btn-gallery-wa");

        if (img && lightboxImg) {
          lightboxImg.src = img.src;
          lightboxImg.alt = img.alt;
        }
        if (title && lightboxTitle) lightboxTitle.textContent = title.textContent;
        if (desc && lightboxDesc) lightboxDesc.textContent = desc.textContent;
        if (waLink && lightboxWa) lightboxWa.href = waLink.href;

        lightbox.showModal();
      });
    });

    if (lightboxClose) {
      lightboxClose.addEventListener("click", () => lightbox.close());
    }

    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) lightbox.close();
    });
  }

  // 5. Botão flutuante WhatsApp visível apenas fora do Hero e do CTA final
  const floatingWa = document.querySelector("#floating-wa");
  const heroSection = document.querySelector("#inicio");
  const finalCtaSection = document.querySelector("#encomendar");

  if (floatingWa && "IntersectionObserver" in window && heroSection && finalCtaSection) {
    let heroVisible = true;
    let ctaVisible = false;

    const updateFloatingVisibility = () => {
      floatingWa.classList.toggle("is-hidden", heroVisible || ctaVisible);
    };

    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.target === heroSection) heroVisible = entry.isIntersecting;
          if (entry.target === finalCtaSection) ctaVisible = entry.isIntersecting;
        });
        updateFloatingVisibility();
      },
      { threshold: 0.15 }
    );

    visibilityObserver.observe(heroSection);
    visibilityObserver.observe(finalCtaSection);
  }

  // 6. Conversão Google Ads em cliques no WhatsApp (todos os botões wa.me)
  document.querySelectorAll('a[href^="https://wa.me/"]').forEach((waLink) => {
    waLink.addEventListener("click", () => {
      if (typeof window.gtag === "function") {
        window.gtag("event", "conversion", {
          send_to: "AW-18592602842/aj_6CI6Gpr4dENq10qFF",
          value: 1.0,
          currency: "BRL",
        });
      }
    });
  });
});
