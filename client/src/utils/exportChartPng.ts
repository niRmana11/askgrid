function sanitizeFilename(title: string): string {
    const slug = title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 48)
    return `askgrid-${slug || 'chart'}.png`
}

export async function downloadChartAsPng(
    container: HTMLElement,
    headline: string,
): Promise<boolean> {
    const svg = container.querySelector('svg.recharts-surface') ?? container.querySelector('svg')
    if (!svg) return false

    const rect = svg.getBoundingClientRect()
    const chartWidth = Math.max(Math.round(rect.width), 640)
    const chartHeight = Math.max(Math.round(rect.height), 280)

    const clone = svg.cloneNode(true) as SVGSVGElement
    clone
        .querySelectorAll('.recharts-active-bar, .recharts-active-dot, .recharts-tooltip-cursor')
        .forEach((node) => node.remove())
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
    clone.setAttribute('width', String(chartWidth))
    clone.setAttribute('height', String(chartHeight))
    clone.setAttribute(
        'style',
        'font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;',
    )

    const svgMarkup = new XMLSerializer().serializeToString(clone)
    const svgBlob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' })
    const svgUrl = URL.createObjectURL(svgBlob)

    try {
        const img = await new Promise<HTMLImageElement>((resolve, reject) => {
            const image = new Image()
            image.onload = () => resolve(image)
            image.onerror = () => reject(new Error('Could not render chart image.'))
            image.src = svgUrl
        })

        const padX = 36
        const headerHeight = 64
        const footerHeight = 46
        const totalWidth = chartWidth + padX * 2
        const totalHeight = headerHeight + chartHeight + footerHeight
        const scale = 2

        const canvas = document.createElement('canvas')
        canvas.width = totalWidth * scale
        canvas.height = totalHeight * scale

        const ctx = canvas.getContext('2d')
        if (!ctx) return false

        ctx.scale(scale, scale)

        // Dark slate background card
        ctx.fillStyle = '#0f172a'
        ctx.fillRect(0, 0, totalWidth, totalHeight)

        // Subtle border
        ctx.strokeStyle = '#1e293b'
        ctx.lineWidth = 2
        ctx.strokeRect(1, 1, totalWidth - 2, totalHeight - 2)

        // Bold headline at top
        ctx.fillStyle = '#f8fafc'
        ctx.font = 'bold 18px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'
        const clippedTitle = headline.length > 78 ? `${headline.slice(0, 75)}...` : headline
        ctx.fillText(clippedTitle, padX, 40)

        // Draw crisp chart SVG
        ctx.drawImage(img, padX, headerHeight, chartWidth, chartHeight)

        // Footer divider & AskGrid branding (automatic viral growth loop!)
        const footerTop = headerHeight + chartHeight + 8
        ctx.strokeStyle = '#1e293b'
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(padX, footerTop)
        ctx.lineTo(totalWidth - padX, footerTop)
        ctx.stroke()

        ctx.fillStyle = '#10b981'
        ctx.beginPath()
        ctx.arc(padX + 5, footerTop + 20, 4, 0, Math.PI * 2)
        ctx.fill()

        ctx.fillStyle = '#94a3b8'
        ctx.font = '500 12px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'
        const host =
            window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
                ? 'askgrid.pages.dev'
                : window.location.host
        ctx.fillText(`Verified by AskGrid  ·  ${host}`, padX + 16, footerTop + 24)
        const pngBlob = await new Promise<Blob | null>((resolve) =>
            canvas.toBlob((blob) => resolve(blob), 'image/png'),
        )
        if (!pngBlob) return false

        const downloadUrl = URL.createObjectURL(pngBlob)
        const link = document.createElement('a')
        link.href = downloadUrl
        link.download = sanitizeFilename(headline)
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        URL.revokeObjectURL(downloadUrl)
        return true
    } finally {
        URL.revokeObjectURL(svgUrl)
    }
}
