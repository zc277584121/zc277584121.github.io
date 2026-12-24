const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('.toc a'));
const sections = links.map((link) => document.getElementById(decodeURIComponent(link.hash.slice(1))));
let active = -1;
function markSection() {
  const last = sections.findLastIndex(
    (section) => section && section.getBoundingClientRect().top <= innerHeight * 0.25,
  );
  const index = Math.max(0, last);
  if (active === index || !links.length) return;
  links[active]?.removeAttribute('aria-current');
  links[index].setAttribute('aria-current', 'location');
  active = index;
}
if (links.length) {
  document.addEventListener('scroll', markSection, { passive: true });
  window.addEventListener('resize', markSection);
  markSection();
}
const toc = document.querySelector<HTMLDetailsElement>('.mobile-toc');
toc?.addEventListener('click', (event) => {
  if (event.target instanceof HTMLAnchorElement) toc.open = false;
});

const lightbox = document.querySelector<HTMLDialogElement>('.lightbox')!;
const preview = lightbox.querySelector('img')!;
document.querySelectorAll<HTMLImageElement>('.prose img').forEach((image) => {
  if (image.closest('a')) return;
  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'zoom';
  trigger.setAttribute('aria-label', `Enlarge image: ${image.alt}`);
  image.replaceWith(trigger);
  trigger.append(image);
  trigger.addEventListener('click', () => {
    preview.src = image.currentSrc || image.src;
    preview.alt = image.alt;
    lightbox.showModal();
  });
});
lightbox.addEventListener('click', (event) => {
  if (event.target === preview) {
    lightbox.classList.toggle('full-size');
  } else {
    lightbox.close();
  }
});
lightbox.addEventListener('close', () => {
  lightbox.classList.remove('full-size');
  preview.removeAttribute('src');
  lightbox.scrollTo(0, 0);
});

document.querySelectorAll('.prose pre').forEach((pre) => {
  const code = pre.querySelector('code');
  if (!code) return;
  const frame = document.createElement('div');
  frame.className = 'code-frame';
  const copy = document.createElement('button');
  copy.textContent = 'Copy';
  copy.setAttribute('aria-label', 'Copy code');
  copy.setAttribute('aria-live', 'polite');
  pre.replaceWith(frame);
  frame.append(pre, copy);
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(code.textContent || '');
      copy.textContent = 'Copied!';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(code);
      window.getSelection()?.removeAllRanges();
      window.getSelection()?.addRange(range);
      copy.textContent = 'Selected';
    }
    setTimeout(() => {
      copy.textContent = 'Copy';
    }, 1800);
  });
});
