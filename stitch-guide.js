let guidePage = 0;

function renderGuide() {
  const pages = all(".guide-page");
  pages.forEach((page, index) => { page.hidden = index !== guidePage; });
  byId("guide-count").textContent = "Page " + (guidePage + 1) + " of " + pages.length;
  byId("guide-back").disabled = guidePage === 0;
  byId("guide-next").textContent = guidePage === pages.length - 1 ? "Finish" : "Next";
}

function openGuide() {
  guidePage = 0;
  renderGuide();
  byId("guide").showModal();
}


byId("open-guide").addEventListener("click", openGuide);
byId("learn-basics").addEventListener("click", openGuide);
byId("close-guide").addEventListener("click", () => byId("guide").close());
byId("guide-back").addEventListener("click", () => {
  guidePage = Math.max(0, guidePage - 1);
  renderGuide();
});
byId("guide-next").addEventListener("click", () => {
  if (guidePage === all(".guide-page").length - 1) byId("guide").close();
  else {
    guidePage++;
    renderGuide();
  }
});
