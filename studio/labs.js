import * as T from 'three'
import {
  PI,
  TAU,
  sin,
  cos,
  V,
  clamp,
  ease,
  group,
  mesh,
  box,
  cyl,
  ball,
  ring,
  rod,
  mat,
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
  stone,
  blue,
  action,
  pull,
  shade,
  release,
} from './engine.js'
const dark = '#143536',
  light = '#fff4d8',
  coral = '#b53516'
const words = ['The', 'cat', 'sat', 'on', 'it']
const at = (n, f) => Array.from({ length: n }, (_, i) => f(i))
const all = (n, gap, f) => at(n, (i) => f(i, (i - (n - 1) / 2) * gap))
const text = (p, x, y, z, s, w, h = 0.49, color = light) => print(p, x, y, z, w, h, s, color)
function plinth(p, w, d, name) {
  shade(p, 0, 0.005, 0, w * 1.38, d * 1.64, 0.58)
  for (const s of [-1, 1])
    for (const j of [-1, 1]) cyl(p, s * (w / 2 - 0.42), 0.14, j * (d / 2 - 0.4), 0.2, 0.27, ink)
  box(p, 0, 0.26, 0, w, 0.24, d, deep, 0.112)
  box(p, 0, 0.392, 0, w - 0.05, 0.057, d - 0.05, brass, 0.028)
  box(p, 0, 0.602, 0, w - 0.13, 0.403, d - 0.12, green, 0.102)
  box(p, 0, 0.81, 0, w - 0.45, 0.06, d - 0.42, ink, 0.028)
  const width = Math.min(w - 1.28, Math.max(2.6, name.length * 0.245 + 0.63))
  box(p, 0, 0.53, d / 2 - 0.044, width, 0.438, 0.07, brass, 0.032)
  text(p, 0, 0.54, d / 2, name, width - 0.17, 0.38, dark)
  for (const x of [-1, 1]) ball(p, x * (w / 2 - 0.45), 0.58, d / 2 - 0.073, 0.061, gold)
}
function tile(p, x, y, z, w, h, title, color = ivory, sz = 0.53, depth = 0.43) {
  const a = group(p, x, y, z)
  const face = box(a, 0, 0, 0, w, h, depth, color, 0.085)
  if (title !== null)
    text(
      a,
      0,
      0.008,
      depth / 2 + 0.009,
      title,
      w - 0.13,
      sz,
      [gold, brass, mint, ivory].includes(color) ? dark : light,
    )
  a.paint = face
  return a
}
function post(p, x, z, h, r = 0.055) {
  cyl(p, x, h / 2 + 0.41, z, r, h - 0.75, brass)
  cyl(p, x, 0.9, z, r * 2.4, 0.16, brass)
  ball(p, x, h, z, r * 1.6, gold)
}
function bulb(p, x, y, z, m, r = 0.11) {
  cyl(p, x, y, z, r * 1.28, 0.09, brass)
  return ball(p, x, y + 0.06, z, r, m)
}
// Animated paths are 3D curves. Both the route and the moving signals are projected by the same camera.
function flow(p, pts, color = brass, r = 0.03, speed = 0.53, offset = 0) {
  const curve = new T.CatmullRomCurve3(pts.map((v) => V(...v)))
  const pipe = mesh(p, new T.TubeGeometry(curve, 26, r, 7, false), color)
  pipe.castShadow = false
  const particle = ball(p, 0, 0, 0, Math.max(0.096, r * 2.3), new T.MeshBasicMaterial({ color: 0xff8c22 }))
  particle.castShadow = false
  const spark = ball(particle, 0, 0, 0, 0.61, new T.MeshBasicMaterial({ color: 0xfff6b7 }))
  return (t) => {
    curve.getPointAt((t * speed + offset) % 1, particle.position)
    spark.position.set(0.26, 0.32, 0.4)
  }
}
function create(build, opts) {
  return (root, select) => {
    let scene, steps, objects
    function connect(o, id, label) {
      action(o, () => select(id), label)
      if (o.paint) o.userData.base = o.paint.material
      objects.push(o)
      return o
    }
    const app = {
      height: 2.6,
      dist: 19.4,
      yaw: 0.21,
      tilt: 0.36,
      ...opts,
      update(state, init) {
        if (scene) release(scene)
        scene = group(root)
        steps = []
        objects = []
        build({ p: scene, connect, select, run: (f) => steps.push(f), ...state, init })
      },
      frame(t, u, hover, paused) {
        for (const obj of objects)
          if (obj.paint) obj.paint.material = hover === obj ? mat(gold) : obj.userData.base
        for (const f of steps) f(paused ? 0 : t, u, hover, paused)
      },
    }
    return app
  }
}

