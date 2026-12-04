/** Pure HTML renderer. Story data supplies all product facts and media paths. */
import { projectsById } from './data/portfolio-projects.js'
export const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character])
const safeID = value => String(value || '').replace(/[^a-zA-Z0-9_-]/g, '-')
const percent = value => Math.max(0, Math.min(100, Number(value)))
const pointIsValid = point => point && ['x', 'y'].every(key => Number.isFinite(Number(point[key])))

const head = (x = 88, y = 68, tilt = 0) => `<g transform="rotate(${tilt} ${x} ${y})"><circle cx="${x}" cy="${y}" r="22" class="story-person-face"/><path d="M${x - 21} ${y - 3}q-5-26 22-27q20 0 22 21q-13-1-21-13q-9 14-23 15" class="story-person-hair"/><path d="M${x + 4} ${y + 5}q5 4 10 0"/><circle cx="${x - 4}" cy="${y - 1}" r="1.5" class="story-person-eye"/><circle cx="${x + 10}" cy="${y - 1}" r="1.5" class="story-person-eye"/></g>`
const page = (x, y, w = 39, h = 48) => `<g class="story-prop"><path d="M${x} ${y}h${w - 11}l11 11v${h - 11}h-${w}z"/><path d="M${x + w - 11} ${y}v11h11M${x + 8} ${y + 23}h${w - 16}m-${w - 16} 9h${w - 22}"/></g>`
const screen = (x, y, w = 75, h = 50) => `<g class="story-prop"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5"/><path d="M${x + w / 2} ${y + h}v10m-15 0h30"/><path d="M${x + 10} ${y + 12}h${w - 20}m-${w - 20} 11h${w - 31}" class="story-quiet-line"/></g>`

/** Original, reusable SVG line characters; no external images or generated art. */
export function renderStoryActor(pose = 'think', actor = '创作者') {
  const poses = {
    think: `${page(164, 137, 35, 42)}<path d="M42 190h150M61 157h58v9H61zm5 9v25m47-25v25" class="story-prop"/>${head(89, 66, -9)}<path d="M73 89q-15 22-11 52l44 6 6-45-13-13" class="story-person-shirt"/><path d="M72 140l44 13-5 35h14M91 143l-10 42H66M74 101l-14 20 43-35M101 87l-1-8m5 7 2-8M108 105l20 22 15-14"/><path d="M150 47q-7-12 4-18q12-5 15 7q2 6-8 10v7m0 10h.1" class="story-action-mark"/>`,
    search: `${screen(145, 128, 75, 49)}${head(76, 68, 12)}<path d="M64 91l29-3 18 54-40 7-15-32z" class="story-person-shirt"/><path d="M72 147l-13 42H43m63-45 17 41h16M91 100l37 14 20-30M67 108l-20 20 16 20"/><circle cx="164" cy="63" r="25" class="story-magnifier"/><path d="M147 83l-14 18M154 63h20m-10-10v20"/><path d="M193 51l12-5m-11 29 12 4" class="story-action-mark"/>`,
    upload: `${screen(151, 133, 75, 50)}${page(151, 51, 40, 51)}${head(77, 70)}<path d="M61 93h30l16 53-46 2z" class="story-person-shirt"/><path d="M66 148l-8 41H44m53-42 18 40h15M91 102l32 7 27-29M64 105l-23 24 12 15"/><path d="M174 119V94m-10 11 10-11 10 11" class="story-action-mark"/><path d="M203 64l8-8m-6 24h12" class="story-quiet-line"/>`,
    inspect: `${screen(136, 75, 90, 62)}<path d="M125 153h108m-99 0v42m90-42v42" class="story-prop"/>${head(83, 66, 16)}<path d="M67 91l28-4 23 54-38 10-20-28z" class="story-person-shirt"/><path d="M80 149l-24 40H40m70-48 8 47h17M94 102l26 19 30-10M67 105l-20 34 29 5"/><circle cx="168" cy="111" r="15" class="story-magnifier"/><path d="M157 122l-12 13M160 111h16"/><path d="M181 40l6-10m8 22 12-3" class="story-action-mark"/>`,
    confirm: `${page(159, 84, 57, 72)}${head(78, 67)}<path d="M63 91h32l12 57H58z" class="story-person-shirt"/><path d="M68 149l-10 40H42m51-41 13 40h15M95 104l30 15 39-12M63 106l-20 27 13 14"/><path d="M173 122l10 10 19-25" class="story-action-mark story-check"/><path d="M174 54v-12m17 17 8-9m-40 8-9-8" class="story-action-mark"/>`,
    write: `${page(146, 116, 53, 35)}<path d="M115 155h115m-105 0v38m93-38v38M49 154h59m-50 0v40m43-40v40" class="story-prop"/>${head(87, 66, 9)}<path d="M69 91h31l15 52-48 4-7-23z" class="story-person-shirt"/><path d="M72 147l41 9-4 33h15M91 149l-14 40H61M98 103l24 29 38 4M70 109l-10 24 65 7M160 135l17-29"/><path d="M185 94l11-6m-12-9 4-11" class="story-action-mark"/>`,
    compare: `${screen(12, 117, 57, 43)}${screen(177, 117, 57, 43)}${head(123, 57)}<path d="M105 82h34l11 65H96z" class="story-person-shirt"/><path d="M107 148l-8 42H83m53-42 11 42h15M107 95l-25 13-24-14m80 1 24 13 25-14"/><path d="M23 77h29m-8-8 8 8-8 8m148-8h29m-8-8 8 8-8 8" class="story-action-mark"/><path d="M27 137h23m143 0h23"/>`,
    deliver: `${page(146, 95, 40, 51)}${page(162, 84, 40, 51)}${head(82, 64, 7)}<path d="M65 89h32l14 55-44 7-12-28z" class="story-person-shirt"/><path d="M72 148l-19 35-19 6m70-44 29 30 10-5M95 100l28 28 34-12M66 104l-23 16-17-12"/><path d="M184 55h36m-10-11 11 11-11 11M168 180h49m-38 10h24" class="story-action-mark"/>`
  }
  return `<svg class="story-actor story-actor--${escapeHTML(pose)}" viewBox="0 0 250 220" role="img" aria-label="${escapeHTML(actor)}正在${({ think: '思考', search: '查找', upload: '上传', inspect: '查看', confirm: '确认', write: '写稿', compare: '比较', deliver: '交付' })[pose] || '思考'}"><ellipse cx="125" cy="198" rx="103" ry="7" class="story-ground"/><g class="story-drawing" stroke-linecap="round" stroke-linejoin="round">${poses[pose] || poses.think}</g></svg>`
}

