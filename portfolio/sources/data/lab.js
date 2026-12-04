import cards from './projects.js'

export default cards.map(card => ({
    title: card.titleSmall,
    portfolioId: card.portfolioId,
    url: card.url,
    image: card.images[0],
    imageMini: card.images[0],
}))
