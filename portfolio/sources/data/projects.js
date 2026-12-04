import { projects } from './template.js'

const blankCover = './projects/images/sketch.svg'

// The workshop and the lab use the same cards as the portfolio directory.
const cards = projects.map(project => ({
    title: project.title,
    titleSmall: project.shortTitle || project.title,
    portfolioId: project.id,
    url: project.liveUrl || '',
    attributes: { role: project.role, at: project.category },
    distinctions: [],
    images: [project.cover || blankCover],
}))

export default cards.length ? cards : [{
    title: '作品准备中',
    titleSmall: '作品目录',
    portfolioId: 'directory',
    url: '',
    attributes: {},
    distinctions: [],
    images: [blankCover],
}]
