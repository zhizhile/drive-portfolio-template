import { createGuidedController } from './guided-controller.js'
import { projects, projectsById } from './data/portfolio-projects.js'
import { profile } from './data/template.js'
import { escapeHTML as html, renderStoryActor } from './story-renderer.js'
import './guided-ui.css'
import './comic-cases.css'

// Enter the driving world directly, without the upstream start screen.
if (!location.hash || location.hash.startsWith('#project-')) {
  const entry = location.hash.slice(1)
  history.replaceState(null, '', `${location.pathname}${location.search}#skip${entry ? '/' + entry : ''}`)
}
document.documentElement.classList.add('guided-study')

const chapters = ['认识我', '我的能力', '项目地图']
let selectedProject = projects[0]?.id

function projectCard(project) {
  if (!project) return '<p class="guide-empty">项目将在这里展出。</p>'
  const { id, category, title, cover, liveUrl, liveLabel, liveNote } = project
  const facts = [
    ['目标', project.goal], ['我的角色', project.role],
    ['主要产出', project.output], ['项目价值', project.value]
  ].filter(([, value]) => value)
  const preview = cover
    ? `<img src="${html(cover)}" alt="${html(title)}的项目封面" loading="lazy">`
    : `<div class="guide-skill-cover">${renderStoryActor(project.story?.scenes?.[0]?.pose || 'think', '项目角色')}</div>`
  const live = liveUrl ? `<a class="guide-demo-button" href="${html(liveUrl)}" target="_blank" rel="noopener noreferrer">${html(liveLabel || '打开项目')} ↗</a>` : ''
  return `<article class="guide-project-card">
    <div class="guide-project-top"><div>${category ? `<span class="guide-card-number">${html(category)}</span>` : ''}<h3>${html(title)}</h3></div>
      <div class="guide-project-links"><button class="guide-primary" data-portfolio-open="${html(id)}">读项目漫画 →</button>${live}</div>
    </div>
    <div class="guide-project-body">
      <button class="guide-project-preview" data-portfolio-open="${html(id)}" aria-label="打开${html(title)}的案例">${preview}</button>
      ${facts.length ? `<dl class="guide-project-facts">${facts.map(([label, value]) => `<div><dt>${label}</dt><dd>${html(value)}</dd></div>`).join('')}</dl>` : ''}
    </div>${liveUrl && liveNote ? `<p class="guide-demo-note">${html(liveNote)}</p>` : ''}
  </article>`
}
const skills = (profile.skills || []).filter(skill => skill?.title)
const root = document.createElement('div')
root.id = 'guided-experience'
root.dataset.mode = 'guided'
root.dataset.chapter = '0'
root.innerHTML = `
  <div class="guide-shade" aria-hidden="true"></div>
  <header class="guide-header">
    <button class="guide-name" data-go="0" aria-label="回到个人首页">${html(profile.name || '个人作品集')}${profile.profession ? `<span>${html(profile.profession)}</span>` : ''}</button>
    <nav class="guide-tabs" aria-label="主要导航">
      <button data-portfolio-open="about">个人档案</button>
      <button data-portfolio-open="directory">项目目录</button>
    </nav>
    <button class="guide-mode" data-mode disabled><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2.5"/><path d="M4 10.5h5.5m5 0H20M12 14.5v6"/></svg><span>自由驾驶</span></button>
  </header>

  <main class="guide-content" aria-label="个人作品集导览">
    <section class="guide-chapter guide-intro is-active" data-panel="0" aria-labelledby="intro-heading">
      <h1 id="intro-heading">开车逛我的<br><span>作品集</span></h1>
      ${profile.intro ? `<p class="guide-lead">${html(profile.intro)}</p>` : ''}
      <div class="guide-actions">
        <button class="guide-primary" data-go="1">跟车导览 <span aria-hidden="true">→</span></button>
        <button class="guide-text-button" data-portfolio-open="directory">直接看项目</button>
      </div>
    </section>

    <section class="guide-chapter guide-capabilities" data-panel="1" aria-labelledby="capability-heading" hidden>
      <h2 id="capability-heading">${skills.length ? '我的能力' : '关于我'}</h2>
      ${skills.length ? `<div class="guide-capability-grid">${skills.map(skill => `<article><h3>${html(skill.title)}</h3>${skill.detail ? `<p>${html(skill.detail)}</p>` : ''}${projectsById[skill.projectId] ? `<button class="guide-skill-link" data-portfolio-open="${html(skill.projectId)}">看相关项目 ↗</button>` : ''}</article>`).join('')}</div>` : `<p class="guide-lead">${html(profile.overview || profile.intro || profile.name)}</p>`}
      <div class="guide-actions"><button class="guide-primary" data-go="2">下一站 · 项目地图 →</button><button class="guide-text-button" data-portfolio-open="about">查看个人档案</button></div>
    </section>

    <section class="guide-chapter guide-products" data-panel="2" aria-labelledby="product-heading" hidden>
      <h2 id="product-heading">项目地图</h2>
      ${projects.length > 1 ? `<nav class="guide-project-picker" aria-label="选择项目">${projects.map(project => `<button data-project-select="${html(project.id)}" aria-pressed="${project.id === selectedProject}">${html(project.shortTitle || project.title)}</button>`).join('')}</nav>` : ''}
      <div id="guide-selected-project">${projectCard(projects[0])}</div>
    </section>
  </main>

  <div class="guide-drive-note" hidden><strong>自由驾驶</strong><span class="desktop-drive-hint">方向键 / WASD 行驶 · B 刹车</span><span class="touch-drive-hint">拖动摇杆开车</span></div>
  <div class="guide-nearby" hidden><div><span>已到达作品展区</span><strong>${projects.length} 个项目</strong></div><button class="guide-primary" data-portfolio-open="directory">打开目录</button></div>
  <div class="guide-travel" role="status" aria-live="polite" hidden><span class="guide-travel-dot"></span><span data-travel-label>正在前往下一站</span></div>

  <footer class="guide-footer">
    <span class="guide-scroll-hint">向下滚动，跟着小车认识我</span>
    <nav class="guide-progress" aria-label="导览章节">${chapters.map((name, i) => `<button data-go="${i}" aria-current="${i === 0 ? 'step' : 'false'}"><span>0${i + 1}</span>${name}</button>`).join('')}</nav>
  </footer>
  <div class="guide-loading" role="status"><span class="guide-loading-line"></span><span data-loading-label>正在准备三维场景…</span><button data-portfolio-open="directory">先看项目</button></div>
`
document.body.append(root)

