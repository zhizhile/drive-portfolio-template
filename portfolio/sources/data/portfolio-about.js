import { profile } from './template.js'
import { projectsById } from './portfolio-projects.js'

const escape = (value = '') => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char])

function chapter(id, title, body) {
  return body ? `<section class="case-chapter" id="${id}"><h3>${title}</h3>${body}</section>` : ''
}

function history(items = []) {
  return items.map(item => `<div class="resume-career"><h4>${escape(item.title)}</h4>${item.period ? `<p class="resume-date">${escape(item.period)}</p>` : ''}${item.detail ? `<p>${escape(item.detail)}</p>` : ''}</div>`).join('')
}

const skillCards = (profile.skills || []).map(skill => {
  const project = projectsById[skill.projectId]
  return `<div><h4>${escape(skill.title)}</h4><p>${escape(skill.detail)}</p>${project ? `<a href="#project-${escape(project.id)}" data-portfolio-open="${escape(project.id)}">看作品 · ${escape(project.shortTitle || project.title)}</a>` : ''}</div>`
}).join('')

const links = [...(profile.contact || []), ...(profile.socials || [])]
  .filter(item => item.label && /^(https?:\/\/|mailto:|tel:)/i.test(item.url))
  .map(item => `<li><a href="${escape(item.url)}">${escape(item.label)}</a></li>`).join('')

export default `<article class="section about case-depth" id="about">
  <p class="case-eyebrow">${escape(profile.profession)}</p>
  <h2>${escape(profile.name)}</h2>
  <p class="case-lead">${escape(profile.overview)}</p>
  ${chapter('skills', '我的技能', skillCards && `<div class="resume-grid">${skillCards}</div>`)}
  ${chapter('experience', '我的经历', history(profile.experience))}
  ${chapter('education', '学习背景', history(profile.education))}
  ${chapter('contact', '联系我', links && `<ul class="resume-bullets">${links}</ul>`)}
</article>`
