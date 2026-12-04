import './portfolio-overlay.css'
import './case-depth.css'
import './story.css'
import { mountStoryInteractions } from './story-interactions.js'
import { Game } from './Game/Game.js'

import { profile } from './data/template.js'
import { escapeHTML as html } from './story-renderer.js'
import CASE_CONTENT from './data/portfolio-content.js'
import { projects } from './data/portfolio-projects.js'
function installPortfolioUI() {
  if (document.querySelector('#portfolio-dialog')) return
  const hud = document.createElement('nav')
  hud.className = 'portfolio-hud'
  hud.setAttribute('aria-label', '作品集')
  hud.innerHTML = `<button class="portfolio-identity" data-portfolio-open="about"><strong>${html(profile.name || '个人档案')}</strong><span>${html(profile.profession)}</span></button><button class="portfolio-hud-travel" data-portfolio-travel="projects">去作品展区</button><button class="portfolio-hud-work" data-portfolio-open="directory">读项目案例 ↗</button>`
  document.body.append(hud)

  const dialog = document.createElement('dialog')
  dialog.id = 'portfolio-dialog'
  dialog.setAttribute('aria-labelledby', 'portfolio-heading')
  dialog.innerHTML = '<header class="portfolio-dialog-header"><button class="portfolio-back" type="button" data-portfolio-open="directory" aria-label="返回作品目录">← 作品目录</button><p id="portfolio-heading">我的作品</p><button class="portfolio-close" type="button" aria-label="关闭作品，返回驾驶">返回驾驶 <span aria-hidden="true">×</span></button></header><div class="portfolio-dialog-scroll" tabindex="0"></div>'
  document.body.append(dialog)
  const content = dialog.querySelector('.portfolio-dialog-scroll')
  content.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]')
    if (!link) return
    const target = document.getElementById(link.hash.slice(1))
    if (!target || !content.contains(target)) return
    event.preventDefault()
    event.stopPropagation()
    target.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  })
  const heading = dialog.querySelector('#portfolio-heading')
  const back = dialog.querySelector('.portfolio-back')
  const closeButton = dialog.querySelector('.portfolio-close')
  const anchorCases = new Map([
    ...projects.map(project => [`project-${project.id}`, project.id]),
    ...['skills', 'experience', 'education', 'contact', 'about'].map(anchor => [anchor, 'about']),
    ['cases', 'directory']
  ])
  let previousFilters = null
  let savedPlayer = null
  let savedPlayerState = null
  let savedFocus = null
  let currentCase = 'directory'
  let mediaObserver = null
  let storyDispose = null
  let travelRequest = 0

  function lockDriving() {
    const game = Game.getInstance()
    if (!game?.inputs || previousFilters) return
    previousFilters = [...game.inputs.filters]
    const movement = ['forward', 'backward', 'left', 'right', 'boost', 'brake', 'suspensions', 'nipplePointer']
    for (const name of movement) {
      const action = game.inputs.actions.get(name)
      if (!action) continue
      for (const key of [...action.activeKeys]) game.inputs.end(key)
    }
    game.inputs.filters.clear()
    game.inputs.filters.add('portfolio')
    if (game.player) {
      savedPlayer = game.player
      savedPlayerState = game.player.state
      game.player.state = game.player.constructor.STATE_LOCKED
    }
    game.inputs.nipple?.reset?.()
    document.documentElement.classList.add('portfolio-open')
  }

  function unlockDriving() {
    const game = Game.getInstance()
    if (game?.inputs && previousFilters && game.inputs.filters.has('portfolio')) {
      game.inputs.filters.clear()
      for (const filter of previousFilters) game.inputs.filters.add(filter)
    }
    previousFilters = null
    if (savedPlayer) savedPlayer.state = savedPlayerState
    savedPlayer = null
    savedPlayerState = null
    document.documentElement.classList.remove('portfolio-open')
  }

  function stopMedia() {
    window.portfolioStory?.stopAll()
    storyDispose?.()
    storyDispose = null
    content.querySelectorAll('video').forEach(video => video.pause())
    // Remove cross-origin players so they cannot continue playing after closing.
    content.querySelectorAll('iframe').forEach(frame => frame.remove())
    mediaObserver?.disconnect()
    mediaObserver = null
  }

  function directoryHTML() {
    const list = projects.map((project, index) => `<button class="portfolio-case-button" data-portfolio-open="${html(project.id)}">
      <span class="portfolio-case-number">${String(index + 1).padStart(2, '0')}</span>
      <span>${project.category ? `<small>${html(project.category)}</small>` : ''}<strong>${html(project.title)}</strong>${project.goal ? `<span class="portfolio-case-summary">${html(project.goal)}</span>` : ''}</span><span class="portfolio-case-arrow" aria-hidden="true">↗</span></button>`).join('')
    return `<section class="portfolio-directory"><p class="portfolio-kicker">${html(profile.name)}</p><h1>项目目录</h1><div class="portfolio-case-list">${list || '<p class="portfolio-introduction">项目将在这里展出。</p>'}</div><button class="portfolio-about-link" data-portfolio-open="about">查看个人档案 →</button><p class="portfolio-attribution">3D 场景与驾驶系统基于 <a href="https://github.com/brunosimon/folio-2025" target="_blank" rel="noopener noreferrer">Bruno Simon 的开源作品（MIT）</a>。</p></section>`
  }

  function resizePlayers() {
    content.querySelectorAll('.comparison-original iframe').forEach(frame => {
      const parent = frame.parentElement
      const scale = Math.min(parent.clientWidth / 760, parent.clientHeight / 464)
      frame.style.transform = `translate(-50%, -50%) scale(${scale})`
    })
  }

  function openCase(id = 'directory') {
    travelRequest++
    document.querySelector('.portfolio-travel-note')?.classList.remove('is-visible')
    if (!Object.hasOwn(CASE_CONTENT, id) && id !== 'directory') id = 'directory'
    currentCase = id
    if (!dialog.open) {
      savedFocus = document.activeElement
      lockDriving()
      dialog.showModal()
    }
    const exhibit = Game.getInstance()?.world?.areas?.projects
    const returnLabel = previousFilters?.includes('cinematic') && exhibit && [exhibit.constructor.STATE_OPEN, exhibit.constructor.STATE_OPENING].includes(exhibit.state)
      ? '返回展板'
      : '返回驾驶'
    closeButton.firstChild.textContent = `${returnLabel} `
    closeButton.setAttribute('aria-label', `关闭作品，${returnLabel}`)
    stopMedia()
    content.innerHTML = id === 'directory' ? directoryHTML() : CASE_CONTENT[id]
    storyDispose = mountStoryInteractions(content)
    heading.textContent = id === 'directory' ? '我的作品' : id === 'about' ? '个人档案' : projects.find(item => item.id === id)?.title || '项目案例'
    back.hidden = id === 'directory'
    content.querySelectorAll('a[href^="#"]').forEach(link => {
      const anchor = link.hash.slice(1)
      const target = document.getElementById(anchor)
      if ((!target || !content.contains(target)) && anchorCases.has(anchor)) {
        link.dataset.portfolioOpen = anchorCases.get(anchor)
      }
    })
    content.scrollTop = 0
    mediaObserver = new ResizeObserver(resizePlayers)
    content.querySelectorAll('.comparison-player').forEach(player => mediaObserver.observe(player))
    requestAnimationFrame(resizePlayers)
    closeButton.focus({ preventScroll: true })
    window.dispatchEvent(new CustomEvent('portfolio:open', { detail: { id } }))
  }

  function closeCase() {
    if (dialog.open) dialog.close()
  }
  function goToProjects() {
    const travel = () => {
      const game = Game.getInstance()
      if (!game?.player || !game.respawns?.getByName('projects')) return
      const request = ++travelRequest
      document.activeElement?.blur()
      // Keep the native map transition and open its original project cinematic on arrival.
      game.menu?.close()
      game.modals?.close()
      game.world?.areas?.projects?.close()
      game.world?.areas?.lab?.close()
      let note = document.querySelector('.portfolio-travel-note')
      if (!note) {
        note = document.createElement('p')
        note.className = 'portfolio-travel-note'
        note.setAttribute('role', 'status')
        document.body.append(note)
      }
      note.textContent = '正在前往作品展区…'
      note.classList.add('is-visible')
      clearTimeout(note.hideTimer)
      game.player.respawn('projects', () => {
        game.view.focusPoint.isTracking = true
        // Respawn's callback runs before moving the car; wait for the native fade to finish.
        const openOnArrival = () => {
          if (request !== travelRequest) return
          if (game.overlay.mesh.visible) {
            requestAnimationFrame(openOnArrival)
            return
          }
          game.world.areas.projects.open()
          const touchMode = game.inputs.mode === game.inputs.constructor.MODE_TOUCH || matchMedia('(pointer: coarse)').matches
          note.textContent = touchMode
            ? '展板已打开。点打开按钮读案例，点关闭回到驾驶。'
            : '展板已打开。按回车键读案例，按 Esc 键回到驾驶。'
          note.hideTimer = setTimeout(() => note.classList.remove('is-visible'), 12000)
        }
        requestAnimationFrame(openOnArrival)
      })
    }
    if (dialog.open) {
      dialog.addEventListener('close', travel, { once: true })
      closeCase()
    } else travel()
  }
  closeButton.addEventListener('click', closeCase)
  dialog.addEventListener('close', () => {
    stopMedia()
    content.replaceChildren()
    unlockDriving()
    if (savedFocus?.isConnected) savedFocus.focus({ preventScroll: true })
    window.dispatchEvent(new CustomEvent('portfolio:close', { detail: { id: currentCase } }))
  })
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return
    const rect = dialog.getBoundingClientRect()
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) closeCase()
  })
  document.addEventListener('click', event => {
    if (event.target.closest('[data-portfolio-travel]')) {
      event.preventDefault()
      goToProjects()
      return
    }
    const trigger = event.target.closest('[data-portfolio-open]')
    if (!trigger) return
    event.preventDefault()
    event.stopPropagation()
    openCase(trigger.dataset.portfolioOpen)
  })
  // Capture before the game sees keys. Native dialog tab focus and scrolling still work.
  for (const type of ['keydown', 'keyup']) window.addEventListener(type, event => {
    if (!dialog.open) return
    event.stopImmediatePropagation()
    if (type === 'keydown' && event.key === 'Escape') {
      event.preventDefault()
      if (window.portfolioStory?.closeLightbox()) return
      const expandedTour = content.querySelector('.product-tour.is-expanded')
      if (expandedTour) {
        expandedTour.querySelector('[data-tour-zoom]').click()
        return
      }
      closeCase()
    }
  }, true)
  window.addEventListener('wheel', event => {
    if (dialog.open) event.stopImmediatePropagation()
  }, { capture: true, passive: true })

  window.openPortfolioCase = openCase
  window.closePortfolioCase = closeCase
  window.portfolioUI = {
    open: openCase,
    close: closeCase,
    goToProjects,
    getState: () => ({ open: dialog.open, case: currentCase, filters: [...(Game.getInstance()?.inputs?.filters || [])] }),
    show: () => hud.classList.add('is-ready'),
    hide: () => hud.classList.remove('is-ready'),
    cases: projects.map(({ id, title }) => ({ id, title }))
  }
  const initialCase = location.hash.match(/^#(?:skip\/)?project-(.+)$/)?.[1]
  if (initialCase && projects.some(project => project.id === initialCase)) openCase(initialCase)
  const readyTimer = setInterval(() => {
    const game = Game.getInstance()
    if (!game?.world?.areas) return
    hud.classList.add('is-ready')
    clearInterval(readyTimer)
  }, 500)
  // Loading the original game may take time; the text portfolio remains accessible.
  setTimeout(() => hud.classList.add('is-ready'), 15000)
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', installPortfolioUI, { once: true })
else installPortfolioUI()