const embeddings = create(
  ({ p, connect, run, pos }) => {
    plinth(p, 6.8, 3.8, 'EMBEDDING   +   POSITION')
    const a = pos === 1 ? [1, 3, 1, 2] : [3, 1, 2, 0],
      b = [
        [2, 0, 1, 3],
        [0, 1, 3, 1],
        [1, 3, 0, 2],
      ][pos]
    const board = group(p, 0, 1.14, -0.78)
    board.rotation.x = -0.16
    box(board, 0, 1.99, 0, 6.13, 4.46, 0.45, deep, 0.19)
    box(board, 0, 1.99, 0.215, 5.83, 4.15, 0.11, brass, 0.05)
    box(board, 0, 1.99, 0.276, 5.69, 4.02, 0.1, ink, 0.043)
    for (const s of [-1, 1]) post(p, 2.84 * s, -0.94, 4.87, 0.12)
    text(board, 0, 3.57, 0.36, '位置 0' + (pos + 1) + '    /    四维示例', 4.4, 0.45)
    ;[a, b, a.map((v, i) => v + b[i])].forEach((row, j) => {
      const y = 2.78 - j * 1.02
      text(board, -1.93, y, 0.373, ['词嵌入', '位置', '输入'][j], 1.39, 0.44)
      if (j > 0) text(board, -1.042, y, 0.375, j === 1 ? '+' : '=', 0.33, 0.43, '#ffa742')
      row.forEach((n, i) => {
        const x = -0.395 + i * 0.87
        const rotor = tile(board, x, y, 0.39, 0.757, 0.796, n, [mint, gold, ivory][j], 0.65, 0.375)
        run((t, u) => {
          rotor.rotation.x = -PI * 2 * (1 - ease((u - j * 0.12 - i * 0.05) * 2.6))
        })
      })
    })
    all(3, 1.94, (i, x) => {
      const g = connect(
        tile(p, x, 1.133, 1, 1.73, 0.82, ['cat', 'and', 'cat'][i], pos === i ? gold : ivory, 0.55),
        i,
        '查看位置 ' + (i + 1),
      )
      g.rotation.x = -0.7
      run((t, u, h) => {
        g.position.y = 1.18 + (h === g ? 0.16 : 0) - (pos === i ? 0.08 : 0)
      })
      bulb(p, x, 0.86, 0.23, i === pos ? red : deep)
    })
  },
  { hint: '点按词键 · 对比位置向量', yaw: 0.25, tilt: 0.33 },
)

