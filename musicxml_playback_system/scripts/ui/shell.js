import { dom } from "../core/pageDom.js";
import { state } from "../core/appState.js";
import { syncMusicXmlLayoutsIn } from "../musicxml/index.js";
import { applyThemeMode, normalizeThemeMode, saveThemePreference } from "./theme.js";
import { bindMiniPlayerDockToggle } from "./miniPlayer.js";

export function openLightbox(imageElement) {
  dom.lightboxImage.src = imageElement.src;
  dom.lightboxImage.alt = imageElement.alt || "";
  dom.lightboxCaption.textContent = imageElement.dataset.lightboxCaption || imageElement.dataset.lightboxTitle || "";
  dom.lightbox.hidden = false;
  dom.lightboxClose.focus();
}

export function closeLightbox() {
  dom.lightbox.hidden = true;
  dom.lightboxImage.src = "";
  dom.lightboxCaption.textContent = "";
}

export function bindLightbox() {
  dom.lessonContent.querySelectorAll("img[data-lightboxable='true']").forEach((image) => {
    image.addEventListener("click", () => openLightbox(image));
  });
}

export function activateTab(tabButton, tabButtons, tabPanels, focusTarget = false) {
  const targetPanelId = tabButton.getAttribute("aria-controls");
  tabButtons.forEach((button) => {
    const selected = button === tabButton;
    button.setAttribute("aria-selected", selected ? "true" : "false");
    button.tabIndex = selected ? 0 : -1;
    button.classList.toggle("tabs-block__tab--active", selected);
  });
  tabPanels.forEach((panel) => {
    panel.hidden = panel.id !== targetPanelId;
  });
  const activePanel = tabPanels.find((panel) => panel.id === targetPanelId);
  if (activePanel) {
    syncMusicXmlLayoutsIn(activePanel);
  }
  if (focusTarget) {
    tabButton.focus();
  }
}

export function bindTabsInteractions() {
  const tabLists = dom.lessonContent.querySelectorAll(".tabs-block__list[role='tablist']");
  tabLists.forEach((tabList) => {
    const tabButtons = [...tabList.querySelectorAll(".tabs-block__tab[role='tab']")];
    if (!tabButtons.length) {
      return;
    }

    const section = tabList.closest(".tabs-block");
    const tabPanels = section ? [...section.querySelectorAll(".tabs-block__panel[role='tabpanel']")] : [];

    tabButtons.forEach((tabButton) => {
      tabButton.addEventListener("click", () => {
        activateTab(tabButton, tabButtons, tabPanels);
      });
    });

    tabList.addEventListener("keydown", (event) => {
      const activeElement = document.activeElement;
      const currentIndex = tabButtons.findIndex((button) => button === activeElement);
      if (currentIndex < 0) {
        return;
      }

      let nextIndex = null;
      if (event.key === "ArrowRight") {
        nextIndex = (currentIndex + 1) % tabButtons.length;
      } else if (event.key === "ArrowLeft") {
        nextIndex = (currentIndex - 1 + tabButtons.length) % tabButtons.length;
      } else if (event.key === "Home") {
        nextIndex = 0;
      } else if (event.key === "End") {
        nextIndex = tabButtons.length - 1;
      } else if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        activateTab(tabButtons[currentIndex], tabButtons, tabPanels);
        return;
      }

      if (nextIndex !== null) {
        event.preventDefault();
        activateTab(tabButtons[nextIndex], tabButtons, tabPanels, true);
      }
    });
  });
}

export function openAccordionItem(activeTrigger, triggers, panels, focusTarget = false) {
  const targetPanelId = activeTrigger?.getAttribute("aria-controls") || "";
  const shouldCollapse = activeTrigger?.getAttribute("aria-expanded") === "true";
  triggers.forEach((trigger) => {
    const isActive = !shouldCollapse && trigger === activeTrigger;
    trigger.setAttribute("aria-expanded", isActive ? "true" : "false");
    trigger.classList.toggle("accordion-block__trigger--open", isActive);
  });
  let openedPanel = null;
  panels.forEach((panel) => {
    const isActive = !shouldCollapse && panel.id === targetPanelId;
    panel.hidden = !isActive;
    if (isActive) {
      openedPanel = panel;
    }
  });
  if (openedPanel) {
    syncMusicXmlLayoutsIn(openedPanel);
  }
  if (focusTarget) {
    activeTrigger.focus();
  }
}

