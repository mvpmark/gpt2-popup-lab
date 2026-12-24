const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)]
const pad = (n) => String(n).padStart(2, '0')
const paths = {
  play: 'M6 3L21 12 6 21Z',
  stop: 'M6 6H18V18H6Z',
  zoom: 'M15.5 15.5 21 21M10 6.5V13.5M6.5 10H13.5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
  out: 'M15.5 15.5 21 21M6.5 10H13.5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
  list: 'M8 5h13M8 12h13M8 19h13M3 5h.6M3 12h.6M3 19h.6',
  left: 'M15 5l-7 7 7 7',
  right: 'M9 5l7 7-7 7',
  sound: 'M11 4 5.5 9H2v6h3.5l5.5 5zM15 8q4 4 0 8M18 4q8 8 0 16',
  mute: 'M11 4 5.5 9H2v6h3.5l5.5 5zM16 9l6 6m0-6-6 6',
  expand: 'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
  shrink: 'M9 4v5H4m11-5v5h5m0 6h-5v5m-6 0v-5H4',
  reset: 'M3 4v6h6M3.4 10a8.5 8.5 0 1 1 1.4 7',
  tap: 'M9 13V6a1.6 1.6 0 1 1 3.2 0v5l2-.2 5 2.2q1 .5.8 2l-.9 5q-.3 1.8-2 1.8H11q-1 0-2-1.2l-5-6q-1-2.5 1.8-2.4L9 14.5M5 7a5.6 5.6 0 1 1 11.2 0',
  quiz: 'M8 19h8M10 22h4M9 16c0-3-4-4-4-8a7 7 0 1 1 14 0c0 4-4 5-4 8z',
  check: 'm4 12 5 5L20 6',
  x: 'M5 5l14 14M5 19 19 5',
  arrow: 'M3 12h17m-6-6 6 6-6 6',
}
function icon(k) {
  return '<svg class="ico" aria-hidden="true" viewBox="0 0 24 24"><path d="' + paths[k] + '"/></svg>'
}
$$('[data-icon]').forEach((el) => (el.outerHTML = icon(el.dataset.icon)))
function binding() {
  const layers = Array.from({ length: 9 }, (_, i) => {
    const x = 7 + i * 0.94,
      y = 12 - i * 1.15,
      b = 582 - i * 1.5
    return (
      '<path transform="translate(' +
      x +
      ' ' +
      y +
      ') scale(' +
      (500 - x) / 500 +
      ' ' +
      b / 592 +
      ')" d="M1 13 Q1 9 7 8C151 6 402 -11 500 13L500 592C426 565 226 588 6 585Q0 585 0 580Z" stroke="#816844" stroke-opacity=".46" stroke-width=".75" fill="' +
      (i === 8 ? 'url(#ivory)' : i % 2 ? '#e1d2b1' : '#fff7dd') +
      '"/>'
    )
  }).join('')
  $('.binding').innerHTML = `<svg viewBox="0 0 1000 592" preserveAspectRatio="none">
 <defs>
 <linearGradient id="ivory"><stop stop-color="#eee4cc"/><stop offset=".011" stop-color="#fff9e9"/><stop offset=".18" stop-color="#fffbee"/><stop offset=".72" stop-color="#fcf6e7"/><stop offset=".856" stop-color="#fff9ed"/><stop offset=".921" stop-color="#f6efdf"/><stop offset=".97" stop-color="#e9deca"/><stop offset=".994" stop-color="#c6b99f"/><stop offset="1" stop-color="#9c8a70"/></linearGradient>
 <linearGradient id="cover" x2="0" y2="1"><stop stop-color="#367a71"/><stop offset=".04" stop-color="#164b46"/><stop offset=".96" stop-color="#174843"/><stop offset="1" stop-color="#0a302f"/></linearGradient>
 <g id="half"><path d="M500 17Q470 9 420 8L11 9Q1 9 1 20V578Q1 588 10 588H460Q480 588 500 592" fill="url(#cover)" stroke="#103432" stroke-width="2"/>
 <path d="M2 20V576Q2 585 10 585H465" fill="none" stroke="#59857b" stroke-width="1.5"/>${layers}</g></defs>
 <use href="#half"/><use href="#half" transform="translate(1000 0) scale(-1 1)"/>
 </svg>`
}
binding()
const get = (k) => {
  try {
    return localStorage.getItem('gptbook-' + k)
  } catch {}
}
const save = (k, v) => {
  try {
    localStorage.setItem('gptbook-' + k, v)
  } catch {}
}
let audio,
  sound = get('sound') !== 'off'