const tower = create(
  ({ p, connect, run, pos }) => {
    const n = 4 * (pos + 1),
      gap = 4.44 / n
    plinth(p, 5.34, 4.23, 'GPT-2   /   ' + n * 3 + ' 层')
    for (const x of [-1.98, 1.98]) for (const z of [-1.45, 1.45]) post(p, x, z, 5.68, 0.048)
    const blocks = at(n, (j) => {
      const layer = group(p, 0, 1.11 + j * gap, 0)
      const surf = box(layer, 0, 0, 0, 4.32, 0.167, 3.23, j % 2 ? deep : green, 0.072)
      box(layer, 0, 0.089, 0, 4.19, 0.03, 3.08, brass)
      box(layer, 0, 0.118, 0, 3.69, 0.045, 2.76, ink, 0.02)
      for (let i = 0; i < 4; i++)
        box(layer, -1.26 + i * 0.835, 0.161, 0, 0.72, 0.047, 1.84, i === 2 ? brass : green)
      const lamp = ball(layer, -1.67, 0, 1.61, 0.064, mint)
      for (const k of [0, 1, 2]) box(layer, 1.13 + k * 0.25, 0.005, 1.616, 0.151, 0.046, 0.019, gold)
      action(
        layer,
        () => {
          lift = lift === j ? -1 : j
        },
        '第 ' + (j * 3 + 1) + '–' + (j * 3 + 3) + ' 层 · 向外拖动抽出',
      )
      pull(layer, () => {
        const start = layer.position.z
        let z = start
        return {
          move(x, y) {
            z = clamp(start + y * 1.45 - x * 0.75, 0, 1.8)
            sliding = { j, z }
            return '第 ' + (j * 3 + 1) + '–' + (j * 3 + 3) + ' 层 · ' + (z > 0.56 ? '松手抽出' : '松手放回')
          },
          end(commit) {
            sliding = null
            if (commit) lift = z > 0.56 ? j : -1
          },
        }
      })
      return { layer, surf, lamp }
    })
    let lift = -1,
      sliding = null
    run((t, u, h, paused) => {
      const active = Math.min(n - 1, Math.floor(((t * 0.31) % 1) * n))
      blocks.forEach(({ layer, surf, lamp }, j) => {
        layer.position.y =
          1.12 + j * gap - (1 - ease((u - j * 0.019) * 2.28)) * (j * gap) + 0.048 * sin(t * 2 - j * 0.36)
        if (sliding?.j === j) layer.position.z = sliding.z
        else
          layer.position.z +=
            ((lift === j ? 1.15 : h === layer ? 0.19 : 0) - layer.position.z) * (paused ? 1 : 0.21)
        surf.material = mat(j === lift || h === layer ? red : j === active ? mint : j % 2 ? deep : green)
        lamp.material = mat(active === j ? gold : red)
      })
    })
  },
  { height: 2.9, dist: 20, tilt: 0.38, yaw: 0.52, hint: '每块代表 3 层 · 向外拖动抽出，点按放回' },
)

const mask = create(
  ({ p, connect, run, pos, mode }) => {
    plinth(p, 7.35, 3.63, mode ? 'BERT   /   双向' : 'GPT-2   /   因果掩码')
    const end = (pos - 2) * 1.284
    const dest = tile(p, end, 4.67, -0.74, 1.55, 0.94, words[pos], gold, 0.62)
    post(p, end, -0.95, 4.54, 0.064)
    all(5, 1.284, (i, x) => {
      const read = mode || i <= pos
      const g = connect(
        tile(p, x, 1.42, 0.89, 1.15, 0.93, words[i], i === pos ? gold : read ? ivory : stone, 0.49),
        i,
        '计算 ' + words[i] + ' 的可见范围',
      )
      g.rotation.x = -0.48
      if (read) {
        run(
          flow(
            p,
            [
              [x, 1.73, 0.67],
              [x, 2.76, 0.32],
              [x * 0.75 + end * 0.25, 3.29, -0.21],
              [end, 4.41, -0.67],
            ],
            i === pos ? red : green,
            0.049,
            0.45 + i * 0.037,
            0.17 * i,
          ),
        )
      } else {
        const stop = tile(p, x, 2.783, 0, 0.82, 0.783, '×', red, 0.69)
        rod(p, [x, 1.66, 0.68], [x, 2.61, 0], 0.044, stone)
        run((t, u) => {
          stop.rotation.y = PI * (1 - ease(2.75 * u))
        })
      }
      run((t, u, h) => {
        g.position.y = 1.38 + (h === g ? 0.172 : 0) - 0.15 * sin(clamp(u * 3) * PI) * (i === pos)
      })
    })
    run((t, u) => {
      dest.position.y = 4.67 + 0.06 * sin(t * 2.25)
    })
  },
  { yaw: 0.105, hint: '点选任意词 · 观察信号能否通过' },
)

