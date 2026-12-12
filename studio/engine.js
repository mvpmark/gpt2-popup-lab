import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { writer } from './writer.js'
import { labs } from './labs.js'
import { software } from './software.js'

export const { PI, sin, cos } = Math
export const TAU = 2 * PI,
  V = (...coords) => new T.Vector3(...coords)
export const ink = 0x162e32,
  black = 0x1b2122,
  brass = 0xe6ad5d,
  gold = 0xffda91,
  mint = 0x71c7b2,
  green = 0x128783,
  deep = 0x095956,
  ivory = 0xfff3d4,
  red = 0xec5528,
  stone = 0x989d98,
  blue = 0x486fb3
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(x, b))
export const ease = (x) => {
  x = clamp(x)
  return x * x * (3 - 2 * x)
}
const materials = new Map(),
  shapes = new Map()
function cached(map, key, make) {
  if (!map.has(key)) map.set(key, make())
  return map.get(key)
}
export function mat(color, shine = 35) {
  if (color?.isMaterial) return color
  return cached(materials, color + '-' + shine, () => {
    const metal = [brass, gold].includes(color)
    const m = new T.MeshPhongMaterial({
      color,
      shininess: metal ? 56 : shine,
      specular: metal ? 0xffdfa3 : 0x393c39,
    })
    m.userData.keep = true
    return m
  })
}
export function place(parent, obj, x = 0, y = 0, z = 0) {
  obj.position.set(x, y, z)
  parent.add(obj)
  return obj
}
export function group(parent, ...xyz) {
  return place(parent, new T.Group(), ...xyz)
}
export function mesh(parent, g, m, ...xyz) {
  const o = new T.Mesh(g, mat(m))
  o.castShadow = o.receiveShadow = true
  return place(parent, o, ...xyz)
}
export function shape(key, fn) {
  return cached(shapes, key, () => {
    const g = fn()
    g.userData.keep = true
    return g
  })
}
export function box(parent, x, y, z, w, h, d, m, r = 0) {
  if (r > 0)
    return mesh(
      parent,
      shape([w, h, d, r].join(), () => new RoundedBoxGeometry(w, h, d, 2, r)),
      m,
      x,
      y,
      z,
    )
  const o = mesh(
    parent,
    shape('cube', () => new T.BoxGeometry()),
    m,
    x,
    y,
    z,
  )
  o.scale.set(w, h, d)
  return o
}
export function cyl(parent, x, y, z, r, h, m, n = 32) {
  const o = mesh(
    parent,
    shape('c' + n, () => new T.CylinderGeometry(1, 1, 1, n)),
    m,
    x,
    y,
    z,
  )
  o.scale.set(r, h, r)
  return o
}
export function ball(parent, x, y, z, r, m) {
  const o = mesh(
    parent,
    shape('ball', () => new T.SphereGeometry(1, 18, 12)),
    m,
    x,
    y,
    z,
  )
  o.scale.setScalar(r)
  return o
}
export function rod(parent, a, b, r, m, n = 10) {
  const dir = V(...b).sub(V(...a)),
    center = V(...a).addScaledVector(dir, 0.5)
  const o = cyl(parent, ...center.toArray(), r, dir.length(), m, n)
  o.quaternion.setFromUnitVectors(V(0, 1, 0), dir.normalize())
  return o
}
export function ring(parent, x, y, z, r, wire, m) {
  return mesh(
    parent,
    shape('ring' + r + ',' + wire, () => new T.TorusGeometry(r, wire, 8, 48)),
    m,
    x,
    y,
    z,
  )
}
export function texture(w, h, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  draw(ctx, w, h)
  const t = new T.CanvasTexture(canvas)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 4
  return t
}
export function print(parent, x, y, z, w, h, str, color = '#fff6d7', font = 'bold', bg = '') {
  const map = texture(Math.round((112 * w) / h), 112, (ctx, W, H) => {
    if (bg) {
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, W, H)
    }
    ctx.fillStyle = color
    ctx.font =
      font === 'type'
        ? '74px Print,monospace'
        : font === 'mono'
          ? 'bold 78px monospace'
          : 'bold 73px Georgia, "Noto Sans CJK SC", sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(str, W / 2, H * 0.51, W * 0.96)
  })
  const o = mesh(
    parent,
    shape('rect', () => new T.PlaneGeometry()),
    new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
    x,
    y,
    z,
  )
  o.scale.set(w, h, 1)
  o.castShadow = o.receiveShadow = false
  return o
}
export function action(o, fn, name) {
  o.userData.act = fn
  o.userData.hint = name
  return o
}
export function shade(parent, x, y, z, w, d, alpha = 0.34) {
  const tex = texture(128, 128, (ctx) => {
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, '#321907')
    g.addColorStop(0.52, '#3219079a')
    g.addColorStop(1, '#32190700')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 128, 128)
  })
  const o = mesh(
    parent,
    shape('rect', () => new T.PlaneGeometry()),
    new T.MeshBasicMaterial({ map: tex, transparent: true, opacity: alpha, depthWrite: false }),
    x,
    y,
    z,
  )
  o.castShadow = o.receiveShadow = false
  o.scale.set(w, d, 1)
  o.rotation.x = -PI / 2
  return o
}
export function release(root) {
  root.traverse((o) => {
    if (o.geometry && !o.geometry.userData.keep) o.geometry.dispose()
    if (o.material && !o.material.userData.keep) {
      o.material.map?.dispose()
      o.material.dispose()
    }
  })
  root.removeFromParent()
}
const canvas = document.createElement('canvas')
canvas.setAttribute('aria-label', '立体模型，拖动可旋转，双击恢复视角')
canvas.setAttribute('tabindex', '0')
const context = canvas.getContext('webgl2', { alpha: true, antialias: true, preserveDrawingBuffer: true })
const renderer = context
  ? new T.WebGLRenderer({ canvas, context, alpha: true, antialias: true, preserveDrawingBuffer: true })
  : software(canvas)