function play(kind) {
  if (!sound || !window.AudioContext) return
  audio ??= new AudioContext()
  audio.resume()
  const t = audio.currentTime,
    d = kind === 'page' ? 0.36 : 0.085
  const b = audio.createBuffer(1, Math.ceil(audio.sampleRate * d), audio.sampleRate),
    samples = b.getChannelData(0)
  for (let i = 0; i < samples.length; i++) {
    const x = i / samples.length
    samples[i] =
      (Math.random() * 2 - 1) *
      (kind === 'page' ? Math.sin(x * Math.PI) ** 2 * 0.125 : Math.exp(-6 * x) * 0.27)
  }
  const src = audio.createBufferSource(),
    filter = audio.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.value = kind === 'page' ? 1150 : 2300
  src.buffer = b
  src.connect(filter).connect(audio.destination)
  src.start(t)
  if (kind === 'key') {
    const osc = audio.createOscillator(),
      g = audio.createGain()
    osc.frequency.value = 390
    osc.frequency.exponentialRampToValueAtTime(100, t + 0.04)
    g.gain.setValueAtTime(0.06, t)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09)
    osc.connect(g).connect(audio.destination)
    osc.start()
    osc.stop(t + 0.1)
  }
}
function tool(id, label, key) {
  const el = $(id)
  el.title = label
  el.setAttribute('aria-label', label)
  el.innerHTML = icon(key)
}
function soundUI() {
  tool('#sound', sound ? '关闭音效' : '开启音效', sound ? 'sound' : 'mute')
}
soundUI()
$('#sound').onclick = () => {
  sound = !sound
  save('sound', sound ? 'on' : 'off')
  soundUI()
  play('key')
}
function fullUI() {
  const full = document.fullscreenElement || document.body.classList.contains('focus')
  tool(
    '#fullscreen',
    full ? '退出全屏' : document.fullscreenEnabled ? '全屏阅读' : '专注阅读',
    full ? 'shrink' : 'expand',
  )
}
fullUI()
document.onfullscreenchange = fullUI
$('#fullscreen').onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else if (document.fullscreenEnabled && !document.body.classList.contains('focus'))
      await document.documentElement.requestFullscreen()
    else document.body.classList.toggle('focus')
  } catch {
    document.body.classList.toggle('focus')
  }
  fullUI()
}
let chapter = 0,
  done = new Set((get('done') || '').split(',').filter(Boolean).map(Number))
const mobile = matchMedia('(max-width:1024px) and (orientation:portrait), (max-width:600px)')
const underline =
  '<svg viewBox="0 0 200 12" preserveAspectRatio="none"><path d="M2 8Q76 -1 198 5Q122 3 36 9L4 10Z" fill="#d26336"/><path d="M13 10Q104 2 184 7" stroke="#da6835" fill="none"/></svg>'
