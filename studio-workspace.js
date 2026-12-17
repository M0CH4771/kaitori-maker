(() => {
  const studio = document.getElementById("buylistMakerView");
  if (!studio) return;
  const views = Array.from(studio.querySelectorAll("[data-studio-view]"));
  const narrow = window.matchMedia("(max-width: 959px)");
  function setMobileView(view, move) {
    studio.dataset.workspaceView = view;
    views.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.studioView === view)));
    requestAnimationFrame(() => window.dispatchEvent(new Event("resize")));
    if (move && narrow.matches) studio.querySelector(".studio-workbar").scrollIntoView({block: "start"});
  }
  views.forEach(button => button.addEventListener("click", () => setMobileView(button.dataset.studioView, true)));
  studio.querySelectorAll(".studio-section-links a").forEach(link => {
    link.addEventListener("click", event => {
      const destination = document.getElementById(link.hash.slice(1));
      if (!destination) return;
      event.preventDefault();
      if (destination instanceof HTMLDetailsElement) destination.open = true;
      setMobileView("edit", false);
      requestAnimationFrame(() => destination.scrollIntoView({block: "start"}));
    });
  });
  setMobileView("edit", false);
})();