function renderMedia(media) {
  if (!media?.src) return ''
  const crop = pointIsValid(media.crop) && ['w', 'h'].every(key => Number.isFinite(Number(media.crop[key])) && Number(media.crop[key]) > 0)
    ? { x: percent(media.crop.x), y: percent(media.crop.y), w: Math.min(percent(media.crop.w), 100 - percent(media.crop.x)), h: Math.min(percent(media.crop.h), 100 - percent(media.crop.y)) } : null
  const cropAttributes = crop && crop.w > 0 && crop.h > 0 ? ` data-story-crop="${crop.x},${crop.y},${crop.w},${crop.h}" style="--story-crop-width:${10000 / crop.w}%;--story-crop-x:-${crop.x}%;--story-crop-y:-${crop.y}%"` : ''
  const focus = pointIsValid(media.focus) && ['w', 'h'].every(key => Number.isFinite(Number(media.focus[key])))
    ? `<span class="story-focus" style="left:${percent(media.focus.x)}%;top:${percent(media.focus.y)}%;width:${Math.min(percent(media.focus.w), 100 - percent(media.focus.x))}%;height:${Math.min(percent(media.focus.h), 100 - percent(media.focus.y))}%" aria-hidden="true"></span>` : ''
  const notes = (media.notes || []).filter(pointIsValid).map(note => `<span class="story-image-note${Number(note.x) > 65 ? ' is-left' : ''}" style="left:${percent(note.x)}%;top:${percent(note.y)}%"><i aria-hidden="true"></i><span>${escapeHTML(note.text)}</span></span>`).join('')
  return `<figure class="story-figure" data-story-figure${cropAttributes}><div class="story-image-toolbar"><span>${escapeHTML(media.label || media.alt || '项目界面')}</span><div><button type="button" data-story-native aria-pressed="false">查看原尺寸</button><button type="button" data-story-close-image aria-label="关闭放大，返回案例">收起图片 <span aria-hidden="true">×</span></button></div></div><div class="story-image-stage"><button type="button" class="story-image-trigger" data-story-expand aria-label="${cropAttributes ? '查看完整界面' : '放大查看'}：${escapeHTML(media.alt || media.label || '项目界面')}"><span class="story-image-canvas"><img src="${escapeHTML(media.src)}" alt="${escapeHTML(media.alt || '')}" loading="lazy" decoding="async">${focus}${notes}</span><span class="story-image-hint" aria-hidden="true">${cropAttributes ? '查看完整界面' : '点击看大图'} <span>＋</span></span></button></div>${media.label ? `<figcaption>${escapeHTML(media.label)}</figcaption>` : ''}</figure>`
}