export function bindAccordionInteractions() {
  const containers = dom.lessonContent.querySelectorAll(".accordion-block__items");
  containers.forEach((container) => {
    const triggers = [...container.querySelectorAll(".accordion-block__trigger[data-accordion-control='trigger']")];
    const panels = [...container.querySelectorAll(".accordion-block__panel[data-accordion-control='panel']")];
    if (!triggers.length) {
      return;
    }

    triggers.forEach((trigger) => {
      trigger.addEventListener("click", () => {
        openAccordionItem(trigger, triggers, panels);
      });
    });

    container.addEventListener("keydown", (event) => {
      const activeElement = document.activeElement;
      const currentIndex = triggers.findIndex((trigger) => trigger === activeElement);
      if (currentIndex < 0) {
        return;
      }

      let nextIndex = null;
      if (event.key === "ArrowDown") {
        nextIndex = (currentIndex + 1) % triggers.length;
      } else if (event.key === "ArrowUp") {
        nextIndex = (currentIndex - 1 + triggers.length) % triggers.length;
      } else if (event.key === "Home") {
        nextIndex = 0;
      } else if (event.key === "End") {
        nextIndex = triggers.length - 1;
      } else if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openAccordionItem(triggers[currentIndex], triggers, panels);
        return;
      }

      if (nextIndex !== null) {
        event.preventDefault();
        triggers[nextIndex].focus();
      }
    });
  });
}

export function closeSidebar() {
  dom.sidebar.classList.remove("sidebar--open");
  dom.menuButton.setAttribute("aria-expanded", "false");
}

export function openSidebar() {
  dom.sidebar.classList.add("sidebar--open");
  dom.menuButton.setAttribute("aria-expanded", "true");
}

export function setupShellInteractions({ getHashLessonId, selectLesson, updateReadingProgressFromScroll, updateActiveTocOnScroll, updateBackToTopVisibility }) {
  if (dom.themeSelect) {
    dom.themeSelect.addEventListener("change", () => {
      const mode = normalizeThemeMode(dom.themeSelect.value);
      applyThemeMode(mode);
      saveThemePreference(mode);
    });
  }

  dom.menuButton.addEventListener("click", () => {
    const isOpen = dom.sidebar.classList.contains("sidebar--open");
    if (isOpen) {
      closeSidebar();
    } else {
      openSidebar();
    }
  });

  bindMiniPlayerDockToggle();

  dom.backButton.addEventListener("click", () => {
    if (window.history.length > 1) {
      window.history.back();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeSidebar();
      closeLightbox();
    }
  });

  document.addEventListener("click", (event) => {
    const onMobile = window.matchMedia("(max-width: 1024px)").matches;
    if (!onMobile) {
      return;
    }
    const clickInsideSidebar = dom.sidebar.contains(event.target);
    const clickOnToggle = dom.menuButton.contains(event.target);
    if (!clickInsideSidebar && !clickOnToggle) {
      closeSidebar();
    }
  });

  window.addEventListener("hashchange", () => {
    const hashLessonId = getHashLessonId();
    if (hashLessonId && hashLessonId !== state.selectedLessonId) {
      selectLesson(hashLessonId, { updateUrl: false });
    }
  });

  dom.lessonToc.addEventListener("click", (event) => {
    const link = event.target.closest(".toc__item-link");
    if (!link) {
      return;
    }
    event.preventDefault();
    const targetSection = document.getElementById(link.dataset.sectionId || "");
    if (targetSection) {
      targetSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });

  window.addEventListener("scroll", () => {
    updateReadingProgressFromScroll();
    updateActiveTocOnScroll();
    updateBackToTopVisibility();
  });

  dom.lightboxOverlay.addEventListener("click", closeLightbox);
  dom.lightboxClose.addEventListener("click", closeLightbox);
  dom.backToTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}