let state = { ready: false, mode: 'guided', chapter: 0, moving: false, caseOpen: false, nearProject: false }
let lastChapter = -1
const modeButton = root.querySelector('button[data-mode]')
const panels = [...root.querySelectorAll('[data-panel]')]

function render(nextState) {
  state = { ...state, ...nextState }
  root.dataset.mode = state.mode
  root.dataset.chapter = state.chapter
  root.classList.toggle('is-moving', state.moving)
  root.classList.toggle('is-ready', state.ready)
  root.classList.toggle('is-case-open', state.caseOpen)
  document.documentElement.classList.toggle('guide-free-drive', state.mode === 'drive')
  modeButton.disabled = !state.ready || state.caseOpen
  modeButton.querySelector('span').textContent = state.mode === 'drive' ? '返回导览' : '自由驾驶'
  modeButton.setAttribute('aria-pressed', String(state.mode === 'drive'))
  const loading = root.querySelector('.guide-loading')
  loading.hidden = state.ready
  for (const panel of panels) {
    const visible = state.mode === 'guided' && Number(panel.dataset.panel) === state.chapter
    panel.hidden = !visible
    panel.classList.toggle('is-active', visible)
    panel.inert = !visible || state.moving
    if (lastChapter !== state.chapter) panel.scrollTop = 0
  }
  lastChapter = state.chapter
  for (const button of root.querySelectorAll('[data-go]')) {
    const index = Number(button.dataset.go)
    button.disabled = !state.ready || state.caseOpen
    if (button.closest('.guide-progress')) button.setAttribute('aria-current', index === state.chapter ? 'step' : 'false')
  }
  root.querySelector('.guide-drive-note').hidden = state.mode !== 'drive' || state.caseOpen
  root.querySelector('.guide-nearby').hidden = state.mode !== 'drive' || !state.nearProject || state.caseOpen
  root.querySelector('.guide-travel').hidden = (!state.moving && !state.routeNotice) || state.caseOpen
  root.querySelector('[data-travel-label]').textContent = state.routeNotice || `正在前往「${chapters[state.chapter]}」`
  root.querySelector('.guide-progress').hidden = state.mode !== 'guided'
  root.querySelector('.guide-scroll-hint').textContent = state.mode === 'drive' ? '随时点击「返回导览」，回到刚才那一站' : state.chapter === 2 ? '打开案例看细节，关闭后回到这里' : '向下滚动，跟着小车认识我'
}

