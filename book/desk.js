// The desk and the pop-up share one orbit. A second, local orbit turns just the model.
window.desk = (() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const paper = $('.spread')
  const clamp = (x, min, max) => Math.max(min, Math.min(max, x))
  let drag,
    frame,
    last,
    releaseAt = 0,
    yaw = 0,
    pitch = 0,
    focusScale = 1,
    targetScale = 1
  let revealStart = 0
  function reveal(delay) {
    if (reduced.matches || mobile.matches) return
    revealStart = performance.now() + delay
    repaint()
  }
  function paint(now) {
    frame = 0
    const dt = Math.min((now - (last || now - 16)) * 0.001, 0.24)
    last = now
    if (!drag && now >= releaseAt) {
      const damping = Math.exp(-4.3 * dt)
      yaw *= damping
      pitch *= damping
      if (Math.abs(yaw) + Math.abs(pitch) < 0.04) yaw = pitch = 0
    }
    focusScale += (targetScale - focusScale) * (reduced.matches ? 1 : 1 - Math.exp(-7 * dt))
    if (Math.abs(targetScale - focusScale) < 0.001) focusScale = targetScale
    const style = document.documentElement.style
    const phase = revealStart ? clamp((now - revealStart) / 2120, 0, 1) : 0
    const sweep = Math.sin(phase * Math.PI) ** 2
    if (phase === 1) revealStart = 0
    const offset = focusScale - 1 + 0.21 * sweep
    const pan = yaw - 5.3 * sweep,
      incline = pitch + 11 * sweep
    style.setProperty('--pan', pan + 'deg')
    style.setProperty('--incline', (reduced.matches ? 12 : 23 + incline) + 'deg')
    style.setProperty('--focus', offset + 1)
    style.setProperty('--center', -offset * 70 + '%')
    style.setProperty('--liftFocus', offset * 17 + '%')
    studio.orbit((pan * Math.PI) / 180, (incline * Math.PI) / 180)
    if (revealStart || (!drag && (yaw || pitch)) || focusScale !== targetScale) repaint()
  }
  function repaint() {
    if (!frame) frame = requestAnimationFrame(paint)
  }
  function focus(on, demo = false) {
    revealStart = 0
    if (mobile.matches) {
      if (on && demo)
        $('#illustration').scrollIntoView({
          block: 'center',
          behavior: reduced.matches ? 'instant' : 'smooth',
        })
      on = false
    }
    targetScale = on ? Math.min(demo ? 1.31 : 1.4, (innerHeight - 95) / (0.51 * paper.clientWidth)) : 1
    if (on) targetScale = Math.max(1.12, targetScale)
    tool('#zoom', on ? '还原全书' : '放大右页', on ? 'out' : 'zoom')
    $('#zoom').setAttribute('aria-pressed', on)
    repaint()
  }
  $('#zoom').onclick = () => focus(targetScale === 1)
  mobile.addEventListener('change', () => focus(false))
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.open) focus(false)
  })
  addEventListener('pointerdown', (e) => {
    if (revealStart) {
      revealStart = 0
      repaint()
    }
    if (
      mobile.matches ||
      modal.open ||
      e.button ||
      !e.isPrimary ||
      e.target.closest('dialog,nav,input,button,a') ||
      (e.target === studio.canvas && !e.onPaper)
    )
      return
    drag = { x: e.clientX, y: e.clientY, yaw, pitch, id: e.pointerId, t: e.timeStamp }
    paper.setPointerCapture(e.pointerId)
    document.body.classList.add('orbit')
  })
  addEventListener('pointermove', (e) => {
    if (e.pointerId !== drag?.id || reduced.matches) return
    yaw = clamp(drag.yaw - (e.clientX - drag.x) * 0.105, -21, 21)
    pitch = clamp(drag.pitch - (e.clientY - drag.y) * 0.125, -15, 17)
    repaint()
  })
  function finishDrag(e) {
    if (drag?.id !== e.pointerId) return
    document.body.classList.remove('orbit')
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y
    if (
      e.type === 'pointerup' &&
      e.pointerType === 'touch' &&
      e.timeStamp - drag.t < 350 &&
      Math.abs(dx) > Math.max(72, 2 * Math.abs(dy))
    ) {
      yaw = pitch = 0
      $(dx > 0 ? '#prev' : '#next').click()
    }
    drag = null
    releaseAt = performance.now() + 660
    repaint()
  }
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) addEventListener(type, finishDrag)
  let scroll = 0,
    expire = 0,
    blocked = 0
  addEventListener(
    'wheel',
    (e) => {
      if (mobile.matches || modal.open || e.ctrlKey || e.target.closest('input') || e.timeStamp < blocked)
        return
      if (e.timeStamp > expire) scroll = 0
      expire = e.timeStamp + 210
      scroll += (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * (e.deltaMode ? 32 : 1)
      if (Math.abs(scroll) >= 85) {
        $(scroll > 0 ? '#next' : '#prev').click()
        blocked = e.timeStamp + 940
        scroll = 0
      }
    },
    { passive: true },
  )
  const tab = $('#elevation')
  tab.oninput = () => studio.lift(+tab.value / 100, true)
  $('.flat').onclick = () => studio.lift(0)
  $('.raised').onclick = () => studio.lift(1)

  // Integrate the tangent angles of a travelling bend along the paper.
  // The front and back each keep their actual HTML at print resolution.
  function turn(leaf, forward) {
    const count = 12,
      sign = forward ? 1 : -1,
      width = paper.clientWidth / (2 * count)
    const pages = [...leaf.children]
    const strips = []
    leaf.replaceChildren()
    leaf.classList.add('curl')
    for (let i = 0; i < count; i++) {
      const strip = document.createElement('div')
      strip.className = 'strip'
      strip.style.width = width + 0.85 + 'px'
      for (let j = 0; j < 2; j++) {
        const face = document.createElement('div')
        face.className = 'face' + (j ? ' reverse' : '')
        const side = pages[j].cloneNode(true)
        const image = side.querySelector('canvas')
        if (image) {
          const which = forward !== !!j ? i : count - i - 1
          const source = pages[j].querySelector('canvas')
          // Only rasterize the sliver of the diagram intersecting this strip.
          image.width = Math.ceil(source.width / count) + 3
          image.height = source.height
          image.getContext('2d').drawImage(source, (-source.width * which) / count, 0)
          image.style.left = (which / count) * 100 + '%'
          image.style.width = (image.width / source.width) * 100 + '%'
        }
        side.style.width = count * width + 'px'
        side.style.left = -width * (forward !== !!j ? i : count - i - 1) + 'px'
        face.append(side)
        strip.append(face)
      }
      leaf.append(strip)
      strips.push([])
    }
    for (let k = 0; k <= 32; k++) {
      const t = (1 - Math.cos((k / 32) * Math.PI)) / 2
      let x = 0,
        z = 0
      for (let i = 0; i < count; i++) {
        const a = Math.PI * t + Math.sin(Math.PI * t) * (0.58 - (i / (count - 1)) * 1.16)
        const left = x - (forward ? 0 : width)
        strips[i].push({
          transform: 'translate3d(' + left + 'px,0,' + z + 'px) rotateY(' + -sign * a + 'rad)',
          filter: 'brightness(' + (1 - 0.135 * Math.sin(a) ** 2 - 0.065 * Math.sin(a * 2)) + ')',
        })
        x += sign * width * Math.cos(a)
        z += width * Math.sin(a)
      }
    }
    paper.append(leaf)
    ;[...leaf.children].forEach((strip, i) => {
      if (!forward) strip.style.transformOrigin = 'right center'
      strip.animate(strips[i], { duration: 780, fill: 'both' })
    })
  }
  if (paper.classList.contains('opening')) reveal(1680)
  return { turn, focus, reveal }
})()
