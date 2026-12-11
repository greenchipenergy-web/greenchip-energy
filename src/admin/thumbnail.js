// Builds the blog cover (1600×900 JPG) in the house style: an AI photo on the right, the title on
// a soft light wash at the left, a forest-green curve bottom-left and the contact bar along the bottom.
// Text is drawn here, not by the image model, so names, numbers and spelling are always exact.

const W = 1600, H = 900, BAR = 92
const GREEN = '#1f3d2b', INK = '#24452f', GOLD = '#c9ad72', PAPER = '248,248,243'
const SERIF = 'Georgia, "Times New Roman", serif'
const SANS = '"Funnel Sans", Arial, sans-serif'

const CONTACTS = [
  { icon: 'phone', lines: ['+91-8464884642, +91-9010100808'] },
  { icon: 'mail', lines: ['sachin@greenchipenergy.com'] },
  { icon: 'globe', lines: ['www.greenchipenergy.com'] },
  { icon: 'pin', lines: ['G2, Pavani Homes, Plot 64, Road No. 70,', 'Journalist Colony, Jubilee Hills, Hyderabad 500033'] },
]

// 24×24 outline icons (drawn inside a circle in the contact bar)
const ICONS = {
  phone: 'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z',
  mail: 'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM22 6l-10 7L2 6',
  globe: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z',
  pin: 'M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0zM12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
}

const loadImage = src => new Promise((resolve, reject) => {
  const img = new Image()
  img.onload = () => resolve(img)
  img.onerror = () => reject(new Error('Could not read the generated image'))
  img.src = src
})

function wrap(ctx, text, maxWidth) {
  const lines = []
  let line = ''
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const test = line ? `${line} ${word}` : word
    if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = word } else line = test
  }
  if (line) lines.push(line)
  return lines
}

// Largest font size (from max down to min) at which the text fits in maxLines
function fit(ctx, text, weight, family, max, min, maxWidth, maxLines) {
  for (let size = max; size >= min; size -= 2) {
    ctx.font = `${weight} ${size}px ${family}`
    const lines = wrap(ctx, text, maxWidth)
    if (lines.length <= maxLines) return { size, lines }
  }
  ctx.font = `${weight} ${min}px ${family}`
  const lines = wrap(ctx, text, maxWidth)
  return { size: min, lines: lines.slice(0, maxLines).map((l, i) => i === maxLines - 1 && lines.length > maxLines ? `${l}…` : l) }
}