function stepIcon(index, count) {
  const shapes = ['<rect x="6" y="6" width="24" height="24" rx="4"/><path d="M12 13h12m-12 6h8m-8 6h11"/>', '<path d="M7 11h22v17H7zM12 6h22v17M12 17h12m-12 6h8"/>', '<path d="M8 18l7 7L29 10"/><circle cx="18" cy="18" r="15"/>', '<path d="M5 20v11h26V20M18 4v20m-7-7 7 7 7-7"/>']
  return `<svg viewBox="0 0 36 36" aria-hidden="true">${shapes[index === count - 1 ? 3 : Math.min(index, 2)]}</svg>`
}

function renderSteps(steps = []) {
  if (!steps.length) return ''
  return `<ol class="story-process" aria-label="用户操作流程">${steps.map((step, index) => `<li>${stepIcon(index, steps.length)}<span>${escapeHTML(step)}</span></li>`).join('')}</ol>`
}

function renderDiagram(diagram) {
  if (diagram.type === 'timeline') {
    const lane = (label, clips) => `<div class="comic-timeline-lane"><strong>${label}</strong><div class="comic-timeline-clips">${(clips || []).map(clip => `<span class="comic-clip comic-clip--${escapeHTML(clip.kind || 'keep')}"><i aria-hidden="true"></i>${escapeHTML(clip.label)}</span>`).join('')}</div></div>`
    return `<figure class="comic-diagram"><div class="comic-diagram-label">${escapeHTML(diagram.label || '前后对照')}</div>${lane(escapeHTML(diagram.beforeLabel || '调整前'), diagram.before)}<div class="comic-timeline-bridge" aria-hidden="true">${escapeHTML(diagram.bridge || '↓')}</div>${lane(escapeHTML(diagram.afterLabel || '调整后'), diagram.after)}<div class="comic-timeline-key"><span>保留</span><span>删减</span><span>间隔</span></div>${diagram.caption ? `<figcaption>${escapeHTML(diagram.caption)}</figcaption>` : ''}</figure>`
  }
  const steps = diagram.steps || []
  return `<figure class="comic-diagram"><div class="comic-diagram-label">${escapeHTML(diagram.label || '工作流程示意')}</div><ol class="comic-handoff">${steps.map((step, index) => `<li>${stepIcon(index, steps.length)}<strong>${escapeHTML(step.title)}</strong><span>${escapeHTML(step.detail)}</span></li>`).join('')}</ol>${diagram.caption ? `<figcaption>${escapeHTML(diagram.caption)}</figcaption>` : ''}</figure>`
}

function renderChart(chart) {
  const items = (chart?.items || []).filter(item => item && item.label && Number.isFinite(item.value) && item.value >= 0)
  if (!items.length) return ''
  const maximum = Math.max(1, ...items.map(item => item.value))
  return `<figure class="story-chart">
    ${chart.title ? `<figcaption>${escapeHTML(chart.title)}</figcaption>` : ''}
    <ul>${items.map(item => `<li><span>${escapeHTML(item.label)}</span><span class="story-chart-track" aria-hidden="true"><i style="width:${100 * item.value / maximum}%"></i></span><strong>${item.value}${escapeHTML(chart.unit)}</strong></li>`).join('')}</ul>
  </figure>`
}

function renderVideo(video, index) {
  const content = `<div class="story-video-pair" data-story-pair="${escapeHTML(video.id || `pair-${index}`)}"><div class="story-video-grid">${['before', 'after'].map(side => {
    const item = video[side] || {}
    return `<figure class="story-video-side"><figcaption><span>${side === 'before' ? '参考片' : '结果片'}</span>${escapeHTML(item.label || '')}</figcaption><div class="story-video-frame"><video preload="metadata" playsinline muted data-story-video="${side}"${item.poster ? ` poster="${escapeHTML(item.poster)}"` : ''}${item.src ? ` src="${escapeHTML(item.src)}"` : ''} aria-label="${escapeHTML(item.label || (side === 'before' ? '参考视频' : '结果视频'))}"></video></div></figure>`
  }).join('')}</div><div class="story-video-controls"><div class="story-video-playback"><button type="button" data-story-play aria-label="同时播放参考片和结果片"><span data-story-play-label>一起播放</span></button><button type="button" data-story-replay>从头重播</button><label class="story-audio-label">声音<select data-story-audio aria-label="选择唯一发声的视频"><option value="none">静音</option><option value="before">只听参考片</option><option value="after">只听结果片</option></select></label></div><label class="story-video-timeline"><span class="story-sr-only">同步播放进度</span><input type="range" min="0" max="1" step="0.05" value="0" disabled data-story-progress aria-label="同步播放进度"><output data-story-clock>0:00 / 0:00</output></label><p class="story-video-status" data-story-status role="status" aria-live="polite">默认静音，播放与拖动进度会同步两段视频。</p></div>${video.caption ? `<p class="story-video-caption">${escapeHTML(video.caption)}</p>` : ''}<dl class="story-video-changes">${video.keep ? `<div><dt>保留</dt><dd>${escapeHTML(video.keep)}</dd></div>` : ''}${video.change ? `<div><dt>替换 / 调整</dt><dd>${escapeHTML(video.change)}</dd></div>` : ''}</dl>${video.note ? `<p class="story-video-note">${escapeHTML(video.note)}</p>` : ''}<p class="story-video-links">${['before', 'after'].map(side => video[side]?.src ? `<a href="${escapeHTML(video[side].src)}" target="_blank" rel="noopener noreferrer">单独打开${side === 'before' ? '参考片' : '结果片'}</a>` : '').join('')}</p></div>`
  const title = `<span>${escapeHTML(video.title || '前后对比')}</span>${video.tag ? `<small>${escapeHTML(video.tag)}</small>` : ''}`
  return index === 0 ? `<section class="story-video-section"><h3>${title}</h3>${content}</section>` : `<details class="story-video-more"><summary>${title}<span class="story-details-indicator" aria-hidden="true">＋</span></summary>${content}</details>`
}

