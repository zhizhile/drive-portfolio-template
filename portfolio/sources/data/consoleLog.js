import { REVISION } from 'three/webgpu'
import { profile } from './template.js'

export default [
    `${profile.name} · ${profile.profession}\nThree.js r${REVISION} · Rapier\n场景原作与许可请见「幕后制作」。`,
]
