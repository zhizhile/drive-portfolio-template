// DOM-only interactions. The portfolio owner retains dialog and driving controls.
const pairs = new Set()
let expandedImage = null
let disposeCurrent = null

const formatTime = value => {
  const seconds = Math.max(0, Math.floor(Number(value) || 0))
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}

export function closeLightbox() {
  if (!expandedImage) return false
  const previous = expandedImage
  expandedImage = null
  previous.figure.classList.remove('in-expanded', 'is-native-size')
  previous.figure.removeAttribute('role')
  previous.figure.removeAttribute('aria-modal')
  previous.figure.removeAttribute('aria-label')
  previous.figure.querySelector('[data-story-native]')?.setAttribute('aria-pressed', 'false')
  const zoomButton = previous.figure.querySelector('[data-story-native]')
  if (zoomButton) zoomButton.textContent = '查看原尺寸'
  for (const [node, oldValue] of previous.inertNodes) node.inert = oldValue
  if (previous.scroller) previous.scroller.style.overflow = previous.overflow
  if (previous.focus?.isConnected) previous.focus.focus({ preventScroll: true })
  return true
}

function expandImage(figure) {
  if (expandedImage?.figure === figure) return
  stopAll()
  closeLightbox()
  const scroller = figure.closest('.portfolio-dialog-scroll')
  const inertNodes = []
  // With the existing modal dialog, inert siblings leave only the image controls
  // in its native focus loop. No document-wide keyboard handler is installed.
  const boundary = figure.closest('dialog') || document.body
  let node = figure
  while (node.parentElement && node !== boundary) {
    for (const sibling of node.parentElement.children) {
      if (sibling === node || !(sibling instanceof HTMLElement)) continue
      inertNodes.push([sibling, sibling.inert])
      sibling.inert = true
    }
    node = node.parentElement
  }
  expandedImage = { figure, scroller, overflow: scroller?.style.overflow || '', focus: document.activeElement, inertNodes }
  if (scroller) scroller.style.overflow = 'hidden'
  figure.classList.add('in-expanded')
  figure.setAttribute('role', 'dialog')
  figure.setAttribute('aria-modal', 'true')
  figure.setAttribute('aria-label', figure.querySelector('img')?.alt || '完整项目界面')
  figure.querySelector('[data-story-close-image]')?.focus({ preventScroll: true })
}

export function stopAll() {
  for (const pair of pairs) pair.pause()
}