const controller = createGuidedController({ onStateChange: render, onReady: render, onArrival: render })
root.addEventListener('click', event => {
  const projectChoice = event.target.closest('[data-project-select]')
  if (projectChoice) {
    selectedProject = projectChoice.dataset.projectSelect
    root.querySelector('#guide-selected-project').innerHTML = projectCard(projectsById[selectedProject])
    for (const choice of root.querySelectorAll('[data-project-select]')) choice.setAttribute('aria-pressed', String(choice === projectChoice))
  }
  const destination = event.target.closest('[data-go]')
  if (destination && state.ready && !state.caseOpen) {
    destination.blur()
    controller.goTo(Number(destination.dataset.go))
  }
  if (event.target.closest('button[data-mode]') && state.ready && !state.caseOpen) {
    modeButton.blur()
    controller.setMode(state.mode === 'drive' ? 'guided' : 'drive')
  }
})

// Wheel changes stations only at the edge of the current readable panel.
// A gesture is latched until its momentum ends, so it cannot skip two chapters.
let wheelTotal = 0
let wheelLocked = false
let wheelTimer
window.addEventListener('wheel', event => {
  if (!state.ready || state.caseOpen || state.mode !== 'guided' || event.ctrlKey) return
  const panel = event.target.closest?.('.guide-chapter')
  if (panel && panel.scrollHeight > panel.clientHeight + 2) {
    const canRead = event.deltaY > 0 ? panel.scrollTop + panel.clientHeight < panel.scrollHeight - 2 : panel.scrollTop > 2
    if (canRead) return
  }
  event.preventDefault()
  event.stopImmediatePropagation()
  clearTimeout(wheelTimer)
  wheelTimer = setTimeout(() => { wheelLocked = false; wheelTotal = 0 }, 280)
  if (wheelLocked || state.moving) return
  wheelTotal += event.deltaY
  if (Math.abs(wheelTotal) < 65) return
  const next = Math.max(0, Math.min(2, state.chapter + Math.sign(wheelTotal)))
  wheelLocked = true
  wheelTotal = 0
  if (next !== state.chapter) controller.goTo(next)
}, { capture: true, passive: false })

window.addEventListener('keydown', event => {
  if (!state.ready || state.caseOpen || state.mode !== 'guided' || state.moving) return
  if (/INPUT|TEXTAREA|SELECT/.test(event.target.tagName)) return
  if (event.key === 'PageDown' || event.key === 'PageUp') {
    event.preventDefault()
    controller.goTo(Math.max(0, Math.min(2, state.chapter + (event.key === 'PageDown' ? 1 : -1))))
  }
})

window.addEventListener('portfolio:open', event => {
  const close = document.querySelector('#portfolio-dialog .portfolio-close')
  if (close) {
    close.innerHTML = '返回地图 <span aria-hidden="true">×</span>'
    close.setAttribute('aria-label', '关闭案例，返回地图')
  }
  const project = projectsById[event.detail?.id]
  document.querySelector('.guide-case-live')?.remove()
  if (project?.liveUrl) {
    const header = document.querySelector('#portfolio-dialog .portfolio-dialog-header')
    if (header && !header.querySelector('.guide-case-live')) {
      const link = document.createElement('a')
      link.className = 'guide-case-live'
      link.href = project.liveUrl
      link.target = '_blank'
      link.rel = 'noopener noreferrer'
      link.textContent = project.liveLabel || '打开项目 ↗'
      header.insertBefore(link, close)
    }
  } else document.querySelector('.guide-case-live')?.remove()
})
window.guidedPreview = { goTo: controller.goTo, setMode: controller.setMode, getState: controller.getState }
let sceneUnavailable = false
window.addEventListener('portfolio:scene-unavailable', () => {
  sceneUnavailable = true
  root.querySelector('[data-loading-label]').textContent = '当前浏览器无法显示 3D 场景，你可以直接看项目。'
  root.querySelector('.guide-loading-line')?.remove()
})
setTimeout(() => {
  if (!state.ready && !sceneUnavailable) root.querySelector('[data-loading-label]').textContent = '场景仍在加载，你可以先看项目。'
}, 25000)
render(state)