const attention = create(
  ({ p, connect, run, pos, select }) => {
    plinth(p, 7.23, 4.04, ['01   /   投影', '02   /   计算权重', '03   /   加权求和'][pos])
    const labels = pos ? ['小猫', '喝完', '牛奶', '它'] : ['查询 Q', '键 K', '值 V']
    const top = tile(p, 0, 4.92, -0.85, 2.73, 0.95, ['它 · 输入', '它 · 查询 Q', '输出向量'][pos], gold, 0.53)
    post(p, 0, -1.04, 4.62, 0.065)
    const weights = [65, 8, 17, 10]
    all(labels.length, pos ? 1.56 : 2.12, (i, x) => {
      const w = pos ? weights[i] : 30
      const base = tile(p, x, 1.43, 1.1, pos ? 1.349 : 1.82, 0.76, labels[i], ivory, 0.458)
      base.rotation.x = -0.47
      const number = pos ? [pos === 1 ? 'K' : 'V', i + 1].join('') : ['Q', 'K', 'V'][i]
      const unit = tile(
        p,
        x,
        2.342,
        0.04,
        pos ? 1.13 : 1.42,
        0.76,
        number,
        pos === 2 ? green : [blue, green, deep, red][i],
        0.52,
      )
      const target = (pos + 1) % 3
      for (const node of [base, unit]) connect(node, target, '进入第 ' + (target + 1) + ' 步')
      const path = [
        [x, 2.68, 0],
        [x * 0.89, 3.48, -0.41],
        [0, 4.68, -0.81],
      ]
      run(
        flow(
          p,
          pos === 2 ? path : path.reverse(),
          i === 0 ? red : brass,
          0.025 + w * 0.00145,
          0.56,
          i * 0.23,
        ),
      )
      if (pos) tile(p, x, 3.44, 0.15, 1.07, 0.595, w + '%', i === 0 ? gold : ivory, 0.407, 0.16)
      rod(p, [x, 1.45, 1.1], [x, 2.075, 0], 0.079, brass)
      run((t, u, h) => {
        unit.rotation.y = (1 - ease(u * 2.3 - i * 0.082)) * TAU
        unit.position.y = 2.342 + 0.043 * sin(t * 2 + i)
      })
    })
    action(top, () => selectNext(), '切换计算步骤')
    function selectNext() {
      select((pos + 1) % 3)
    }
  },
  { hint: '点按模型 · 切换 Q、K、V 计算步骤', yaw: 0.14 },
)