function openPage(n, initial = false) {
  if (n < 0 || n >= lessons.length || (!initial && n === chapter)) return
  endIntro()
  stopDemo()
  window.desk?.focus(false)
  const forward = n > chapter
  let leaf, hold
  $$('.flying,.stationary').forEach((el) => el.remove())
  if (!initial) {
    play('page')
    if (!mobile.matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      leaf = document.createElement('div')
      leaf.className = 'flying' + (forward ? '' : ' back')
      leaf.inert = true
      leaf.setAttribute('aria-hidden', 'true')
      leaf.appendChild(copyPage(forward))
      hold = copyPage(!forward)
      hold.classList.add('stationary')
      hold.inert = true
      hold.setAttribute('aria-hidden', 'true')
      $('.spread').append(hold)
      setTimeout(() => hold.remove(), 398)
      setTimeout(() => leaf.remove(), 850)
    }
    window.scrollTo(0, 0)
  }
  chapter = n
  if (!initial && location.protocol !== 'file:') {
    const url = new URL(location.href)
    url.searchParams.set('chapter', n + 1)
    history.replaceState(null, '', url)
  }
  const [theme, title, p, q, fig] = lessons[n]
  const [start, focus, end = ''] = title.split('|')
  $('#chapter').innerHTML =
    `<div class="kicker">第 ${pad(n + 1)} 章<span>${theme}</span></div><h1>${start}<em>${focus}${underline}</em>${end}</h1><p>${p}</p><p>${q}</p>`
  $('#caption').innerHTML = '<b>图 ' + (n + 1) + '.1</b>' + fig
  $('#leftNumber').textContent = pad(n * 2 + 1)
  $('#rightNumber').textContent = pad(n * 2 + 2)
  $('#prev').disabled = n === 0
  $('#current').innerHTML = '<b>' + pad(n + 1) + '</b><span>' + title.replaceAll('|', '') + '</span>'
  $('#next').title = $('#next').ariaLabel = n === 9 ? '读完了' : '下一章'
  document.title = title.replaceAll('|', '') + ' · 纸上 GPT-2'
  $('#controls').innerHTML =
    `<div class="lab-head"><b>${icon('tap')}${lessons[n][5]}</b><button class="reset">${icon('reset')}重置</button></div><div id="experiment"></div><button class="quiz"></button>`
  updateQuiz()
  $('.quiz').onclick = quiz
  $('.reset').onclick = () => {
    stopDemo()
    play('key')
    experiment()
  }
  experiment()
  if (leaf) {
    studio.rise(0.78)
    leaf.appendChild(copyPage(!forward))
    window.desk.turn(leaf, forward)
  }
}
function copyPage(right) {
  const page = $(right ? '.spread > .right' : '.spread > .left').cloneNode(true)
  const image = page.querySelector('canvas')
  if (image) {
    const target = image.getContext('2d')
    target.drawImage(studio.print(), 0, 0)
  }
  page.querySelectorAll('[id]').forEach((el) => {
    el.classList.add('clone-' + el.id)
    el.removeAttribute('id')
  })
  return page
}
function updateQuiz() {
  const ok = done.has(chapter)
  $('.quiz').innerHTML = icon(ok ? 'check' : 'quiz') + (ok ? '已通过自测' : '随堂自测') + icon('right')
}
$('#prev').onclick = () => openPage(chapter - 1)
$('#next').onclick = () => (chapter === 9 ? finish() : openPage(chapter + 1))
function experiment() {
  const c = $('#experiment'),
    art = $('#illustration')
  art.innerHTML = ''
  c.innerHTML = ''
  if (!chapter) typewriter(c, art)
  else diagram(c, art)
  art.setAttribute('role', 'group')
  if (chapter) art.setAttribute('aria-label', lessons[chapter][4])
  const demo = $('#watch')
  demo.className = 'demo'
  demo.innerHTML =
    '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M6 3 21 12 6 21Z"/></svg><span>演示</span>'
  demo.title = '自动演示本章实验'
  demo.onclick = () => (demoTimer ? stopDemo() : startDemo())
  demo.setAttribute('aria-label', demo.title)
}
function typewriter(c, art) {
  let picked = -1
  let words = [],
    options = [
      ['mat', 'floor', 'chair'],
      [62, 25, 13],
    ]
  c.innerHTML = '<div class="choices"></div><small class="note">此处使用示例概率</small>'
  const next = {
    mat: [
      ['and', 'by', 'near'],
      [52, 30, 18],
    ],
    floor: [
      ['by', 'and', 'near'],
      [55, 35, 10],
    ],
    chair: [
      ['near', 'by', 'and'],
      [51, 32, 17],
    ],
    and: [
      ['slept', 'purred', 'yawned'],
      [48, 33, 19],
    ],
    by: [
      ['the', 'a', 'my'],
      [68, 20, 12],
    ],
    near: [
      ['a', 'the', 'my'],
      [44, 38, 18],
    ],
    the: [
      ['fire', 'door', 'window'],
      [58, 30, 12],
    ],
    a: [
      ['window', 'tree', 'lamp'],
      [48, 27, 25],
    ],
    my: [
      ['desk', 'bed', 'feet'],
      [41, 33, 26],
    ],
  }
  function pick(i) {
    if (i === -1 || !options) {
      $('.reset').click()
      return
    }
    if (i === 3) {
      const r = Math.random() * 100
      i = r < options[1][0] ? 0 : r < 100 - options[1][2] ? 1 : 2
    }
    play('key')
    picked = i
    const w = options[0][i]
    words.push(w)
    options = next[w]
    redraw()
  }
  function redraw() {
    const ended = !options
    const state = { words, options, last: picked }
    if (!art.querySelector('canvas')) studio.mount(art, 0, state, pick)
    else studio.update(state)
    art.setAttribute('aria-label', 'The cat sat on the ' + words.join(' ') + (ended ? '.' : '…'))
    if (ended) {
      $('.choices').innerHTML =
        '<div class="complete"><strong>一句话写完了！</strong><p>你选出的每一个词都变成了新的上下文。这就是自回归生成。</p><button class="primary">再写一次 ' +
        icon('reset') +
        '</button></div>'
      $('.complete button').onclick = () => $('.reset').click()
      return
    }
    $('.choices').innerHTML = options[0]
      .map(
        (w, i) =>
          `<button class="choice"><span class="word">${w}</span><span class="track"><i style="width:${options[1][i]}%"></i></span><span class="percent">${options[1][i]}%</span>${icon('right')}</button>`,
      )
      .join('')
    $$('.choice').forEach(
      (b, i) =>
        (b.onclick = (e) => {
          pick(i)
          if (e.detail === 0 && !demoTimer) $('#experiment button').focus()
        }),
    )
  }
  redraw()
}
const modal = $('dialog'),
  panel = $('#panel')
