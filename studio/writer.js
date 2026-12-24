import * as T from 'three'
import {
  PI,
  mat,
  sin,
  cos,
  group,
  mesh,
  box,
  cyl,
  ball,
  ring,
  rod,
  print,
  ink,
  black,
  brass,
  gold,
  mint,
  green,
  deep,
  ivory,
  red,
  action,
  pull,
  shade,
  texture,
  release,
  ease,
  clamp,
} from './engine.js'

// A portable typewriter, with separate carriage, platen, type bars and key mechanisms.
export function writer(root, choose) {
  const paint = 0xc3d8ca,
    trim = 0x124f4c,
    silver = 0xa9b2a8
  const body = group(root),
    rows = [],
    keys = [],
    bars = []
  shade(root, 0, 0.008, 0.05, 8, 6.65, 0.68)
  for (const x of [-2.35, 2.35])
    for (const z of [-1.65, 1.74]) {
      cyl(body, x, 0.13, z, 0.24, 0.25, black)
      cyl(body, x, 0.22, z, 0.26, 0.12, brass)
    }
  box(body, 0, 0.36, 0, 5.74, 0.32, 4.5, trim, 0.15)
  box(body, 0, 0.5, 0, 5.8, 0.1, 4.52, brass, 0.045)
  box(body, 0, 0.67, 0, 5.91, 0.34, 4.61, paint, 0.16)
  box(body, 0, 0.93, -1.11, 5.78, 1.26, 2.25, paint, 0.23)
  box(body, 0, 1.52, -1.06, 5.7, 0.35, 2.24, trim, 0.16)
  box(body, 0, 1.73, -1.1, 5.77, 0.25, 2.24, paint, 0.14)
  box(body, 0, 0.91, 0.91, 5.36, 0.23, 2.66, black, 0.07).rotation.x = 0.25
  for (const s of [-1, 1]) {
    box(body, s * 2.736, 0.994, 0.87, 0.435, 0.49, 2.78, paint, 0.14).rotation.x = 0.26
    box(body, s * 2.745, 1.205, 0.91, 0.14, 0.055, 2.63, brass, 0.027).rotation.x = 0.26
    box(body, s * 2.694, 1.49, -0.17, 0.47, 0.56, 0.94, paint, 0.17).rotation.x = 0.31
    for (let j = 0; j < 7; j++)
      box(body, s * 2.891, 1.055, -1.56 + j * 0.19, 0.028, 0.47, 0.072, trim, 0.012).rotation.x = -0.23
    for (const z of [1.9, -1.91]) cyl(body, s * 2.91, 0.68, z, 0.062, 0.06, brass).rotation.z = PI / 2
  }
  box(body, 0, 0.806, 2.136, 5.76, 0.293, 0.29, paint, 0.13)
  box(body, 0, 1.56, 0.046, 5.29, 0.51, 0.22, paint, 0.09)
  box(body, 0, 1.59, 0.163, 1.55, 0.406, 0.048, brass, 0.035)
  box(body, 0, 1.59, 0.194, 1.48, 0.349, 0.027, trim, 0.018)
  print(body, 0, 1.596, 0.215, 1.22, 0.34, 'G P T - 2', '#ffe4a0')
  for (const side of [-1, 1]) {
    for (let j = 0; j < 3; j++)
      box(body, side * (1.62 + j * 0.08), 1.64 - j * 0.085, 0.167, 1.42 - j * 0.16, 0.028, 0.04, brass)
    ball(body, side * 2.52, 1.56, 0.132, 0.07, brass)
  }
  // Curved basket and radial type slugs.
  mesh(body, new T.CylinderGeometry(1.403, 1.403, 0.042, 48, 1, false, -PI / 2, PI), black, 0, 1.86, -1.51)
  for (let i = 0; i < 29; i++) {
    const a = (i - 14) * 0.105
    const b = group(body, 0, 1.9, -1.5)
    b.rotation.y = a
    const lever = group(b, 0, 0, 1.265)
    box(lever, 0, 0.06, -0.49, 0.045, 0.066, 0.99, i % 3 === 1 ? brass : silver)
    box(lever, 0, 0.096, -1.013, 0.058, 0.126, 0.115, black)
    bars.push(lever)
  }
  for (const s of [-1, 1]) {
    const x = s * 2.115
    cyl(body, x, 1.91, -0.748, 0.51, 0.14, black)
    cyl(body, x, 1.985, -0.748, 0.456, 0.028, brass)
    cyl(body, x, 2.01, -0.748, 0.403, 0.029, ink)
    cyl(body, x, 2.055, -0.748, 0.097, 0.085, gold)
    for (let j = 0; j < 6; j++)
      cyl(body, x + 0.273 * cos((j * PI) / 3), 2.037, -0.748 + 0.273 * sin((j * PI) / 3), 0.074, 0.015, trim)
    box(body, s * 2.52, 2.04, -1.765, 0.4, 0.71, 0.7, paint, 0.1)
    rod(body, [s * 2.28, 2, -1], [s * 0.17, 2.21, -1.17], 0.04, black)
  }
  const carriage = group(body, 0, 2.33, -1.685)
  const axle = (x, y, z, r, w, m) => {
    const o = cyl(carriage, x, y, z, r, w, m, 48)
    o.rotation.z = PI / 2
    return o
  }
  box(carriage, 0, -0.296, -0.246, 6.27, 0.29, 0.57, trim, 0.09)
  axle(0, 0, 0, 0.39, 5.765, black)
  axle(0, 0.169, 0.427, 0.046, 5.5, brass)
  axle(0, 0, 0, 0.089, 6.97, silver)
  for (const s of [-1, 1]) {
    axle(s * 2.975, 0, 0, 0.46, 0.255, paint)
    axle(s * 3.12, 0, 0, 0.432, 0.052, gold)
    axle(s * 3.403, 0, 0, 0.352, 0.318, black)
    axle(s * 3.577, 0, 0, 0.27, 0.03, brass)
    axle(s * 3.601, 0, 0, 0.172, 0.035, trim)
    for (let j = 0; j < 20; j++)
      axle(s * 3.414, 0.346 * sin((j * PI) / 10), 0.346 * cos((j * PI) / 10), 0.021, 0.32, ink)
    axle(s * 1.82, 0.169, 0.427, 0.104, 0.219, black)
    axle(s * 1.82, 0.169, 0.427, 0.08, 0.28, brass)
    box(carriage, s * 2.707, 0.099, 0.292, 0.125, 0.14, 0.46, brass, 0.044)
  }
  const arm = group(carriage, -2.883, 0.15, 0)
  rod(arm, [0, 0, 0.16], [-0.3, 0.48, 0.52], 0.048, gold)
  rod(arm, [-0.3, 0.48, 0.52], [-0.46, 0.57, 1.72], 0.056, brass)
  box(arm, -0.46, 0.57, 1.72, 0.62, 0.116, 0.27, black, 0.05).rotation.y = 0.22
  action(arm, () => choose(-1), '向右推回车杆 · 重新开始')
  let pushing = 0,
    feeding = 0,
    feedTarget = 0
  pull(arm, () => ({
    move(x) {
      pushing = clamp(x / 1.18)
      return pushing > 0.58 ? '松手重新开始' : '向右推回车杆'
    },
    end(commit) {
      const restart = commit && pushing > 0.58
      pushing = 0
      if (restart) choose(-1)
    },
  }))

  // Bend the sheet continuously around the roller rather than translating a flat image.
  const sheet = new T.PlaneGeometry(4.85, 3.52, 18, 28)
  const a = sheet.attributes.position
  for (let i = 0; i < a.count; i++) {
    const u = a.getY(i) + 1.76
    a.setXYZ(
      i,
      a.getX(i),
      u - 0.06,
      0.393 - 0.265 * u - 0.22 * sin(1.51 * u) + (0.044 * sin(a.getX(i) * 1.5) * u) / 3.52,
    )
  }
  sheet.computeVertexNormals()
  const paperMap = texture(900, 654, (c, w, h) => {
    const grad = c.createLinearGradient(0, 0, 0, h)
    grad.addColorStop(0, '#fffaea')
    grad.addColorStop(0.81, '#fff3db')
    grad.addColorStop(1, '#d1ae7a')
    c.fillStyle = grad
    c.fillRect(0, 0, w, h)
    c.strokeStyle = '#cbaa77'
    c.lineWidth = 7
    c.strokeRect(0, 0, w, h)
    c.strokeStyle = '#e3cfaa'
    c.lineWidth = 2
    for (let j = 0; j < 3; j++) {
      c.beginPath()
      c.moveTo(62, 238 + j * 126)
      c.lineTo(w - 62, 238 + j * 126)
      c.stroke()
    }
  })
  const paper = mesh(carriage, sheet, new T.MeshBasicMaterial({ map: paperMap, side: T.DoubleSide }), 0, 0, 0)
  const paperBg = document.createElement('canvas')
  paperBg.width = 900
  paperBg.height = 654
  paperBg.getContext('2d').drawImage(paperMap.image, 0, 0)
  // Three letter rows, with brass stems and circular legends.
  for (const [j, row] of ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'].entries()) {
    const z = 0.447 + j * 0.461,
      y = 1.208 - j * 0.09
    for (let i = 0; i < row.length; i++) {
      const x = (i - (row.length - 1) / 2) * 0.478
      const g = group(body, x, y, z)
      g.rotation.x = 0.29
      cyl(g, 0, -0.11, 0, 0.055, 0.3, brass, 10)
      cyl(g, 0, 0.042, 0, 0.19, 0.129, black, 20)
      cyl(g, 0, 0.115, 0, 0.193, 0.034, brass, 24)
      cyl(g, 0, 0.137, 0, 0.165, 0.025, black, 24)
      print(g, 0, 0.153, 0, 0.24, 0.271, row[i], '#fff2cd', 'mono').rotation.x = -PI / 2
      keys.push({ g, y, l: row[i] })
      action(g, () => choose(3), '轻敲按键 · 按概率取词')
    }
  }
  for (const s of [-1, 1]) {
    const g = group(body, s * 2.095, 1.11, 1.33)
    g.rotation.x = 0.29
    cyl(g, 0, 0.015, 0, 0.21, 0.15, brass)
    cyl(g, 0, 0.112, 0, 0.183, 0.066, s === 1 ? red : black)
    action(g, () => choose(s === 1 ? 3 : -1), s === 1 ? '按概率取词' : '重新开始')
  }
  for (let i = 0; i < 3; i++) {
    let g = group(body, (i - 1) * 1.615, 1.064, 1.928)
    g.rotation.x = -0.66
    box(g, 0, 0, -0.128, 1.548, 0.627, 0.293, trim, 0.09)
    box(g, 0, 0, 0.008, 1.525, 0.603, 0.112, brass, 0.055)
    let cap = box(g, 0, 0, 0.067, 1.46, 0.543, 0.075, ivory, 0.036)
    rows.push({ g, cap })
  }
  let state,
    prev = '',
    typed = '',
    next = '',
    last = ''
  function draw(text, cursor) {
    const k = text + cursor + document.fonts.status
    if (k === last) return
    last = k
    const c = paperMap.image.getContext('2d')
    c.drawImage(paperBg, 0, 0)
    c.font = '82px Print,monospace'
    c.textBaseline = 'alphabetic'
    c.fillStyle = '#252722'
    const lines = ['The cat sat on', 'the ']
    for (const w of text.split(' ')) {
      if (c.measureText(lines.at(-1) + w).width > 774) lines.push('')
      lines[lines.length - 1] += w + ' '
    }
    lines.forEach((l, i) => {
      c.fillStyle = i === 2 ? '#a23818' : '#202525'
      c.fillText(l.trim(), 81, 224 + i * 126, 764)
    })
    if (!text) {
      c.fillStyle = '#c64c20'
      c.fillRect(275, 348, 255, 8)
    }
    if (cursor) {
      const x = text ? Math.min(852, 93 + c.measureText(lines.at(-1).trim()).width) : 535
      c.fillStyle = '#c44721'
      c.fillRect(x, 156 + (lines.length - 1) * 126, 8, 74)
    }
    paperMap.needsUpdate = true
  }
  action(paper, () => choose(3), '向上拉纸张 · 按概率取词')
  const original = a.array.slice()
  pull(paper, () => ({
    move(x, y) {
      feedTarget = clamp(-y / 0.98)
      return feedTarget > 0.55 ? '松手抽取下一个词' : '向上拉纸张，带动滚筒'
    },
    end(commit) {
      const advance = commit && feedTarget > 0.55
      feedTarget = 0
      if (advance) choose(3)
    },
  }))
  const app = {
    height: 2.68,
    dist: 19.65,
    yaw: 0.305,
    tilt: 0.425,
    hint: '上拉纸张抽词 · 点词键续写 · 拖动机身旋转',
    update(s) {
      state = s
      prev = typed
      next = s.words.join(' ') + (s.options ? '' : '.')
      for (const [i, obj] of rows.entries()) {
        const word = s.options ? s.options[0][i] : ['再', '写', '一次'][i]
        if (obj.text) release(obj.text)
        obj.text = print(obj.g, 0, 0.012, 0.113, 1.287, 0.48, word, '#142d2e', 'mono')
        action(obj.g, () => choose(s.options ? i : -1), s.options ? '打出 ' + word : '重新开始')
      }
    },
    frame(t, elapsed, over, paused, dt, pop) {
      const old = feeding
      feeding += (feedTarget - feeding) * (paused ? 1 : 1 - Math.exp(-dt * (feedTarget ? 48 : 14)))
      if (Math.abs(feeding - feedTarget) < 0.001) feeding = feedTarget
      if (feeding !== old) {
        for (let i = 0; i < a.count; i++) {
          const u = original[3 * i + 1]
          a.setY(i, u + feeding * 0.55 * clamp(u / 1.75))
          a.setZ(i, original[3 * i + 2] - feeding * 0.18 * clamp(u / 2.2))
        }
        a.needsUpdate = true
        sheet.computeVertexNormals()
        sheet.computeBoundingSphere()
      }
      paper.rotation.x = -(1 - pop) * 0.085
      paper.scale.y = 1 - 0.1 * (1 - pop)
      // Tilt the carriage independently as the key bed unfolds.
      carriage.rotation.x = -0.24 * sin(pop * PI)
      body.position.y = 0.1 * sin(pop * PI)

      const auto = !paused && !over
      const n = paused ? next.length : Math.floor(elapsed * 8)
      typed = next.slice(0, prev.length + n)
      draw(typed, !state.options ? false : paused || t % 1.16 < 0.74)
      const writing = typed !== next,
        phase = (elapsed * 8) % 1
      const stroke = writing ? sin(phase * PI) : 0
      const idx = writing ? ((typed.length * 3) % 25) + 2 : 0
      for (let j = 0; j < bars.length; j++) bars[j].rotation.x = j === idx ? stroke * 0.41 : 0
      const cur = next.charAt(typed.length).toUpperCase()
      keys.forEach(({ g, y, l }) => (g.position.y = y - (cur === l ? stroke * 0.13 : over === g ? 0.055 : 0)))
      carriage.position.x = (next ? (-0.39 * (typed.length % 17)) / 17 : 0) + stroke * 0.025 + 0.44 * pushing
      arm.rotation.x = over === arm ? 0.16 : 0
      arm.rotation.y = pushing * 0.61
      for (const [i, { g, cap }] of rows.entries()) {
        const hover = g === over
        g.position.y =
          1.064 + (hover ? 0.066 : 0) - (state.last === i ? 0.147 * sin(PI * clamp(elapsed * 4)) : 0)
        cap.material = mat(hover ? gold : ivory)
      }
      if (auto) body.rotation.y += (0.056 * sin(0.9 * t) * pop - body.rotation.y) * 0.2
    },
  }
  return app
}
