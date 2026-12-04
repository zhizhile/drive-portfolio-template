import * as THREE from 'three/webgpu'

// Match the original 256 × 128 label layout, with a clear background and white ink.
export function createIntroLabelTexture(inputName)
{
    const density = 4
    const canvas = document.createElement('canvas')
    canvas.width = 256 * density
    canvas.height = 128 * density

    const context = canvas.getContext('2d')
    context.scale(density, density)
    context.fillStyle = '#ffffff'
    context.strokeStyle = '#ffffff'
    context.lineWidth = 3.5
    context.lineCap = 'round'
    context.lineJoin = 'round'
    context.textAlign = 'center'
    context.textBaseline = 'middle'

    const write = (text, x, y, size, maxWidth) =>
    {
        context.font = `400 ${size}px "KaiTi", "STKaiti", "Noto Serif CJK SC", "Microsoft YaHei", sans-serif`
        context.fillText(text, x, y, maxWidth)
    }

    // Keep the arrow pointing at the same place on the car as the native labels.
    context.beginPath()
    context.moveTo(84, 80)
    context.bezierCurveTo(58, 69, 32, 85, 21, 118)
    context.moveTo(12, 94)
    context.lineTo(21, 118)
    context.lineTo(45, 111)
    context.stroke()

    if(inputName === 'gamepadXbox' || inputName === 'gamepadPlaystation')
    {
        write('按', 133, 29, 51, 53)

        // Keep A / cross as the actual controller button symbols.
        context.beginPath()
        context.arc(211, 28, 22, 0, Math.PI * 2)
        context.stroke()

        if(inputName === 'gamepadXbox')
        {
            context.font = '700 33px Arial, sans-serif'
            context.fillText('A', 211, 29)
        }
        else
        {
            context.beginPath()
            context.moveTo(201, 18)
            context.lineTo(221, 38)
            context.moveTo(221, 18)
            context.lineTo(201, 38)
            context.stroke()
        }
    }
    else
    {
        write(inputName === 'touch' ? '轻点' : '点击', 171, 29, 53, 144)
    }

    write('开始', 171, 88, 53, 144)

    const labelTexture = new THREE.CanvasTexture(canvas)
    labelTexture.flipY = false
    labelTexture.minFilter = THREE.LinearFilter
    labelTexture.magFilter = THREE.LinearFilter
    labelTexture.generateMipmaps = false
    return labelTexture
}
