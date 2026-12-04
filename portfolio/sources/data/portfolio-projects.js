import { projects } from './template.js'

export { projects }
export const projectsById = Object.fromEntries(projects.map(project => [project.id, project]))