const ext = context?.getExtension('WEBGL_debug_renderer_info')
const low = !context || /swiftshader|llvmpipe/i.test(ext ? context.getParameter(ext.UNMASKED_RENDERER_WEBGL) : '')
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(26, 1, 0.2, 80)
const hemi = new T.HemisphereLight(0xfff8ea, 0xffe7cb, 1.52)
const key = new T.DirectionalLight(0xfff2d8, 2.32)
key.position.set(-5, 11, 7)
key.castShadow = true
Object.assign(key.shadow.camera, { left: -6, right: 6, bottom: -6, top: 6, near: 0.1, far: 30 })
key.shadow.mapSize.set(768, 768)
key.shadow.normalBias = 0.018
key.shadow.bias = -0.0002
const fill = new T.DirectionalLight(0xdff1ff, 1.35)
fill.position.set(4, 6, -8)
scene.add(hemi, key, fill)
if (context) {
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = low ? T.BasicShadowMap : T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false
  const floor = new T.Mesh(
    new T.PlaneGeometry(40, 40),
    new T.ShadowMaterial({ color: 0x502e10, opacity: 0.175, transparent: true, depthWrite: false }),
  )
  floor.material.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying vec4 projected;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        '#include <project_vertex>\nprojected=gl_Position;',
      )
    shader.fragmentShader =
      'varying vec4 projected;\n' +
      shader.fragmentShader.replace(
        '#include <tonemapping_fragment>',
        `
   vec2 edge=abs(projected.xy/projected.w);
   gl_FragColor.a *= 1.-smoothstep(.70, .99, max(edge.x,edge.y));
  `,
      )
  }
  floor.rotation.x = -PI / 2
  floor.receiveShadow = true
  scene.add(floor)
}
const model = group(scene),
  ray = new T.Raycaster(),
  motion = window.matchMedia('(prefers-reduced-motion: reduce)')
