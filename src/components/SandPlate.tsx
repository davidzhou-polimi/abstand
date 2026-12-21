import { useEffect, useRef, useState } from 'react'
import styles from './SandPlate.module.css'

/* Piatto che si forma: i granelli partono sparsi, vibrano e in due secondi e mezzo si posano sul
   disegno del profilo, poi resta l'immagine ferma. I punti d'arrivo si leggono dall'immagine del
   piatto stesso, quindi vale per ogni profilo senza altri file. Il movimento lo calcola la scheda
   grafica (WebGL), così il telefono non fatica; alla fine il contesto si chiude.
   Senza WebGL o con «riduci movimento» il piatto è già formato. Si anima una volta per apertura. */
const GRAINS = 24000
const DURATION = 2600
const SETTLE = 0.8
const SAMPLE = 540
/* Il disco pieno occupa tutta l'immagine: raggio 1 nelle coordinate del disegno. */

const VERTEX = `
attribute vec2 target; attribute vec2 start; attribute vec3 seed;
uniform float t; uniform float size; varying float tone;
void main() {
  float d = seed.x * 0.28;
  float k = clamp((t - d) / (1.0 - 0.28), 0.0, 1.0);
  float e = 1.0 - pow(1.0 - k, 3.0);
  float a = (1.0 - e) * 0.018;
  vec2 shake = a * vec2(sin(t * 95.0 + seed.y * 40.0), cos(t * 83.0 + seed.z * 40.0));
  gl_Position = vec4(mix(start, target, e) + shake, 0.0, 1.0);
  gl_PointSize = size * (0.8 + 0.5 * seed.y);
  tone = 0.55 + 0.4 * seed.z;
}`
const FRAGMENT = `
precision mediump float; varying float tone; uniform float alpha;
void main() {
  float r = length(gl_PointCoord - 0.5) * 2.0;
  float a = tone * alpha * (1.0 - smoothstep(0.55, 1.0, r));
  gl_FragColor = vec4(vec3(0.992) * a, a);
}`

let shown = ''

function sample(img: HTMLImageElement) {
  const c = document.createElement('canvas')
  c.width = c.height = SAMPLE
  const ctx = c.getContext('2d', { willReadFrequently: true })
  if (!ctx) return null
  ctx.drawImage(img, 0, 0, SAMPLE, SAMPLE)
  const px = ctx.getImageData(0, 0, SAMPLE, SAMPLE).data
  const light = (i: number) => Math.max(0, px[i * 4] - 40) * (px[i * 4 + 3] / 255)
  let total = 0
  for (let i = 0; i < SAMPLE * SAMPLE; i++) total += light(i)
  if (!total) return null
  const data = new Float32Array(GRAINS * 7)
  let n = 0
  let sum = 0
  for (let i = 0; i < SAMPLE * SAMPLE && n < GRAINS; i++) {
    sum += (light(i) / total) * GRAINS
    while (n < sum && n < GRAINS) {
      const x = (((i % SAMPLE) + Math.random()) / SAMPLE) * 2 - 1
      const y = 1 - ((Math.floor(i / SAMPLE) + Math.random()) / SAMPLE) * 2
      /* Partenza: vicino al punto d'arrivo, ma abbastanza lontano da non far leggere il disegno. */
      let sx = 0
      let sy = 0
      do {
        const a = Math.random() * 2 * Math.PI
        const r = 0.55 * Math.sqrt(Math.random())
        sx = x + Math.cos(a) * r
        sy = y + Math.sin(a) * r
      } while (sx * sx + sy * sy > 0.96)
      data.set([x, y, sx, sy, Math.random(), Math.random(), Math.random()], n * 7)
      n++
    }
  }
  return data
}

function run(canvas: HTMLCanvasElement, img: HTMLImageElement, onSettle: () => void, onEnd: () => void) {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: false, powerPreference: 'low-power' })
  const data = gl && sample(img)
  if (!gl || !data) return null
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  canvas.width = canvas.height = Math.round(canvas.clientWidth * dpr)
  const program = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)
    if (!shader) return null
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)
  gl.viewport(0, 0, canvas.width, canvas.height)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
  for (const [name, length, offset] of [['target', 2, 0], ['start', 2, 2], ['seed', 3, 4]] as const) {
    const at = gl.getAttribLocation(program, name)
    gl.enableVertexAttribArray(at)
    gl.vertexAttribPointer(at, length, gl.FLOAT, false, 28, offset * 4)
  }
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  const time = gl.getUniformLocation(program, 't')
  const alpha = gl.getUniformLocation(program, 'alpha')
  gl.uniform1f(gl.getUniformLocation(program, 'size'), Math.max(1.6, (canvas.width / 1080) * 3.6))
  let raf = 0
  let begin = 0
  let settled = false
  const frame = (now: number) => {
    begin ||= now
    const t = Math.min(1, (now - begin) / DURATION)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.uniform1f(time, t)
    gl.uniform1f(alpha, Math.min(1, t * 8))
    gl.drawArrays(gl.POINTS, 0, GRAINS)
    if (t >= SETTLE && !settled) {
      settled = true
      onSettle()
    }
    if (t < 1) raf = requestAnimationFrame(frame)
    else onEnd()
  }
  raf = requestAnimationFrame(frame)
  return () => {
    cancelAnimationFrame(raf)
    gl.getExtension('WEBGL_lose_context')?.loseContext()
  }
}

export function SandPlate({ src }: { src: string }) {
  const image = useRef<HTMLImageElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [state, setState] = useState<'moving' | 'settling' | 'still'>(() =>
    shown === src || matchMedia('(prefers-reduced-motion: reduce)').matches ? 'still' : 'moving',
  )

  useEffect(() => {
    if (state !== 'moving') return
    let stop: (() => void) | null = null
    let gone = false
    const still = () => setState('still')
    image.current
      ?.decode()
      .then(() => {
        if (gone || !canvas.current || !image.current) return
        stop = run(canvas.current, image.current, () => setState('settling'), still)
        if (stop) shown = src
        else still()
      })
      .catch(still)
    return () => {
      gone = true
      /* Quando il piatto si posa l'animazione continua sotto l'immagine: si ferma solo uscendo. */
      if (!canvas.current?.isConnected) stop?.()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src])

  return (
    <>
      {state !== 'still' && <canvas ref={canvas} className={styles.canvas} aria-hidden="true" />}
      <img ref={image} src={src} alt="" className={state === 'moving' ? styles.hidden : styles.formed} />
    </>
  )
}
