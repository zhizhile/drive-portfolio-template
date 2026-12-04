import { profile, projects } from './template.js'

export default [
    { name: '作品目录', portfolioCase: 'directory', align: 'left' },
    { name: '个人介绍', portfolioCase: 'about', align: 'right' },
    ...projects.slice(0, 3).map(project => ({
        name: project.shortTitle || project.title,
        portfolioCase: project.id,
        align: 'right',
    })),
    ...[...(profile.contact || []), ...(profile.socials || [])]
        .filter(link => link.label && link.url)
        .map(link => ({ name: link.label, url: link.url, align: 'left' })),
]
