import { vector, weights } from './canvas.mjs'
import { source, formats } from './briefs.mjs'
// Portable exports only. Never assume access to a live Forma workspace.
export function forma(p) {
  const s = p.steps,
    d = s[5]
  const layouts = source(p)
  if (
    !d ||
    !['screen-start', 'screen-details', 'action-component', 'tile-component'].every(
      (k) => layouts[k],
    )
  )
    return {}
  const name = s[2].name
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
    ...Object.fromEntries(
      ['space', 'scale', 'radius'].map((key) => [
        key,
        Object.fromEntries(
          Object.entries(p.agency.system?.[key] || {}).map(([name, value]) => [name, px(value)]),
        ),
      ]),
    ),
    font: { display: token('fontFamily', d.display), body: token('fontFamily', d.body) },
    weight: {
      heading: token('fontWeight', weights(p).display),
      body: token('fontWeight', weights(p).body),
    },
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
  function native(file, parent, i) {
    const mapped = []
    const shape = vector(p, file, layouts[file], false)
    for (const [index, it] of shape.items.entries()) {
      const { kind, x, y, w, h, color, r, text, face, weight, size, lineHeight, align, key } = it
      const action = key === (i ? '@return' : '@cta')
      const title = key === (i ? '@line' : '@headline')
      const id =
        (parent === 'start' || parent === 'details') && action
          ? 'cta' + i
          : (parent === 'start' || parent === 'details') && title
            ? 'title' + i
            : parent + 'Layer' + index
      const fill =
        parent === 'start' || parent === 'details'
          ? { fill: '$' + color }
          : { bindings: { fill: 'color.' + color } }
      const height = kind === 'text' ? lineHeight * text.split('\n').length : h
      const top =
        kind === 'text' ? Math.max(0, Math.min(formats[file][1] - height, y - (height - h) / 2)) : y
      const props =
        kind === 'mark'
          ? symbol
          : kind === 'text'
            ? {
                text,
                size,
                weight,
                lineHeight,
                align,
                font: face === 'display' && serif ? 'serif' : 'sans',
                ...(action && ['start', 'details'].includes(parent)
                  ? { link: i ? 'start' : 'details' }
                  : {}),
                ...(key === '@cta' && parent === 'action'
                  ? { slot: 'label' }
                  : key === '@line' && parent === 'tile'
                    ? { slot: 'headline' }
                    : {}),
              }
            : { radius: r || 0 }
      mapped.push(
        node(
          id,
          kind === 'mark' ? 'path' : kind === 'text' ? 'text' : 'rect',
          parent,
          x,
          top,
          w,
          height,
          { ...props, ...fill },
        ),
      )
    }
    return mapped
  }
  const components = (file, id, y) => [
    node(id, 'component', null, 0, y, ...formats[file].slice(0, 2), {
      bindings: { fill: 'color.' + layouts[file].bg },
    }),
    ...native(file, id, 0),
  ]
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
      ...components('action-component', 'action', 138),
      ...components('tile-component', 'tile', 240),
    ],
  }
  const nodes = [{ id: 'main', type: 'page', name: 'Brand applications' }]
  for (const [i, parent] of ['start', 'details'].entries()) {
    const file = 'screen-' + parent
    nodes.push(
      node(parent, 'frame', 'main', i * 480, 0, ...formats[file].slice(0, 2), {
        fill: '$' + layouts[file].bg,
        clip: true,
      }),
      ...native(file, parent, i),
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
