// Same small, local-only interaction in the driving portfolio and text version.
(() => {
  const setZoom = (tour, expanded) => {
    tour.classList.toggle('is-expanded', expanded)
    const button = tour.querySelector('[data-tour-zoom]')
    button.textContent = expanded ? '收起大图' : '放大截图'
    button.setAttribute('aria-pressed', String(expanded))
    tour.querySelector('[data-tour-hint]').textContent = expanded
      ? '已按原图大小显示，可左右、上下滑动查看；按 Esc 收起'
      : '真实运行截图 · 可放大阅读细节'
    tour.querySelectorAll('.tour-viewport').forEach(view => view.scrollTo(0, 0))
  }
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-tour-tab], [data-tour-zoom]')
    const tour = button?.closest('.product-tour')
    if (!tour) return
    if (button.hasAttribute('data-tour-zoom')) {
      setZoom(tour, !tour.classList.contains('is-expanded'))
      return
    }
    const key = button.dataset.tourTab
    tour.querySelectorAll('[data-tour-tab]').forEach(tab => tab.setAttribute('aria-pressed', String(tab.dataset.tourTab === key)))
    tour.querySelectorAll('[data-tour-panel]').forEach(panel => { panel.hidden = panel.dataset.tourPanel !== key })
    setZoom(tour, false)
  })
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return
    const expanded = document.querySelector('.product-tour.is-expanded')
    if (expanded) { event.preventDefault(); setZoom(expanded, false) }
  })
})()