function show(title, html) {
  panel.innerHTML = '<h2 id="dialogTitle">' + title + '</h2>' + html
  if (!modal.open) modal.showModal()
  modal.scrollTop = 0
  $('#close').focus({ preventScroll: true })
}
$('#close').onclick = () => modal.close()
modal.onclick = (e) => {
  if (e.target !== modal) return
  const r = modal.getBoundingClientRect()
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) modal.close()
}
function contents() {
  show(
    '目录',
    lessons
      .map(
        (l, i) =>
          `<button class="entry ${i === chapter ? 'on' : ''}"><b>${pad(i + 1)}</b><span>${l[1].replaceAll('|', '')}</span><small>${done.has(i) ? icon('check') : ''}${l[0]}</small></button>`,
      )
      .join('') +
      `<div class="dialog-foot"><small>已通过 ${done.size} / 10 章自测</small><button class="link">关于本书与来源</button></div>`,
  )
  $$('.entry').forEach(
    (el, i) =>
      (el.onclick = () => {
        modal.close()
        openPage(i)
      }),
  )
  $('.link').onclick = about
}
$('#contents').onclick = $('#current').onclick = contents
function about() {
  show(
    '关于本书',
    `<p>这本互动读本根据 Jay Alammar 的 <a href="https://jalammar.github.io/illustrated-gpt2/" target="_blank" rel="noopener">The Illustrated GPT-2</a> 进行中文改写，重新组织为十章，配有新绘图示、实验和自测。</p><p>书本交互参考 <a href="https://iamtechartist.com/every-joule/" target="_blank" rel="noopener">Techartist 的 Every Joule</a> 和 <a href="https://github.com/iamtechartist/every-joule-lesson1" target="_blank" rel="noopener">第一课</a>。本书图文改编沿用 <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh-hans" target="_blank" rel="noopener">CC BY-NC-SA 4.0</a> 许可。</p><p>演示使用简化的词片段、向量和概率，没有加载 GPT-2 权重。中文例句按语义分组，实际分词可能更细。</p><p>拖动空白书页可环视整本书，滚轮翻页。拖动模型可绕它观察，双击或点方块图标复位。拖动「平面 — 立体」纸签可收起或展开插图。点“演示”可观看分步操作。用左右方向键翻页，聚焦模型后可用方向键旋转。自测进度仅保存在本机浏览器。</p><button class="link">返回目录</button>`,
  )
  $('.link').onclick = contents
}
function quiz() {
  const [q, answers, correct, why] = lessons[chapter][6]
  show(
    '随堂自测',
    `<small>第 ${pad(chapter + 1)} 章　${lessons[chapter][0]}</small><p>${q}</p>` +
      answers.map((v) => '<button class="answer">' + v + '</button>').join('') +
      '<div aria-live="polite" id="feedback"></div>',
  )
  $$('.answer').forEach(
    (btn, i) =>
      (btn.onclick = () => {
        if (i !== correct) {
          btn.classList.add('wrong')
          $('#feedback').innerHTML = '<p>再想一想，换一个答案试试。</p>'
          return
        }
        $$('.answer').forEach((b) => (b.onclick = null))
        btn.classList.add('correct')
        done.add(chapter)
        save('done', [...done].join(','))
        updateQuiz()
        play('key')
        $('#feedback').innerHTML =
          '<p><strong>答对了！</strong>' +
          why +
          '</p><button class="primary">继续阅读 ' +
          icon('arrow') +
          '</button>'
        $('#feedback button').onclick = () => {
          modal.close()
          $('#next').click()
        }
      }),
  )
}
function finish() {
  show(
    '读到这里，轮到你了',
    `<p>从打字机上的一个空格，到解码器里的数十层计算，GPT-2 每次都在回答同一个问题。接下来，哪个片段最有可能出现？</p><p>你已通过 <strong>${done.size} / 10</strong> 章自测。</p><button class="primary">从头再读 ${icon('reset')}</button><div class="dialog-foot"><button class="link">查看目录</button><button class="link">关于本书与来源</button></div>`,
  )
  $('#panel .primary').onclick = () => {
    modal.close()
    openPage(0)
  }
  $$('.link')[0].onclick = contents
  $$('.link')[1].onclick = about
}
document.addEventListener('keydown', (e) => {
  if (modal.open || e.altKey || e.ctrlKey || e.metaKey || e.target.tagName === 'INPUT') return
  if (e.key === 'ArrowLeft') $('#prev').click()
  if (e.key === 'ArrowRight') $('#next').click()
  if (e.key === 'Escape' && document.body.classList.contains('focus')) $('#fullscreen').click()
})
let finger
$('main').addEventListener(
  'touchstart',
  (e) => (finger = e.target.closest('input,.rotatable') || e.touches.length > 1 ? null : e.touches[0]),
  { passive: true },
)
$('main').addEventListener('touchend', (e) => {
  if (!mobile.matches || !finger) return
  const dx = e.changedTouches[0].clientX - finger.clientX,
    dy = e.changedTouches[0].clientY - finger.clientY
  if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 2) $(dx > 0 ? '#prev' : '#next').click()
  finger = null
})

