import ScrollReveal from 'scrollreveal';

const isSSR = typeof window === 'undefined';
const sr = isSSR ? null : ScrollReveal();

// ScrollReveal measures where each element sits once. Fonts and images that
// arrive later make the page taller, so sections would reveal late; measure
// again whenever the page height changes.
if (sr && typeof ResizeObserver !== 'undefined') {
  let height = 0;
  let pending = 0;
  new ResizeObserver(() => {
    cancelAnimationFrame(pending);
    pending = requestAnimationFrame(() => {
      const next = document.documentElement.scrollHeight;
      if (next !== height) {
        height = next;
        sr.delegate();
      }
    });
  }).observe(document.body);
}

export default sr;