export function renderStoryCase(story, { showEntry = true } = {}) {
  if (!story?.id) throw new TypeError('A story needs a stable id')
  let videosRendered = false
  const renderVideos = () => {
    videosRendered = true
    return (story.videos || []).filter(video => video?.before?.src && video?.after?.src).map(renderVideo).join('')
  }
  const scenes = (story.scenes || []).map(scene => `<section class="story-scene" id="story-${safeID(story.id)}-${safeID(scene.id)}"><div class="story-narrator"><div class="story-speech"><span class="story-actor-name">${escapeHTML(scene.actor || '创作者')}</span><p>${escapeHTML(scene.bubble || '')}</p></div>${renderStoryActor(scene.pose, scene.actor)}</div><div class="story-scene-main"><h2>${escapeHTML(scene.title)}</h2>${scene.caption ? `<p class="story-scene-caption">${escapeHTML(scene.caption)}</p>` : ''}${scene.media?.src ? renderMedia(scene.media) : scene.diagram ? renderDiagram(scene.diagram) : renderSteps(scene.steps)}${scene.media?.src && scene.steps?.length ? renderSteps(scene.steps) : ''}${renderChart(scene.chart)}</div>${scene.decision ? `<p class="story-decision"><span>我为什么这样做</span>${escapeHTML(scene.decision)}</p>` : ''}</section>${scene.id === story.videoAfter ? renderVideos() : ''}`).join('')
  const details = (story.details || []).map(detail => `<details class="story-detail"><summary>${escapeHTML(detail.title)}<span class="story-details-indicator" aria-hidden="true">＋</span></summary><div>${(Array.isArray(detail.body) ? detail.body : [detail.body]).filter(Boolean).map(paragraph => `<p>${escapeHTML(paragraph)}</p>`).join('')}</div></details>`).join('')
  const project = projectsById[story.id]
  const entry = showEntry && project?.liveUrl ? `<aside class="story-live-entry" aria-label="线上演示入口"><div><span class="story-entry-eyebrow">先点开，亲自看看</span><a class="story-live-button" href="${escapeHTML(project.liveUrl)}" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18M7 7.5h.1m3 0h.1"/></svg>${escapeHTML(project.liveLabel || '打开项目')}<small>点击跳转</small></a></div>${project.liveNote ? `<p>${escapeHTML(project.liveNote)}</p>` : ''}</aside>` : ''
  return `<article id="project-${safeID(story.id)}" class="case-depth portfolio-story" data-story-case="${escapeHTML(story.id)}"><header class="story-heading"><p class="story-kicker">${escapeHTML(project?.category || '项目漫画')}</p><h1>${escapeHTML(story.title)}</h1>${story.lead ? `<p class="story-lead">${escapeHTML(story.lead)}</p>` : ''}${story.role ? `<p class="story-role"><span>我负责</span>${escapeHTML(story.role)}</p>` : ''}${entry}${scenes ? '<div class="story-read-cue" aria-hidden="true"><span></span>向下阅读项目漫画</div>' : ''}</header><div class="story-scenes">${scenes}</div>${!videosRendered ? renderVideos() : ''}${details ? `<section class="story-details" aria-label="项目补充说明">${details}</section>` : ''}${story.footnote ? `<p class="story-footnote">${escapeHTML(story.footnote)}</p>` : ''}</article>`
}
