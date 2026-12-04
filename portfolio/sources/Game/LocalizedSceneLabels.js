import * as THREE from 'three/webgpu'
import { Fn, texture, vec4 } from 'three/tsl'
import { Game } from './Game.js'

/** Localize the GLB's text without changing its UV layout or surrounding artwork. */
export class LocalizedSceneLabels
{
    constructor(model)
    {
        this.game = Game.getInstance()
        this.textures = new Map()
        this.replacements = []
        const atlasNames = new Set(['blackboardLabels', 'projectsLabels', 'bowlingLabelStrike'])

        // Run before Areas builds its shader materials: they retain these texture objects.
        model.traverse((mesh) =>
        {
            if(!mesh.isMesh)
                return

            const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
            for(const material of materials)
            {
                if(!material.map || !atlasNames.has(material.name))
                    continue

                if(!this.textures.has(material.name))
                    this.textures.set(material.name, this.loadAtlas(material.name, material.map))

                material.map = this.textures.get(material.name)
                this.replacements.push(mesh.name)
            }

            if(mesh.name === 'Text.002' && mesh.parent?.name === 'circuit')
                this.localizeLeaderboard(mesh)
        })
    }

    loadAtlas(name, original)
    {
        const translated = new THREE.TextureLoader().load(`${import.meta.env.BASE_URL}localized/${name}.png`)
        translated.name = `${name}-zh`

        // KTX2 and PNG use the same UV conventions. Copy sampling and colour settings,
        // but let the PNG generate the mip levels that the KTX2 supplied precomputed.
        for(const key of ['flipY', 'colorSpace', 'wrapS', 'wrapT', 'magFilter', 'minFilter', 'anisotropy', 'premultiplyAlpha', 'unpackAlignment', 'rotation', 'channel'])
            translated[key] = original[key]
        translated.offset.copy(original.offset)
        translated.repeat.copy(original.repeat)
        translated.center.copy(original.center)
        translated.matrix.copy(original.matrix)
        translated.matrixAutoUpdate = original.matrixAutoUpdate
        translated.generateMipmaps = original.generateMipmaps || original.mipmaps.length > 1
        return translated
    }

    localizeLeaderboard(mesh)
    {
        // This one label is flattened letter geometry rather than a texture atlas.
        // Replace only that decorative lettering, at exactly its original bounds.
        mesh.geometry.computeBoundingBox()
        const bounds = mesh.geometry.boundingBox
        const size = bounds.getSize(new THREE.Vector3())
        const center = bounds.getCenter(new THREE.Vector3())
        const canvas = document.createElement('canvas')
        canvas.width = 1024
        canvas.height = 128
        const context = canvas.getContext('2d')
        context.fillStyle = '#000'
        context.fillRect(0, 0, canvas.width, canvas.height)
        context.font = '700 100px "Microsoft YaHei", "PingFang SC", sans-serif'
        context.textAlign = 'center'
        context.textBaseline = 'middle'
        context.fillStyle = '#fff'
        context.fillText('赛 道 排 行 榜', canvas.width / 2, canvas.height / 2, canvas.width - 24)
        const labelTexture = new THREE.CanvasTexture(canvas)

        const material = this.game.materials.getFromName('emissiveOrangeRadialGradient').clone()
        const originalOutput = material.outputNode
        material.outputNode = Fn(() =>
        {
            const glyph = texture(labelTexture).r
            glyph.lessThan(0.08).discard()
            const output = originalOutput
            return vec4(output.rgb, output.a.mul(glyph))
        })()
        material.transparent = true
        material.depthWrite = false
        material.userData = { ...material.userData, prevent: true }
        mesh.material = material

        const geometry = new THREE.PlaneGeometry(size.x, size.z)
        geometry.rotateX(-Math.PI / 2)
        geometry.translate(center.x, center.y, center.z)
        mesh.geometry = geometry
        this.replacements.push(`${mesh.name}: 赛道排行榜`)
    }
}