const heads = create(
  ({ p, connect, run, pos, weights }) => {
    plinth(p, 7.14, 3.98, '12 × 64    →    768')
    all(3, 1.97, (i, x) => {
      const g = connect(group(p, x, 4.69, -0.88), i, '切换到头 ' + ['A', 'B', 'C'][i])
      post(p, x, -1.15, 4.68, 0.074)
      const dial = cyl(g, 0, 0, 0, 0.746, 0.6, i === pos ? red : deep)
      dial.rotation.x = PI / 2
      ring(g, 0, 0, 0.301, 0.682, 0.059, brass)
      const rotor = group(g)
      at(12, (j) => {
        const tick = box(
          rotor,
          0.563 * cos((j * PI) / 6),
          0.563 * sin((j * PI) / 6),
          0.314,
          0.091,
          0.031,
          0.034,
          gold,
        )
        tick.rotation.z = (j * PI) / 6
      })
      text(g, 0, 0, 0.331, ['A', 'B', 'C'][i], 0.73, 0.81)
      run((t, u, h) => {
        rotor.rotation.z = i === pos ? t * 0.684 : 0
        g.position.z = -0.88 + (i === pos ? 0.34 : 0) + (g === h ? 0.14 : 0)
      })
    })
    all(4, 1.54, (i, x) => {
      const w = weights[i]
      const g = tile(
        p,
        x,
        1.304,
        1.136,
        1.302,
        0.845,
        ['小猫', '喝完', '牛奶', '它'][i],
        w === Math.max(...weights) ? gold : ivory,
        0.46,
      )
      g.rotation.x = -0.48
      const top = 1.985 + w * 0.0123
      run(
        flow(
          p,
          [
            [x, top + 0.27, 0.81],
            [x * 0.75, 3.32, 0.26],
            [(pos - 1) * 1.97, 4.446, -0.53],
          ],
          w === Math.max(...weights) ? red : green,
          0.027 + w * 0.00148,
          0.55,
          i * 0.24,
        ),
      )
      const card = tile(p, x, top, 1, 1.03, 0.56, w + '%', deep, 0.41, 0.24)
      rod(p, [x, 1.15, 1], [x, top, 1], 0.068, brass)
      run((t, u) => {
        card.position.y = top - (1 - ease(u * 2.5)) * (top - 1.6)
      })
    })
  },
  { hint: '点按 A、B、C · 比较“它”的注意力', yaw: 0.115 },
)
const feed = create(
  ({ p, connect, run, pos }) => {
    plinth(p, 7.05, 3.76, 'GELU   /   残差连接')
    const coords = []
    ;[4, 12, 4, 4].forEach((count, j) => {
      const y = 1.28 + j * 1.254,
        z = 0.92 - j * 0.58
      const layer = connect(
        group(p, 0, y, z),
        j,
        ['查看输入', '查看非线性激活', '查看投影', '查看残差相加'][j],
      )
      coords.push(
        all(count, count === 4 ? 0.64 : 0.395, (i, x) => {
          const node = ball(layer, x, 0, 0, count === 4 ? 0.221 : 0.174, pos === j ? red : green)
          if (pos === j) ring(layer, x, 0, 0, count === 4 ? 0.254 : 0.201, 0.023, brass)
          return [x, y, z]
        }),
      )
      const plate = tile(
        layer,
        -2.83,
        0,
        0.04,
        1.016,
        0.548,
        j === 1 ? '3072' : '768',
        j === pos ? gold : ivory,
        0.395,
        0.29,
      )
      run((t, u, h) => {
        layer.rotation.y = h === layer ? 0.054 : 0
      })
    })
    for (let j = 0; j < 3; j++) {
      const a = coords[j],
        b = coords[j + 1]
      a.forEach((v, i) =>
        b.forEach((w, k) => {
          if (j !== 2 || i === k) rod(p, v, w, 0.012, j === pos - 1 ? green : brass, 5)
        }),
      )
      at(4, (i) => run(flow(p, [a[i], b[i * (b.length / 4)]], green, 0.025, 0.61, i * 0.19)))
    }
    run(
      flow(
        p,
        [
          [1.04, 1.28, 0.92],
          [2.86, 1.28, 0.92],
          [3.12, 1.58, 0.83],
          [3.12, 4.76, -0.58],
          [2.87, 5.04, -0.82],
          [1.04, 5.04, -0.82],
        ],
        red,
        0.062,
        0.39,
      ),
    )
    tile(p, 2.15, 5.045, -0.81, 0.65, 0.65, '+', gold, 0.58)
  },
  { height: 2.76, yaw: 0.12, hint: '点击各层 · 橙色旁路保留原输入' },
)

