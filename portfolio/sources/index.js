import './threejs-override.js'
import { Game } from './Game/Game.js'
import './portfolio-overlay.js'
import './guided-ui.js'
import { profile } from './data/template.js'
import consoleLog from './data/consoleLog.js'

const title = [profile.name, profile.profession, '3D 作品集'].filter(Boolean).join(' · ')
document.title = title
document.querySelectorAll('meta[itemprop="name"], meta[property="og:title"], meta[name="twitter:title"], meta[property="og:site_name"], meta[name="apple-mobile-web-app-title"]').forEach(meta => { meta.content = title })
if (profile.intro) {
    document.querySelectorAll('meta[itemprop="description"], meta[name="description"], meta[property="og:description"], meta[name="twitter:description"]').forEach(meta => { meta.content = profile.intro })
    document.querySelector('[data-profile-intro]').textContent = profile.intro
}
document.querySelector('[data-profile-title]').textContent = profile.name ? `${profile.name} 的作品集` : '个人作品集'

if(import.meta.env.VITE_LOG)
    console.log(
        ...consoleLog
    )

const game = new Game()
if (import.meta.env.VITE_GAME_PUBLIC) window.game = game
game.ready.catch(error => {
    console.warn('3D scene unavailable', error)
    window.dispatchEvent(new Event('portfolio:scene-unavailable'))
})