function diagram(c, art) {
  let pos = chapter === 3 ? 2 : 0,
    mode = 0

  const buttons = [
    [],
    ['cat ①', 'and', 'cat ②'],
    ['Small', 'Medium', 'Large', 'XL'],
    ['GPT-2', 'BERT'],
    ['1　投影', '2　算权重', '3　求和'],
    ['头 A', '头 B', '头 C'],
    ['输入', '展开', '投影', '相加'],
    [],
    [],
    ['翻译', '摘要', '音乐'],
  ][chapter]
  c.innerHTML =
    '<div class="chips">' +
    buttons.map((t) => '<button class="chip">' + t + '</button>').join('') +
    '</div><div class="detail" aria-live="polite"></div>'
  const detail = $('.detail')
  $$('.chip').forEach(
    (el, i) =>
      (el.onclick = () => {
        play('key')
        if (chapter === 3) mode = i
        else pos = i
        draw()
      }),
  )
  if (chapter === 7) {
    c.querySelector('.chips').outerHTML =
      '<label class="slider"><b>k = <output>3</output></b><input aria-label="Top-k" type="range" min="1" max="5" value="3"></label><button class="primary">抽取一个词 ' +
      icon('arrow') +
      '</button>'
    pos = 3
    $('#experiment input').oninput = (e) => {
      pos = Number(e.target.value)
      $('output').value = pos
      mode = 0
      draw()
    }
    $('#experiment button').onclick = () => {
      let r = Math.random() * scores.slice(0, pos).reduce((a, b) => a + b, 0)
      mode = 1
      while (mode < pos && r >= scores[mode - 1]) {
        r -= scores[mode - 1]
        mode++
      }
      play('key')
      draw()
    }
  }
  if (chapter === 8) {
    $('.chips').innerHTML = '<button class="primary"></button>'
    $('.chips button').onclick = () => {
      pos = (pos + 1) % 5
      play('key')
      draw()
    }
  }
  const scores = [48, 26, 14, 8, 4]
  function draw() {
    $$('#experiment .chip').forEach((b, i) =>
      b.setAttribute('aria-pressed', i === (chapter === 3 ? mode : pos)),
    )
    let txt = '',
      i = pos
    const words = ['The', 'cat', 'sat', 'on', 'it']
    const weights = [
      [68, 5, 17, 10],
      [17, 13, 45, 25],
      [9, 7, 14, 70],
    ][i]
    switch (chapter) {
      case 1: {
        txt =
          '位置 ' +
          (i + 1) +
          ' 的词片段为 <strong>' +
          ['cat', 'and', 'cat'][i] +
          '</strong>。' +
          (i === 1 ? '换了一个词，查到的词嵌入也变了。' : '两次 cat 的词嵌入相同，位置嵌入随所在位置改变。')
        break
      }
      case 2: {
        txt =
          '每层有 <strong>' +
          [12, 16, 20, 25][i] +
          ' 个注意力头</strong>，向量宽度为 ' +
          [768, 1024, 1280, 1600][i] +
          '。这四个版本的上下文窗口都是 1,024 个 token。'
        break
      }
      case 3: {
        txt =
          '位于第 ' +
          (i + 1) +
          ' 格的 <strong>' +
          words[i] +
          '</strong> 能读取 ' +
          (mode ? 5 : i + 1) +
          ' 个词。' +
          (mode ? '左右两侧都可见。' : i === 4 ? '这是最后一个位置。' : '右边的词不会参与这一步计算。')
        break
      }
      case 4: {
        txt = [
          '每个位置的输入向量分别乘以三个学得的矩阵，得到 Q、K 和 V。',
          '查询与各个键做点积，除以键维度的平方根。施加掩码后，用 softmax 换算成权重。',
          '小猫对应的值向量占 65%。将图中四个值向量分别乘以各自的权重，再逐项相加。',
        ][i]
        break
      }
      case 5: {
        txt =
          '示例中，' +
          buttons[i] +
          ' 分给“' +
          ['小猫', '牛奶', '它'][i] +
          '”的权重最大。实际的关注模式由模型在训练中学得。'
        break
      }
      case 6: {
        txt = [
          '进入前馈子层前先做层归一化，同时保留原输入供最后相加。',
          '第一层从 768 维展开到 3,072 维，再用 GELU 对每一维进行非线性变换。',
          '第二层将 3,072 维投影回 768 维。图中每条竖线代表 192 个维度。',
          '将前馈网络的结果加回原输入。这条绕过子层的路径就是残差连接。',
        ][i]
        break
      }
      case 7: {
        const words = ['mat', 'floor', 'chair', 'rug', 'bed']
        txt = mode
          ? '抽到了 <strong>' + words[mode - 1] + '</strong>。可以再次抽取，比较结果。'
          : '保留前 ' + i + ' 个候选，其余候选的概率变为零。'
        break
      }
      case 8: {
        $('.chips button').innerHTML =
          (i === 4 ? '重新生成' : '生成下一个片段') + icon(i === 4 ? 'reset' : 'arrow')
        txt = '这一步为 1 个新位置计算键和值，复用 ' + i + ' 个旧位置的缓存。'
        break
      }
      case 9: {
        txt = [
          '让模型读到英语和分隔符后，接着生成对应的中文译文。',
          '用正文和摘要组成训练样例，让模型学会写出简短的概括。',
          '将乐曲表示成一连串符号，学习哪些音符适合接在前一段旋律之后。',
        ][i]
        break
      }
    }
    detail.innerHTML = txt
    function select(j) {
      if (chapter === 3) {
        pos = j
        play('key')
        draw()
      } else if (chapter === 7) {
        if (j < 0) $('#experiment button').click()
        else {
          $('#experiment input').value = j + 1
          $('#experiment input').dispatchEvent(new Event('input'))
          play('key')
        }
      } else if (chapter === 8) $('.chips button').click()
      else $$('#experiment .chip')[j].click()
    }
    const state = { pos, mode, scores, weights }
    if (!art.querySelector('canvas')) studio.mount(art, chapter, state, select)
    else studio.update(state)
  }
  draw()
}
let introTimer, demoTimer
function endIntro() {
  clearTimeout(introTimer)
  $('.spread').classList.remove('opening')
  $('.case')?.remove()
}
function intro() {
  endIntro()
  window.desk?.focus(false)
  studio.rise(mobile.matches ? 0.24 : 1.7)
  if (mobile.matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const book = $('.spread')
  const cover = $('#hardcover').content.firstElementChild.cloneNode(true)
  cover.append(copyPage(false))
  cover.inert = true
  book.append(cover)
  book.classList.add('opening')
  window.desk?.reveal(1680)
  introTimer = setTimeout(endIntro, 2100)
}
$('.brand').onclick = () => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    studio.reset()
    return
  }
  if (mobile.matches) {
    studio.rise(0)
    studio.reset()
    return
  }
  play('page')
  intro()
}
function stopDemo() {
  clearTimeout(demoTimer)
  if (demoTimer) {
    studio.reset()
    window.desk?.focus(false)
  }
  demoTimer = null
  const btn = $('#watch')
  if (btn) {
    btn.classList.remove('on')
    btn.title = btn.ariaLabel = '自动演示本章实验'
    btn.innerHTML =
      '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M6 3 21 12 6 21Z"/></svg><span>演示</span>'
  }
}
function startDemo() {
  if (!chapter && $('.complete')) experiment()
  const btn = $('#watch')
  studio.resume()
  studio.lift(1)
  window.desk?.focus(true, true)
  studio.reset()
  btn.classList.add('on')
  btn.title = btn.ariaLabel = '停止演示'
  btn.innerHTML =
    '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M5 5h14v14H5Z"/></svg><span>停止</span>'
  const plans = [
    [0, 0, 1, 0],
    [1, 2, 0],
    [1, 2, 3, 0],
    [0, 2, 4, 1],
    [0, 1, 2],
    [1, 2, 0],
    [0, 1, 2, 3],
    [1, 3, 5, 2],
    [1, 2, 3, 4],
    [1, 2, 0],
  ]
  let i = 0
  const advance = () => {
    if (modal.open) {
      demoTimer = setTimeout(advance, 400)
      return
    }
    if (i >= plans[chapter].length || (!chapter && $('.complete'))) {
      stopDemo()
      return
    }
    const n = plans[chapter][i++]
    studio.shot(i)
    if (chapter === 7) {
      $('#experiment input').value = n
      $('#experiment input').dispatchEvent(new Event('input'))
      $('#experiment button').click()
    } else if (chapter === 8) $('#experiment button').click()
    else if (chapter === 3) studio.select(n)
    else if (chapter === 0) $('#experiment .choice:nth-child(' + (n + 1) + ')').click()
    else $$('#experiment .chip')[n].click()
    demoTimer = setTimeout(advance, chapter === 0 ? 1550 : 1850)
  }
  demoTimer = setTimeout(advance, 900)
}
document.addEventListener(
  'pointerdown',
  (e) => {
    if (!e.target.closest('.demo') && demoTimer) stopDemo()
    if ($('.case') && !e.target.closest('.brand')) {
      endIntro()
      studio.rise(0)
    }
  },
  true,
)
const requested = Number(new URLSearchParams(location.search).get('chapter'))
const first = Number.isInteger(requested) && requested > 0 && requested <= lessons.length ? requested - 1 : 0
openPage(first, true)
if (!first) intro()