const sampler = create(
  ({ p, connect, run, pos, mode, scores }) => {
    const names = ['mat', 'floor', 'chair', 'rug', 'bed']
    const sum = scores.slice(0, pos).reduce((a, b) => a + b)
    plinth(p, 7.48, 3.99, 'TOP - K   /   ' + pos)
    const glint = new T.MeshBasicMaterial({ color: 0xfff8df })
    const lightInk = new T.MeshBasicMaterial({ color: 0x83978d })
    const lit = new T.MeshBasicMaterial({ color: 0xffba34 })
    const fill = 3.46
    all(5, 1.335, (j, x) => {
      const value = j < pos ? scores[j] / sum : 0,
        active = mode === j + 1
      const station = connect(group(p, x, 0, -0.42), j, '保留前 ' + (j + 1) + ' 个词')
      const key = tile(
        station,
        0,
        1.173,
        1.62,
        1.18,
        0.784,
        names[j],
        active ? gold : value ? ivory : stone,
        0.446,
      )
      key.rotation.x = -0.58
      const radius = 0.46
      cyl(station, 0, 0.96, 0, 0.576, 0.24, brass)
      cyl(station, 0, 1.1, 0, 0.532, 0.125, deep)
      // A brass measuring rack with a graduated sight glass per candidate.
      const liquid = group(station, 0, 1.12, 0)
      const surface = group(station, 0, 1.12, 0)
      cyl(liquid, 0, 0.5, 0, radius, 1, active ? 0xe97321 : 0x32aba0)
      cyl(surface, 0, 0, 0, radius, 0.042, active ? lit : mint)
      ring(surface, 0, 0.02, 0, radius, 0.022, glint).rotation.x = PI / 2
      const bubbles = []
      if (value)
        for (let i = 0; i < 6; i++) {
          const a = i * 2.4
          const bubble = ball(
            liquid,
            0.364 * sin(a),
            i / 6,
            0.364 * cos(a),
            0.036 + (i % 3) * 0.008,
            active ? glint : mint,
          )
          bubbles.push(bubble)
        }
      for (const s of [-1, 1]) {
        rod(station, [s * 0.49, 1.12, 0], [s * 0.49, 1.12 + fill, 0], 0.021, lightInk)
        rod(station, [s * 0.31, 1.18, 0.39], [s * 0.31, 1.04 + fill, 0.39], 0.017, glint)
      }
      for (let k = 1; k < 10; k++) {
        const y = 1.12 + (fill * k) / 10
        rod(station, [-0.326, y, 0.39], [k === 5 ? -0.09 : -0.19, y, 0.47], 0.013, ink, 6)
      }
      cyl(station, 0, 1.13 + fill, 0, 0.529, 0.131, brass)
      cyl(station, 0, 1.226 + fill, 0, 0.48, 0.074, deep)
      cyl(station, 0, 1.41 + fill, 0, 0.062, 0.38, brass)
      const socket = bulb(station, 0, 1.56 + fill, 0, active ? lit : value ? mint : ink, 0.128)
      tile(
        station,
        0,
        1.24 + fill,
        0.605,
        1.13,
        0.58,
        Number((value * 100).toFixed(1)) + '%',
        active ? gold : deep,
        0.385,
        0.18,
      )
      run((t, u, h, paused) => {
        const ramp = ease(u * 1.9 - j * 0.04)
        const rise = Math.max(0.02, value * fill * ramp)
        liquid.visible = surface.visible = value > 0
        liquid.scale.y = rise
        surface.position.y = 1.12 + rise
        surface.rotation.z = paused ? 0 : sin(8 * u + j) * 0.165 * Math.exp(-1.9 * u)
        for (let i = 0; i < bubbles.length; i++) {
          const b = bubbles[i]
          b.position.y = ((t * 0.36 + i * 0.173) % 1) * 0.84 + 0.06
          b.position.z = 0.424 + sin(i + t * 2) * 0.03
          b.position.x = sin(i * 1.56 + t * 0.77) * 0.2
          b.scale.y = b.scale.x / rise
        }
        if (active) socket.scale.setScalar(0.14 + 0.04 * sin(t * 7))
        key.position.y = 1.173 + (h === station ? 0.127 : 0) + (active ? 0.05 * sin(4 * t) : 0)
      })
    })
    const handle = connect(group(p, 3.55, 1.17, 0.15), -1, '拉动手柄 · 随机取词')
    let pulling = 0
    pull(handle, () => ({
      move(x, y) {
        pulling = clamp(y / 1.08)
        return pulling > 0.56 ? '松手抽取一个词' : '向下拉动红色手柄'
      },
      end(commit) {
        const draw = commit && pulling > 0.56
        pulling = 0
        if (draw) handle.userData.act()
      },
    }))
    rod(handle, [0, 0, 0], [0, 1.43, 0], 0.077, brass)
    ball(handle, 0, 1.47, 0, 0.316, red)
    run((t, u, h) => {
      handle.rotation.x = pulling
        ? 0.17 + pulling * 1.26
        : 0.17 + (mode ? 0.81 * sin(PI * clamp(u * 2)) : 0) + (h === handle ? 0.24 : 0)
    })
  },
  { height: 2.55, tilt: 0.3, yaw: 0.125, dist: 20.6, hint: '点词键调节 k · 下拉红色手柄抽词' },
)

