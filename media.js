// Media on CEH Core. Keep the matching snapshot on Pages for outages.
(() => {
  const base = 'https://ceh-core.taild75a42.ts.net/assets/4ade0bf/';
  let offline = false;
  function local(path) {
    return path.startsWith(base) ? '/' + path.slice(base.length) : path;
  }
  function recover(node) {
    const src = node.currentSrc || node.src;
    if (!src || !src.startsWith(base) || node.dataset.pagesRetry) return false;
    node.dataset.pagesRetry = '1';
    if (node.parentElement?.tagName === 'PICTURE') {
      for (const source of node.parentElement.querySelectorAll('source')) {
        source.srcset = local(source.srcset);
      }
    }
    const playing = node.tagName === 'VIDEO' && (node.autoplay || !node.paused);
    node.src = local(src);
    if (playing) node.play().catch(() => {});
    return true;
  }
  window.cehMedia = path => {
    const url = new URL(path, document.baseURI);
    return offline ? url.href : base + url.pathname.slice(1);
  };
  window.addEventListener('error', event => {
    const node = event.target;
    if ((node instanceof HTMLImageElement || node instanceof HTMLVideoElement) && recover(node)) {
      event.stopImmediatePropagation();
    }
  }, true);
  function usePages() {
    offline = true;
    document.documentElement.classList.add('pages-media');
    for (const node of document.querySelectorAll('img,video')) {
      if (node instanceof HTMLImageElement ? !node.naturalWidth : !node.readyState) recover(node);
      if (node.poster?.startsWith(base)) node.poster = local(node.poster);
    }
    for (const node of document.querySelectorAll('a[href],link[rel*=icon]')) {
      if (node.href.startsWith(base)) node.href = local(node.href);
    }
  }
  const probe = new Image();
  const timer = setTimeout(usePages, 4200);
  probe.onload = () => clearTimeout(timer);
  probe.onerror = () => {clearTimeout(timer);usePages()};
  probe.src = base + 'favicon.png';
  document.addEventListener('DOMContentLoaded', () => {if (offline) usePages()});
})();
