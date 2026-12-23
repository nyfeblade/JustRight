// Portable exports only. Never assume access to a live Forma workspace.
export function forma(p) {
  const s = p.steps,
    d = s[5]
  if (!d) return {}
  const name = s[2].name,
    headline = s[7]?.headline || s[4].line,
    cta = s[7]?.cta || 'Explore'
  const json = (v) => JSON.stringify(v, null, 2)
  const token = ($type, $value) => ({ $type, $value })
  const color = (hex) =>
    token('color', {
      colorSpace: 'srgb',
      components: hex
        .slice(1)
        .match(/../g)
        .map((x) => parseInt(x, 16) / 255),
    })
  const px = (value) => token('dimension', { value, unit: 'px' })
  const theme = (ink, paper) => ({
    color: {
      ink: color(ink),
      paper: color(paper),
      accent: color(d.accent),
      secondary: color(d.secondary),
      neutral: color(d.neutral),
    },
    space: { sm: px(8), md: px(16), lg: px(32) },
    radius: { action: px(28) },
    font: { display: token('fontFamily', d.display), body: token('fontFamily', d.body) },
    weight: { heading: token('fontWeight', 700) },
  })
  const light = theme(d.ink, d.paper),
    dark = theme(d.paper, d.ink)
  const serif = /Georgia|Times|Fraunces|Newsreader/.test(d.display)
  const node = (id, type, parent, x, y, w, h, props = {}) => ({
    id,
    type,
    ...(parent ? { parent } : {}),
    name: id,
    x,
    y,
    w,
    h,
    ...props,
  })
  const symbol = { path: d.mark, viewBox: '0 0 100 100' }
  const kit = {
    format: 'forma-library',
    schemaVersion: 1,
    name: 'brand' + name.replace(/[^a-z0-9]/gi, '').slice(0, 18),
    version: '1.0.0',
    theme: 'light',
    themes: { light, dark },
    nodes: [
      node('logo', 'component', null, 0, 0, 100, 100),
      node('glyph', 'path', 'logo', 0, 0, 100, 100, { ...symbol, bindings: { fill: 'color.ink' } }),
      node('action', 'component', null, 0, 138, 320, 56, {
        bindings: { fill: 'color.ink', radius: 'radius.action' },
      }),
      node('actionLabel', 'text', 'action', 10, 17, 300, 28, {
        slot: 'label',
        text: cta,
        size: 16,
        weight: 700,
        align: 'center',
        bindings: { fill: 'color.paper' },
      }),
      node('tile', 'component', null, 0, 240, 320, 200, { bindings: { fill: 'color.paper' } }),
      node('tileMark', 'path', 'tile', 22, 20, 46, 46, {
        ...symbol,
        bindings: { fill: 'color.ink' },
      }),
      node('tileTitle', 'text', 'tile', 22, 88, 276, 100, {
        slot: 'headline',
        text: s[4].line,
        size: 24,
        weight: 700,
        font: serif ? 'serif' : 'sans',
        bindings: { fill: 'color.ink' },
      }),
    ],
  }
  const nodes = [{ id: 'main', type: 'page', name: 'Brand applications' }]
  const text = (id, parent, x, y, w, h, value, size, props = {}) =>
    node(id, 'text', parent, x, y, w, h, {
      text: value,
      size,
      fill: '$ink',
      lineHeight: Math.round(size * 1.17),
      ...props,
    })
  const display = { font: serif ? 'serif' : 'sans', weight: 700 }
  for (let i = 0; i < 2; i++) {
    const parent = i ? 'details' : 'start'
    nodes.push(
      node(parent, 'frame', 'main', i * 480, 0, 390, 844, { fill: '$paper', clip: true }),
      node('logo' + i, 'path', parent, 24, 28, 42, 42, { ...symbol, fill: '$ink' }),
      text('name' + i, parent, 79, 32, 285, 43, name, 25, display),
      node('art' + i, 'rect', parent, 24, 98, 342, 255, {
        fill: i ? '$ink' : '$paper',
        radius: 22,
      }),
      node('hero' + i, 'path', parent, 93, 123, 204, 204, {
        ...symbol,
        fill: i ? '$paper' : '$ink',
      }),
      text(
        'title' + i,
        parent,
        24,
        388,
        342,
        168,
        i ? s[4].line : headline,
        Math.min(41, Math.max(19, Math.floor(1600 / (i ? s[4].line : headline).length))),
        display,
      ),
      text('body' + i, parent, 24, 562, 342, 172, i ? s[4].pitch : s[7]?.intro || s[1].promise, 17),
      node('button' + i, 'rect', parent, 24, 756, 342, 58, { radius: 29, fill: '$ink' }),
      text('cta' + i, parent, 40, 774, 310, 32, i ? 'Back' : cta, 17, {
        weight: 700,
        align: 'center',
        fill: '$paper',
        link: i ? 'start' : 'details',
      }),
    )
  }
  const board = {
    name: name.slice(0, 90),
    revision: 1,
    brief: s[1].promise.slice(0, 1000),
    tokens: Object.fromEntries(
      ['ink', 'paper', 'secondary', 'accent', 'neutral'].map((k) => [k, d[k]]),
    ),
    nodes,
  }
  const play = {
    action: 'start',
    frame: 'start',
    width: 390,
    height: 844,
    steps: [
      { action: 'click', target: 'cta0' },
      { action: 'assert', target: 'title1', expect: { frame: 'details' } },
      { action: 'click', target: 'cta1' },
      { action: 'assert', target: 'title0', expect: { frame: 'start' } },
    ],
  }
  return {
    'brand.forma-library.json': json(kit),
    'brand.tokens.json': json(light),
    'brand.forma.json': json(board),
    'brand.play.json': json(play),
  }
}