const cache = create(
  ({ p, connect, run, pos }) => {
    plinth(p, 7.5, 3.85, 'KV CACHE   /   ' + (pos + 1))
    const rack = connect(group(p, 0, 0, -0.539), 0, pos === 4 ? '重新开始' : '存入下一对键和值')
    for (const s of [-1, 1]) post(rack, s * 3.19, -0.38, 4.235, 0.092)
    for (const y of [1.69, 2.916, 4.14]) box(rack, 0, y, -0.26, 6.77, 0.12, 1.34, brass, 0.048)
    all(5, 1.246, (i, x) => {
      const filled = i <= pos,
        active = i === pos
      const g = tile(
        rack,
        x,
        1.236,
        1.58,
        1.126,
        0.733,
        words[i],
        active ? gold : filled ? ivory : stone,
        0.493,
      )
      g.rotation.x = -0.57
      for (const j of [0, 1]) {
        const unit = tile(
          rack,
          x,
          3.49 - j * 1.217,
          0,
          1.068,
          0.845,
          filled ? ['K', 'V'][j] + (i + 1) : '—',
          active ? gold : filled ? [green, deep][j] : stone,
          0.512,
          0.753,
        )
        if (active)
          run((t, u) => {
            unit.position.z = (1 - ease((u - j * 0.18) * 2.05)) * 1.745
          })
      }
    })
    const out = tile(p, 0, 5.04, -1, 2.97, 0.771, '→   ' + ['cat', 'sat', 'on', 'it', '.'][pos], gold, 0.52)
    run(
      flow(
        p,
        [
          [(pos - 2) * 1.246, 3.93, -0.57],
          [(pos - 2) * 0.97, 4.585, -0.5],
          [0, 4.996, -1],
        ],
        red,
        0.052,
        0.6,
      ),
    )
    run((t, u) => (out.rotation.x = (1 - ease(1.86 * u)) * TAU))
  },
  { hint: '点按缓存架 · 逐词推进生成', yaw: 0.176, height: 2.61 },
)

const tasks = create(
  ({ p, connect, run, pos, select }) => {
    plinth(p, 7.24, 4.06, 'SEQUENCE   →   SEQUENCE')
    const examples = [
      ['The cat is asleep.', '小猫睡着了。'],
      ['小猫玩了一上午，累得睡着了。', '小猫玩累后睡着了。'],
      ['C　E　G　C', 'D　F　A　D'],
    ]
    for (const s of [-1, 1]) {
      post(p, s * 3.04, -0.5, 5.16, 0.117)
      for (const y of [2.47, 4.74]) cyl(p, 3.014 * s, y, -0.5, 0.217, 0.452, brass).rotation.z = PI / 2
    }
    for (const j of [0, 1]) {
      const roll = group(p, 0, 4.74 - j * 2.27, -0.5)
      cyl(roll, 0, 0, 0, 0.637, 5.63, deep, 32).rotation.z = PI / 2
      for (const s of [-1, 1]) cyl(roll, s * 2.822, 0, 0, 0.682, 0.087, brass).rotation.z = PI / 2
      const card = tile(
        roll,
        0,
        0,
        0.542,
        5.433,
        1.194,
        examples[pos][j],
        j ? gold : ivory,
        j === 0 && pos === 1 ? 0.44 : 0.544,
        0.213,
      )
      run((t, u) => {
        roll.rotation.x = -0.215 - TAU * (1 - ease(1.56 * u - j * 0.32))
      })
      action(roll, () => select((pos + 1) % 3), '切换任务')
    }
    all(5, 1, (i, x) =>
      run(
        flow(
          p,
          [
            [x, 4.25, -0.5],
            [x, 3.59, 0.074],
            [x, 2.74, -0.5],
          ],
          i % 2 ? brass : green,
          0.053,
          0.72,
          0.18 * i,
        ),
      ),
    )
    all(3, 1.86, (i, x) => {
      const key = connect(
        tile(p, x, 1.184, 1.23, 1.63, 0.77, ['翻译', '摘要', '音乐'][i], i === pos ? gold : ivory, 0.466),
        i,
        '切换到' + ['翻译', '摘要', '音乐'][i],
      )
      key.rotation.x = -0.61
      run((t, u, h) => {
        key.position.y = 1.184 + (key === h ? 0.14 : 0)
      })
    })
  },
  { hint: '点击任务键 · 滚筒上方是输入，下方是输出', yaw: 0.21, tilt: 0.31 },
)
export const labs = [embeddings, tower, mask, attention, heads, feed, sampler, cache, tasks]
