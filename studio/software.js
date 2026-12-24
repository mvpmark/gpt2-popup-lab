import * as T from 'three'
// No WebGL: rasterize the same projected triangles, with a z-buffer and affine UVs.
// The meshes are small in screen space; cache the canvas textures between renders.
export function software(canvas) {
  const out = canvas.getContext('2d', { alpha: true })
  const textures = new WeakMap(),
    colors = new WeakMap()
  let w, h, image, depth, pixels
  const pv = new T.Matrix4(),
    mvp = new T.Matrix4(),
    normal = new T.Matrix3()
  let data = new Float32Array(0)
  const key = new T.Vector3(-5, 11, 7).normalize(),
    rim = new T.Vector3(4, 6, -8).normalize()
  function draw(o) {
    if (!o.isMesh) return
    const { position: p, normal: n, uv } = o.geometry.attributes,
      m = o.material
    const map = m.map
    let tex = null,
      tw,
      th
    if (map) {
      if (textures.get(map)?.version !== map.version) {
        const c = map.image
        textures.set(map, {
          version: map.version,
          data: c.getContext('2d').getImageData(0, 0, c.width, c.height).data,
        })
      }
      tex = textures.get(map).data
      tw = map.image.width - 1
      th = map.image.height - 1
    }
    if (!colors.has(m)) {
      const v = m.color.clone().convertLinearToSRGB()
      colors.set(m, [v.r * 255, v.g * 255, v.b * 255])
    }
    const [red, green, blue] = colors.get(m)
    mvp.multiplyMatrices(pv, o.matrixWorld)
    normal.getNormalMatrix(o.matrixWorld)
    const a = mvp.elements,
      b = normal.elements
    if (data.length < p.count * 4) data = new Float32Array(p.count * 4)
    const v = data,
      co = p.array
    for (let i = 0, j = 0, k = 0; i < p.count; i++, j += 3, k += 4) {
      const x = co[j],
        y = co[j + 1],
        z = co[j + 2]
      const d = a[3] * x + a[7] * y + a[11] * z + a[15]
      v[k] = (1 + (a[0] * x + a[4] * y + a[8] * z + a[12]) / d) * w * 0.5
      v[k + 1] = (1 - (a[1] * x + a[5] * y + a[9] * z + a[13]) / d) * h * 0.5
      v[k + 2] = 1 / d
      if (m.isMeshBasicMaterial || !n) {
        v[k + 3] = 1
        continue
      }
      const nx = n.array[j],
        ny = n.array[j + 1],
        nz = n.array[j + 2]
      const tx = b[0] * nx + b[3] * ny + b[6] * nz,
        ty = b[1] * nx + b[4] * ny + b[7] * nz,
        tz = b[2] * nx + b[5] * ny + b[8] * nz
      const len = Math.sqrt(tx * tx + ty * ty + tz * tz) || 1
      v[k + 3] =
        0.644 +
        (0.478 * Math.max(0, tx * key.x + ty * key.y + tz * key.z)) / len +
        (0.293 * Math.max(0, tx * rim.x + ty * rim.y + tz * rim.z)) / len
    }
    const idx = o.geometry.index?.array,
      count = idx?.length || p.count
    for (let i = 0; i < count; i += 3) {
      const A = (idx ? idx[i] : i) * 4,
        B = (idx ? idx[i + 1] : i + 1) * 4,
        C = (idx ? idx[i + 2] : i + 2) * 4
      const ax = v[A],
        ay = v[A + 1],
        bx = v[B],
        by = v[B + 1],
        cx = v[C],
        cy = v[C + 1]
      const dx = bx - ax,
        dy = by - ay,
        ex = cx - ax,
        ey = cy - ay,
        det = dx * ey - dy * ex
      if ((m.side === 0 && det >= 0) || Math.abs(det) < 0.016) continue
      const loX = Math.max(0, Math.floor(Math.min(ax, bx, cx))),
        hiX = Math.min(w - 1, Math.ceil(Math.max(ax, bx, cx)))
      const loY = Math.max(0, Math.floor(Math.min(ay, by, cy))),
        hiY = Math.min(h - 1, Math.ceil(Math.max(ay, by, cy)))
      for (let y = loY; y <= hiY; y++)
        for (let x = loX; x <= hiX; x++) {
          const u = ((x + 0.5 - ax) * ey - (y + 0.5 - ay) * ex) / det
          if (u < 0 || u > 1) continue
          const f = ((y + 0.5 - ay) * dx - (x + 0.5 - ax) * dy) / det,
            l = 1 - u - f
          if (f < 0 || l < 0) continue
          const id = x + y * w,
            k = id * 4,
            z = l * v[A + 2] + u * v[B + 2] + f * v[C + 2]
          if (depth[id] >= z) continue
          if (tex) {
            const uv0 = uv.array,
              a = A / 2,
              b = B / 2,
              c = C / 2
            const tx = Math.round((l * uv0[a] + u * uv0[b] + f * uv0[c]) * tw)
            const ty = Math.round((1 - l * uv0[a + 1] - u * uv0[b + 1] - f * uv0[c + 1]) * th)
            const q = (tx + ty * (tw + 1)) * 4
            if (tex[q + 3] < 28) continue
            pixels[k] = tex[q]
            pixels[k + 1] = tex[q + 1]
            pixels[k + 2] = tex[q + 2]
            pixels[k + 3] = tex[q + 3] * m.opacity
          } else {
            const light = l * v[A + 3] + u * v[B + 3] + f * v[C + 3]
            pixels[k] = red * light
            pixels[k + 1] = green * light
            pixels[k + 2] = blue * light
            pixels[k + 3] = 255
          }
          depth[id] = z
        }
    }
  }
  return {
    setSize(width, height) {
      w = canvas.width = width
      h = canvas.height = height
      image = out.createImageData(w, h)
      pixels = image.data
      depth = new Float32Array(w * h)
    },
    render(scene, camera, raised = 1) {
      pixels.fill(0)
      depth.fill(0)
      scene.updateMatrixWorld()
      camera.updateMatrixWorld()
      pv.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
      scene.traverseVisible(draw)
      for (let i = w; i < depth.length - w; i++) {
        const z = depth[i],
          k = i * 4
        if (!z || pixels[k + 3] < 245) {
          pixels[k + 3] *= raised
          continue
        }
        const edge =
          Math.max(
            Math.abs(depth[i - 1] + depth[i + 1] - 2 * z),
            Math.abs(depth[i - w] + depth[i + w] - 2 * z),
          ) >
          0.17 * z * z
        const light = (pixels[k] + 2 * pixels[k + 1] + pixels[k + 2]) / 4
        const value = light < 42 ? 41 : Math.min(247, 143 + light * 0.6)
        for (let c = 0; c < 3; c++) {
          const base = pixels[k + c] * raised + (value - c * 6) * (1 - raised)
          pixels[k + c] = edge ? 31 + (base - 31) * 0.33 * raised : base
        }
      }
      out.putImageData(image, 0, 0)
    },
  }
}