let app = null,
  current = -1,
  root,
  drag,
  over,
  tilt,
  yaw,
  zoom,
  goal,
  dirty = true,
  start = 0,
  paused = motion.matches,
  clock = 0,
  last = 0,
  epoch = 0
let prompt, holder, choose
const view = () => ({ yaw: app.yaw ?? 0.23, tilt: app.tilt ?? 0.38, zoom: 1 })
function size() {
  if (!holder || !holder.clientWidth) return
  const w = holder.clientWidth,
    h = holder.clientHeight
  const density = !context
    ? Math.min(1.65, 795 / w)
    : low
      ? Math.min(1.18, 605 / w)
      : Math.min(window.devicePixelRatio * 1.25, 2, 1050 / Math.max(w, h))
  renderer.setSize(Math.round(w * density), Math.round(h * density), false)
  camera.aspect = w / h
  camera.updateProjectionMatrix()
  dirty = true
}
const resize = new ResizeObserver(size)
function pick(e) {
  // Invert the perspective of the page before casting into the model.
  const [tl, tr, bl, br] = [...holder.querySelectorAll('.limit')].map((el) => el.getBoundingClientRect())
  const y = (e.clientY - tl.top) / (bl.top - tl.top)
  const left = tl.left + (bl.left - tl.left) * y
  const width = tr.left + (br.left - tr.left) * y - left
  const pos = { x: ((e.clientX - left) / width) * 2 - 1, y: 1 - (2 * y * (br.left - bl.left)) / width }
  ray.setFromCamera(pos, camera)
  const hits = ray.intersectObject(model, true)
  for (const hit of hits) {
    let o = hit.object
    if (!o.visible || (o.material?.transparent && o.material.opacity < 0.05)) continue
    while (o && o !== model) {
      if (o.userData.act) return o
      o = o.parent
    }
    if (!hit.object.material.transparent) break
  }
}
function hover(o) {
  over = o
  canvas.style.cursor = o ? 'pointer' : 'grab'
  if (prompt) prompt.textContent = o?.userData.hint || app?.hint || ''
  dirty = true
}
canvas.onpointerdown = (e) => {
  if (drag || e.button !== 0) return
  canvas.setPointerCapture(e.pointerId)
  drag = { x: e.clientX, y: e.clientY, id: e.pointerId, yaw, tilt, hit: pick(e) }
  goal.yaw = yaw
  goal.tilt = tilt
  canvas.style.cursor = 'grabbing'
}
canvas.onpointermove = (e) => {
  if (drag) {
    if (e.pointerId !== drag.id) return
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y
    if (Math.hypot(dx, dy) > 4) drag.moved = true
    if (drag.moved) {
      goal.yaw = drag.yaw - (dx * 5.5) / canvas.clientWidth
      goal.tilt = clamp(drag.tilt + (dy * 3.2) / canvas.clientHeight, 0.11, 1.43)
      dirty = true
    }
  } else if (e.pointerType !== 'touch') {
    const hit = pick(e)
    if (hit !== over) hover(hit)
  }
}
canvas.onpointerup = (e) => {
  if (e.pointerId !== drag?.id) return
  const o = drag.hit,
    tap = !drag.moved
  drag = null
  hover(null)
  if (tap && o) {
    o.userData.act()
    shadow()
    dirty = true
  }
}
canvas.onpointercancel = () => {
  drag = null
  hover(null)
}
canvas.onpointerleave = () => {
  if (!drag) hover(null)
}
canvas.ondblclick = () => reset()
canvas.onkeydown = (e) => {
  if (e.key.startsWith('Arrow')) {
    e.preventDefault()
    e.stopPropagation()
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') goal.yaw += e.key === 'ArrowLeft' ? 0.26 : -0.26
    else goal.tilt = clamp(goal.tilt + (e.key === 'ArrowUp' ? 0.12 : -0.12), 0.11, 1.43)
    dirty = true
  } else if (e.key === 'Home') reset()
}
function reset() {
  goal = view()
  goal.yaw += Math.round((yaw - goal.yaw) / TAU) * TAU
  dirty = true
}
function updateButtons() {
  const button = holder.querySelector('.motion')
  button.title = paused ? '播放动画' : '暂停动画'
  button.setAttribute('aria-label', button.title)
  button.innerHTML = paused
    ? '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M6 3 21 12 6 21Z"/></svg>'
    : '<svg viewBox="0 0 24 24"><path stroke="currentColor" stroke-width="4" d="M8 4v16m8-16v16"/></svg>'
}
function mount(el, n, state, callback) {
  if (root) release(root)
  choose = callback
  resize.disconnect()
  drag = null
  holder = el
  current = n
  root = group(model)
  el.className = 'stage rotatable'
  el.removeAttribute('aria-label')
  el.innerHTML =
    '<div class="stage-tools"><button class="motion"></button><button class="center" title="恢复视角" aria-label="恢复视角"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10"/></svg></button></div><div class="stage-tip"></div>'
  for (let i = 0; i < 4; i++) {
    const pin = document.createElement('span')
    pin.className = 'limit'
    pin.style.cssText =
      'position:absolute;pointer-events:none;left:' + (i % 2) * 100 + '%;top:' + (i > 1 ? 100 : 0) + '%'
    el.append(pin)
  }
  el.prepend(canvas)
  prompt = el.querySelector('.stage-tip')
  el.querySelector('.motion').onclick = () => {
    paused = !paused
    dirty = true
    updateButtons()
  }
  el.querySelector('.center').onclick = reset
  updateButtons()
  app = (n === 0 ? writer : labs[n - 1])(root, callback)
  goal = view()
  ;({ yaw, tilt, zoom } = goal)
  hover(null)
  epoch = clock
  start = clock
  app.update(state, true)
  size()
  resize.observe(el)
  shadow()
  dirty = true
  draw(0)
}
function shadow() {
  if (context) renderer.shadowMap.needsUpdate = true
}
function update(state) {
  start = clock
  app.update(state, false)
  hover(null)
  shadow()
  dirty = true
}
function draw(dt) {
  const k = paused ? 1 : 1 - Math.exp(-dt * (drag ? 44 : 12))
  tilt += (goal.tilt - tilt) * k
  yaw += (goal.yaw - yaw) * k
  zoom += (goal.zoom - zoom) * k
  const settled = paused || clock - epoch > 1.2
  const pop = paused ? 1 : ease((clock - epoch) / 0.84)
  canvas.style.opacity = String(0.23 + 0.77 * ease(pop * 2.8))
  model.scale.y = 0.015 + 0.985 * pop + 0.055 * sin(pop * PI)
  const t = tilt,
    az = yaw
  const height = app.height ?? 2.3
  const d = ((app.dist ?? 19) / zoom) * Math.max(1, 1 / camera.aspect)
  camera.position.set(sin(az) * cos(t) * d, height + sin(t) * d, cos(az) * cos(t) * d)
  camera.lookAt(0, height, 0)
  app.frame?.(Math.max(0, clock - epoch), paused ? 10 : clock - start, over, paused, dt)
  if (!settled || clock - start < 1.35 || (!low && (current === 0 || current === 2))) shadow()
  renderer.render(scene, camera)
  dirty = false
}
function loop(now) {
  requestAnimationFrame(loop)
  if (!app || document.hidden || document.querySelector('dialog[open]')) {
    last = now
    return
  }
  const dt = Math.min((now - last) / 1000, 0.24)
  if (!dirty && (paused || dt < 1 / 65)) return
  last = now
  if (!paused) clock += dt
  draw(dt)
}
requestAnimationFrame(loop)
window.studio = {
  mount,
  update,
  reset,
  canvas,
  select: (index) => choose(index),
  resume() {
    paused = false
    updateButtons()
  },
  rise(delay) {
    epoch = clock + delay
    dirty = true
  },
  backend: context ? 'WebGL 2' : 'CPU',
  get chapter() {
    return current
  },
}
