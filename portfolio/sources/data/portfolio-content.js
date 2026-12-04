import { projects } from './portfolio-projects.js'
import { renderStoryCase } from '../story-renderer.js'
import about from './portfolio-about.js'

const cases = projects.map(project => [project.id, renderStoryCase({
  id: project.id,
  title: project.title,
  role: project.role,
  ...project.story
})])

export default { ...Object.fromEntries(cases), about }
