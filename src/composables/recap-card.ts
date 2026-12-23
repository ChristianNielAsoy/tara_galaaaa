// Render a 1080×1920 share card (IG-story shape) for a trip recap.
// Pure Canvas — no deps — so the whole function is maybe 3 KB gzipped once
// bundled. Dynamic-imported from RecapPage so cold-load of /recap is fast.
//
// Fonts rely on whatever the browser has loaded for the Gala tokens. The
// share card falls back to the stacks' first match; if the branded fonts
// haven't loaded yet (e.g. first visit, offline) we end up with a sans-serif
// system fallback — still legible, just off-brand. Future tweak: preload the
// font faces before calling this.

export interface ShareStat {
  label: string
  value: string
}

export interface ShareCardInput {
  title: string
  period: string
  stats: ShareStat[]
  members: string[]
  wordmark: string
}

// Design tokens — hard-coded here (not imported from SCSS) so the Canvas
// renderer stays zero-dep. Keep in sync with quasar.variables.scss.
const COLORS = {
  papel: '#FBF7EE',
  tinta: '#22201C',
  muted: '#6B6458',
  jeep: '#C8402F',
  araw: '#F2B21B',
  dahon: '#267A4C'
}

const FONT_TITLE = '"Bricolage Grotesque", "Figtree", system-ui, sans-serif'
const FONT_UI = '"Figtree", system-ui, sans-serif'
const FONT_MONEY = '"IBM Plex Mono", ui-monospace, monospace'

export async function generateShareCard(input: ShareCardInput): Promise<Blob> {
  const W = 1080
  const H = 1920

  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('canvas 2d unsupported')

  // Background — papel with araw diagonal corner (jeepney vibe)
  ctx.fillStyle = COLORS.papel
  ctx.fillRect(0, 0, W, H)

  // Araw triangle top-left
  ctx.fillStyle = COLORS.araw
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.lineTo(560, 0)
  ctx.lineTo(0, 560)
  ctx.closePath()
  ctx.fill()

  // Jeep-red eyebrow band
  ctx.fillStyle = COLORS.jeep
  ctx.fillRect(0, 980, W, 6)

  // Padding is generous — IG crops ~128px off each edge in some views.
  const pad = 96

  // Eyebrow (RECAP · dates)
  ctx.fillStyle = COLORS.jeep
  ctx.font = `700 32px ${FONT_UI}`
  ctx.textBaseline = 'alphabetic'
  ctx.fillText(input.period.toUpperCase(), pad, 740)

  // Title — wraps to 2 lines if needed
  ctx.fillStyle = COLORS.tinta
  ctx.font = `800 116px ${FONT_TITLE}`
  const titleLines = wrap(ctx, input.title.toUpperCase(), W - pad * 2, 2)
  let y = 870
  for (const line of titleLines) {
    ctx.fillText(line, pad, y)
    y += 120
  }

  // Stats grid — 2x2
  const statX = [pad, W / 2 + 16]
  const statY = [1140, 1360]
  input.stats.slice(0, 4).forEach((s, i) => {
    const col = i % 2
    const row = Math.floor(i / 2)
    const x = statX[col] ?? pad
    const yy = statY[row] ?? statY[0]!

    ctx.fillStyle = COLORS.tinta
    ctx.font = `700 72px ${FONT_MONEY}`
    ctx.fillText(s.value, x, yy)

    ctx.fillStyle = COLORS.muted
    ctx.font = `600 26px ${FONT_UI}`
    ctx.fillText(s.label.toUpperCase(), x, yy + 36)
  })

  // Members strip
  if (input.members.length > 0) {
    ctx.fillStyle = COLORS.dahon
    ctx.font = `600 28px ${FONT_UI}`
    const names = input.members.join('  ·  ')
    const lines = wrap(ctx, names, W - pad * 2, 2)
    let my = 1620
    for (const line of lines) {
      ctx.fillText(line, pad, my)
      my += 36
    }
  }

  // Wordmark
  ctx.fillStyle = COLORS.jeep
  ctx.font = `800 54px ${FONT_TITLE}`
  const wmW = ctx.measureText(input.wordmark).width
  ctx.fillText(input.wordmark, W - pad - wmW, H - pad - 12)

  // Hairline footer
  ctx.strokeStyle = COLORS.muted
  ctx.globalAlpha = 0.3
  ctx.beginPath()
  ctx.moveTo(pad, H - pad - 60)
  ctx.lineTo(W - pad, H - pad - 60)
  ctx.stroke()
  ctx.globalAlpha = 1

  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      blob => {
        if (!blob) {
          reject(new Error('toBlob returned null'))
          return
        }
        resolve(blob)
      },
      'image/png',
      0.92
    )
  })
}

// Simple word-wrap that measures with the current font and respects a line cap.
// The last line gets an ellipsis when truncated so a huge trip name can't
// bleed into the next section.
function wrap(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.split(/\s+/)
  const lines: string[] = []
  let current = ''
  for (const word of words) {
    const trial = current ? current + ' ' + word : word
    const w = ctx.measureText(trial).width
    if (w > maxWidth && current) {
      lines.push(current)
      current = word
      if (lines.length === maxLines) break
    } else {
      current = trial
    }
  }
  if (current && lines.length < maxLines) lines.push(current)
  if (lines.length === maxLines) {
    const last = lines[maxLines - 1]!
    if (ctx.measureText(last).width > maxWidth) {
      lines[maxLines - 1] = last.replace(/\s+\S+$/, '') + '…'
    }
  }
  return lines
}