function createVideoPair(element, listen) {
  const videos = [...element.querySelectorAll('[data-story-video]')]
  const playButton = element.querySelector('[data-story-play]')
  const label = element.querySelector('[data-story-play-label]')
  const replay = element.querySelector('[data-story-replay]')
  const progress = element.querySelector('[data-story-progress]')
  const clock = element.querySelector('[data-story-clock]')
  const audio = element.querySelector('[data-story-audio]')
  const status = element.querySelector('[data-story-status]')
  let playing = false
  let request = 0
  let seeking = false
  let resumeAfterScrub = false
  let disposed = false
  let lastStatus = ''
  const duration = video => Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 0
  const length = () => Math.max(0, ...videos.map(duration))
  const master = () => videos.reduce((longest, video) => duration(video) > duration(longest) ? video : longest, videos[0])
  const say = message => {
    if (lastStatus === message) return
    lastStatus = message
    status.textContent = message
  }
  const updateButton = () => {
    label.textContent = playing ? '一起暂停' : '一起播放'
    playButton.setAttribute('aria-label', playing ? '同时暂停参考片和结果片' : '同时播放参考片和结果片')
    playButton.setAttribute('aria-pressed', String(playing))
  }
  const updateProgress = (time = master()?.currentTime || 0) => {
    const total = length()
    progress.max = total || 1
    progress.disabled = total === 0
    if (!seeking) progress.value = Math.min(time, total)
    clock.textContent = `${formatTime(time)} / ${formatTime(total)}`
    progress.setAttribute('aria-valuetext', `${formatTime(time)}，总长 ${formatTime(total)}`)
  }
  const setAudio = () => videos.forEach(video => { video.muted = audio.value !== video.dataset.storyVideo })
  const setTime = time => {
    for (const video of videos) {
      if (!video.readyState) continue
      try { video.currentTime = Math.min(time, duration(video) || time) } catch { /* Metadata may be replaced while loading. */ }
    }
    updateProgress(time)
  }
  const controller = {
    element,
    pause() {
      request++
      playing = false
      for (const video of videos) video.pause()
      updateButton()
      playButton.disabled = false
    },
    async play() {
      if (disposed || !element.isConnected) return
      for (const pair of pairs) if (pair !== controller) pair.pause()
      if (videos.length < 2 || videos.some(video => !video.getAttribute('src') || video.error)) {
        say('视频暂时无法加载，可重试或用下方链接单独打开。')
        return
      }
      const ownRequest = ++request
      const total = length()
      let time = Number(progress.value) || 0
      if (total && time >= total - 0.08) time = 0
      setTime(time)
      setAudio()
      playing = true
      updateButton()
      playButton.disabled = true
      say('正在准备两段视频…')
      const playable = videos.filter(video => !duration(video) || time < duration(video) - 0.03)
      const results = await Promise.allSettled(playable.map(video => video.play()))
      if (disposed || ownRequest !== request) return
      playButton.disabled = false
      if (results.some(result => result.status === 'rejected')) {
        controller.pause()
        say('暂时无法播放。请再点“一起播放”，或用下方链接单独打开。')
        return
      }
      say('正在同步播放；较短的一段播完后停留在末尾。')
    },
    dispose() { disposed = true; controller.pause(); pairs.delete(controller) }
  }
  pairs.add(controller)
  videos.forEach(video => {
    video.muted = true
    video.playsInline = true
    listen(video, 'loadedmetadata', () => updateProgress())
    listen(video, 'durationchange', () => updateProgress())
    listen(video, 'timeupdate', () => {
      if (seeking || video !== master()) return
      updateProgress(video.currentTime)
      if (!playing) return
      for (const partner of videos) {
        if (partner === video || !partner.readyState || partner.seeking) continue
        const target = Math.min(video.currentTime, duration(partner) || video.currentTime)
        if (Math.abs(partner.currentTime - target) > 0.3) {
          try { partner.currentTime = target } catch { /* Keep the readable loading state. */ }
        }
      }
    })
    listen(video, 'ended', () => {
      if (video !== master()) return
      controller.pause()
      updateProgress(length())
      say('两段视频播放完成，可以拖动回看或从头重播。')
    })
    listen(video, 'waiting', () => { if (playing) say('视频正在缓冲，稍等片刻。') })
    listen(video, 'playing', () => {
      for (const pair of pairs) if (pair !== controller) pair.pause()
      if (playing) say('正在同步播放；较短的一段播完后停留在末尾。')
    })
    listen(video, 'error', () => {
      controller.pause()
      say(`${video.dataset.storyVideo === 'before' ? '参考片' : '结果片'}暂时加载失败，可用下方链接单独打开。`)
    })
    listen(video, 'volumechange', () => {
      if (video.muted) return
      audio.value = video.dataset.storyVideo
      for (const partner of videos) if (partner !== video) partner.muted = true
    })
  })
  listen(playButton, 'click', () => {
    if (playing) { controller.pause(); say('已暂停，可拖动进度对照画面。') }
    else void controller.play()
  })
  listen(replay, 'click', () => {
    controller.pause()
    seeking = false
    resumeAfterScrub = false
    progress.value = 0
    setTime(0)
    void controller.play()
  })
  listen(progress, 'input', () => {
    if (!seeking) resumeAfterScrub = playing
    seeking = true
    controller.pause()
    const time = Number(progress.value)
    setTime(time)
    say(`已定位到 ${formatTime(time)}，两段视频同步查看。`)
  })
  listen(progress, 'change', () => {
    seeking = false
    if (resumeAfterScrub) void controller.play()
    resumeAfterScrub = false
  })
  listen(progress, 'pointercancel', () => { seeking = false; resumeAfterScrub = false })
  listen(audio, 'change', () => {
    setAudio()
    say(audio.value === 'none' ? '两段视频已静音。' : `现在只播放${audio.value === 'before' ? '参考片' : '结果片'}的声音。`)
  })
  const details = element.closest('details')
  if (details) listen(details, 'toggle', () => { if (!details.open) controller.pause() })
  updateButton()
  updateProgress()
  return controller
}

