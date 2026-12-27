import { copy } from "./copy";

const article = document.querySelector("article")!;
for (const block of article.querySelectorAll(".code")) {
  const code = block.querySelector("pre")!;
  const button = block.querySelector("button")!;
  button.onclick = () => copy(code.textContent, button);
}

const dialog = document.querySelector("dialog")!;
dialog.onclick = () => dialog.close();
for (const img of article.querySelectorAll("img")) {
  const button = document.createElement("button");
  button.className = "zoom";
  button.ariaLabel = "Zoom image: " + img.alt;
  img.replaceWith(button);
  button.append(img);
  button.onclick = () => {
    const preview = dialog.querySelector("img")!;
    preview.src = img.src;
    preview.alt = img.alt;
    dialog.showModal();
    dialog.scrollTo(0, 0);
  };
}

const track = document.querySelector<HTMLElement>(".progress")!;
const bar = track.querySelector("span")!;
function progress() {
  const { top, height } = article.getBoundingClientRect();
  const ratio = scrollY / (scrollY + top + height - innerHeight);
  track.hidden = ratio >= 1;
  bar.style.transform = "scaleY(" + Math.max(0, Math.min(1, ratio)) + ")";
}
window.addEventListener("scroll", progress, { passive: true });
window.addEventListener("resize", progress);
progress();