export async function composeThumbnail({ photoB64, title }) {
  await document.fonts?.ready
  const photo = await loadImage(`data:image/jpeg;base64,${photoB64}`)
  const canvas = document.createElement('canvas')
  canvas.width = W; canvas.height = H
  const ctx = canvas.getContext('2d')

  // Photo: cover the frame, anchored right so the subject sits beside the title
  const scale = Math.max(W / photo.width, (H - BAR) / photo.height)
  const pw = photo.width * scale, ph = photo.height * scale
  ctx.drawImage(photo, W - pw, (H - BAR - ph) / 2, pw, ph)

  // Light wash behind the title
  const wash = ctx.createLinearGradient(0, 0, W * 0.78, 0)
  wash.addColorStop(0, `rgba(${PAPER},0.97)`)
  wash.addColorStop(0.5, `rgba(${PAPER},0.86)`)
  wash.addColorStop(1, `rgba(${PAPER},0)`)
  ctx.fillStyle = wash
  ctx.fillRect(0, 0, W, H - BAR)
  const top = ctx.createLinearGradient(0, 0, 0, 260)
  top.addColorStop(0, `rgba(${PAPER},0.55)`)
  top.addColorStop(1, `rgba(${PAPER},0)`)
  ctx.fillStyle = top
  ctx.fillRect(0, 0, W, 260)

  // Forest-green curve bottom-left, with a thin gold line along it
  ctx.beginPath()
  ctx.moveTo(0, 470)
  ctx.bezierCurveTo(110, 650, 330, 770, 640, H - BAR)
  ctx.lineTo(0, H - BAR)
  ctx.closePath()
  ctx.fillStyle = GREEN
  ctx.fill()
  ctx.beginPath()
  ctx.moveTo(0, 405)
  ctx.bezierCurveTo(140, 630, 380, 760, 700, H - BAR)
  ctx.strokeStyle = GOLD
  ctx.globalAlpha = 0.75
  ctx.lineWidth = 2
  ctx.stroke()
  ctx.globalAlpha = 1

  // Title: the part before a colon is the headline, the rest the subtitle
  const [head, ...rest] = title.split(':')
  const sub = rest.join(':').trim()
  const left = 96, maxWidth = 760
  let y = 120
  ctx.textBaseline = 'alphabetic'
  const h = fit(ctx, sub ? `${head.trim()}:` : title.trim(), 500, SERIF, 84, 54, maxWidth, sub ? 2 : 3)
  ctx.fillStyle = INK
  ctx.font = `500 ${h.size}px ${SERIF}`
  for (const line of h.lines) { y += h.size * 1.08; ctx.fillText(line, left, y) }
  if (sub) {
    const s = fit(ctx, sub, 400, SERIF, 46, 32, maxWidth, 2)
    ctx.fillStyle = '#1b1f1c'
    ctx.font = `400 ${s.size}px ${SERIF}`
    y += 14
    for (const line of s.lines) { y += s.size * 1.2; ctx.fillText(line, left, y) }
  }
  y += 44
  ctx.fillStyle = INK
  ctx.fillRect(left, y, 46, 3)
  ctx.fillStyle = GOLD
  ctx.fillRect(left + 46, y, 46, 3)

  drawContactBar(ctx)

  const blob = await new Promise(r => canvas.toBlob(r, 'image/jpeg', 0.9))
  return new File([blob], 'cover.jpg', { type: 'image/jpeg' })
}

function drawContactBar(ctx) {
  const y0 = H - BAR
  ctx.fillStyle = GREEN
  ctx.fillRect(0, y0, W, BAR)
  ctx.fillStyle = GOLD
  ctx.fillRect(0, y0, W, 2)

  const ICON = 38, GAP = 12, SIZE = 19
  ctx.font = `400 ${SIZE}px ${SANS}`
  const items = CONTACTS.map(c => ({ ...c, w: ICON + GAP + Math.max(...c.lines.map(l => ctx.measureText(l).width)) }))
  const pad = 40
  const space = (W - pad * 2 - items.reduce((s, i) => s + i.w, 0)) / (items.length - 1)
  let x = pad
  const cy = y0 + BAR / 2 + 1

  items.forEach((item, i) => {
    // Icon in a thin circle
    ctx.strokeStyle = 'rgba(255,255,255,.85)'
    ctx.lineWidth = 1.5
    ctx.beginPath(); ctx.arc(x + ICON / 2, cy, ICON / 2, 0, Math.PI * 2); ctx.stroke()
    ctx.save()
    ctx.translate(x + ICON / 2 - 9, cy - 9)
    ctx.scale(0.75, 0.75)
    ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.lineJoin = 'round'
    ctx.strokeStyle = '#fff'
    ctx.stroke(new Path2D(ICONS[item.icon]))
    ctx.restore()

    ctx.fillStyle = '#fff'
    ctx.textBaseline = 'middle'
    const lh = SIZE * 1.3
    item.lines.forEach((line, n) => ctx.fillText(line, x + ICON + GAP, cy + (n - (item.lines.length - 1) / 2) * lh))

    x += item.w
    if (i < items.length - 1) {
      ctx.fillStyle = 'rgba(255,255,255,.35)'
      ctx.fillRect(x + space / 2, y0 + 22, 1, BAR - 44)
      x += space
    }
  })
  ctx.textBaseline = 'alphabetic'
}