export function mountStoryInteractions(root = document) {
  disposeCurrent?.()
  const removals = []
  const localPairs = []
  let observer = null
  const listen = (target, name, handler, options) => {
    target.addEventListener(name, handler, options)
    removals.push(() => target.removeEventListener(name, handler, options))
  }
  root.querySelectorAll('[data-story-figure]').forEach(figure => {
    const image = figure.querySelector('img')
    const measure = () => {
      if (!image.naturalWidth || !image.naturalHeight) return
      figure.style.setProperty('--story-natural-width', `${image.naturalWidth}px`)
      const crop = figure.dataset.storyCrop?.split(',').map(Number)
      if (crop?.length === 4 && crop.every(Number.isFinite) && crop[2] > 0 && crop[3] > 0) {
        figure.style.setProperty('--story-crop-aspect', String(image.naturalWidth * crop[2] / (image.naturalHeight * crop[3])))
      }
    }
    if (image.complete) measure()
    listen(image, 'load', measure)
    listen(image, 'error', () => {
      if (figure.querySelector('.story-image-error')) return
      const message = document.createElement('p')
      message.className = 'story-image-error'
      message.textContent = '图片暂时无法加载，请稍后重试。'
      figure.append(message)
    })
  })
  listen(root, 'click', event => {
    const target = event.target instanceof Element ? event.target : null
    if (!target) return
    if (target.closest('[data-story-close-image]')) { closeLightbox(); return }
    const native = target.closest('[data-story-native]')
    if (native && expandedImage) {
      const isNative = expandedImage.figure.classList.toggle('is-native-size')
      native.setAttribute('aria-pressed', String(isNative))
      native.textContent = isNative ? '适应宽度' : '查看原尺寸'
      return
    }
    const expand = target.closest('[data-story-expand]')
    if (expand) expandImage(expand.closest('[data-story-figure]'))
  })
  listen(root, 'keydown', event => {
    if (!expandedImage || event.key !== 'Tab' || expandedImage.figure.closest('dialog')) return
    const controls = [...expandedImage.figure.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),select:not([disabled])')].filter(node => node.getClientRects().length)
    const first=controls[0], last=controls.at(-1)
    if (!first) return
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
  })
  root.querySelectorAll('[data-story-pair]').forEach(element => localPairs.push(createVideoPair(element, listen)))
  if (typeof IntersectionObserver === 'function' && localPairs.length) {
    observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (!entry.isIntersecting) localPairs.find(pair => pair.element === entry.target)?.pause()
    }, { root: root instanceof Element && root.classList.contains('portfolio-dialog-scroll') ? root : null, threshold: 0 })
    localPairs.forEach(pair => observer.observe(pair.element))
  }
  listen(document, 'visibilitychange', () => { if (document.hidden) stopAll() })
  const dispose = () => {
    closeLightbox()
    localPairs.forEach(pair => pair.dispose())
    observer?.disconnect()
    removals.forEach(remove => remove())
    if (disposeCurrent === dispose) disposeCurrent = null
  }
  disposeCurrent = dispose
  return dispose
}

if (typeof window !== 'undefined') {
  window.portfolioStory = { ...(window.portfolioStory || {}), stopAll, closeLightbox, mount: mountStoryInteractions }
}
