// Decorative WebGL2 sky for the Knowledge constellation. It draws a nebula tinted by
// subject family, parallax star layers and soft glows behind the SVG map, which keeps
// every label, link and status. Nothing here is required: without WebGL2, with forced
// colours or more contrast, or after a lost context, the SVG sky remains in place.
// The shader runs on demand after camera, size or filter changes, never in a loop.
// Software rasterisers and pathologically slow devices also fall back to the SVG sky.

export const familyTints = { models: '#9fdac8', code: '#f2c698', theory: '#cdc0f0', systems: '#a8c9eb' }
export const maxGlows = 32

const glowSize = { course: [34, .95], unit: [25, .8], planned: [15, .38] }

export const vertexShader = `#version 300 es
void main() {
  vec2 corner = vec2(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0);
  gl_Position = vec4(corner, 0.0, 1.0);
}`

export const fragmentShader = `#version 300 es
precision highp float;
uniform vec2 uResolution;
uniform vec2 uOrigin;
uniform float uWorldPerPixel;
uniform float uPixelRatio;
uniform vec2 uPan;
uniform int uGlowCount;
uniform vec4 uGlow[${maxGlows}];
uniform vec3 uGlowTint[${maxGlows}];
uniform vec4 uCluster[4];
uniform vec3 uClusterTint[4];
uniform vec4 uSun;
out vec4 outColor;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) {
  float value = 0.0, amplitude = 0.5;
  mat2 turn = mat2(0.8, -0.6, 0.6, 0.8);
  for (int i = 0; i < 5; i++) { value += amplitude * noise(p); p = turn * p * 2.03 + 17.0; amplitude *= 0.5; }
  return value;
}
vec3 stars(vec2 point, float cell, float density, float seed) {
  vec2 id = floor(point / cell), local = fract(point / cell);
  if (hash(id + seed) > density) return vec3(0.0);
  vec2 centre = 0.15 + 0.7 * vec2(hash(id + seed + 7.1), hash(id + seed + 3.7));
  float distance = length((local - centre) * cell);
  float size = mix(0.55, 1.6, pow(hash(id + seed + 1.3), 7.0)) * uPixelRatio;
  float light = smoothstep(size, 0.0, distance) + 0.22 * exp(-distance * distance / (size * size * 10.0));
  vec3 tint = mix(vec3(0.74, 0.84, 1.0), vec3(1.0, 0.9, 0.76), hash(id + seed + 5.3));
  return tint * light * mix(0.3, 1.0, hash(id + seed + 9.7));
}
void main() {
  vec2 pixel = vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y);
  vec2 world = uOrigin + pixel * uWorldPerPixel;
  vec2 uv = pixel / uResolution;
  vec3 colour = mix(vec3(0.047, 0.08, 0.122), vec3(0.03, 0.052, 0.082), uv.y);

  float broad = fbm(world * 0.0042 + vec2(3.1, 7.7));
  float fine = fbm(world * 0.011 + broad * 2.4);
  vec3 tint = vec3(0.0);
  for (int i = 0; i < 4; i++) {
    vec2 offset = (world - uCluster[i].xy) / uCluster[i].z;
    tint += uClusterTint[i] * exp(-dot(offset, offset)) * uCluster[i].w;
  }
  float cloud = smoothstep(0.38, 0.88, fine) * smoothstep(0.25, 0.8, broad);
  float lane = smoothstep(0.45, 0.75, fbm(world * 0.02 + vec2(broad * 3.0, 1.3)));
  colour += tint * (0.03 + 0.15 * cloud) * (0.75 + 0.25 * lane);
  colour += vec3(0.07, 0.1, 0.19) * cloud * 0.22;

  vec2 css = pixel / uPixelRatio;
  for (int layer = 0; layer < 3; layer++) {
    float depth = float(layer);
    vec2 point = (css + uPan * (0.16 + 0.2 * depth)) * uPixelRatio;
    colour += stars(point, (30.0 + 20.0 * depth) * uPixelRatio, 0.5 - 0.11 * depth, depth * 31.0) * (0.5 + 0.22 * depth);
  }

  for (int i = 0; i < ${maxGlows}; i++) {
    if (i >= uGlowCount) break;
    vec2 offset = (world - uGlow[i].xy) / uGlow[i].z;
    colour += uGlowTint[i] * exp(-dot(offset, offset)) * uGlow[i].w * 0.17;
  }
  if (uSun.w > 0.0) {
    vec2 offset = world - uSun.xy;
    float distance = length(offset);
    float rays = 0.6 + 0.4 * noise(vec2(atan(offset.y, offset.x) * 7.0, distance * 0.015));
    float corona = exp(-distance / (uSun.z * 0.3)) * 0.5 + exp(-distance * distance / (uSun.z * uSun.z)) * 0.2;
    colour += vec3(1.0, 0.78, 0.5) * corona * rays * uSun.w;
  }

  vec2 edge = uv - 0.5;
  colour *= 1.0 - 0.55 * dot(edge, edge);
  colour += (hash(pixel + 0.5) - 0.5) / 255.0;
  outColor = vec4(colour, 1.0);
}`

export const uniformNames = ['uResolution', 'uOrigin', 'uWorldPerPixel', 'uPixelRatio', 'uPan', 'uGlowCount', 'uGlow', 'uGlowTint', 'uCluster', 'uClusterTint', 'uSun']

export function rgb(hex) {
  const value = Number.parseInt(hex.slice(1), 16)
  return [(value >> 16 & 255) / 255, (value >> 8 & 255) / 255, (value & 255) / 255]
}

// Pure description of what glows, derived from the same graph and selection as the SVG.
export function skyScene(graph, { selected, here, shown = new Set(graph.nodes.map(node => node.id)), focusing = false, adjacent = new Set(), sun } = {}) {
  const glows = graph.nodes.filter(node => shown.has(node.id)).slice(0, maxGlows).map(node => {
    const [radius, strength] = glowSize[node.kind] ?? glowSize.planned
    const emphasis = node.id === selected ? 1.7 : node.id === here ? 1.25 : focusing && !adjacent.has(node.id) ? .45 : 1
    return { x: node.x, y: node.y, radius: radius * (node.id === selected ? 1.25 : 1), strength: strength * emphasis, tint: rgb(familyTints[node.family] ?? '#c0cad7') }
  })
  const clusters = Object.keys(familyTints).map(family => {
    const members = graph.nodes.filter(node => node.family === family)
    if (!members.length) return { x: 0, y: 0, radius: 1, strength: 0, tint: [0, 0, 0] }
    const x = members.reduce((sum, node) => sum + node.x, 0) / members.length
    const y = members.reduce((sum, node) => sum + node.y, 0) / members.length
    const radius = 95 + Math.max(...members.map(node => Math.hypot(node.x - x, node.y - y)))
    return { x, y, radius, strength: .9, tint: rgb(familyTints[family]) }
  })
  return { glows, clusters, sun: sun && shown.has(sun.id) ? { x: sun.x, y: sun.y, radius: 64, strength: sun.id === selected ? .95 : .5 } : null }
}

function compile(gl, type, source) {
  const shader = gl.createShader(type)
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null
}

// Software renderers draw this shader at a few frames per second, so they keep the SVG sky.
export const softwareRenderer = /swiftshader|llvmpipe|softpipe|software|basic render/i
export const slowPaint = 40

export function skyAvailable(view) {
  return Boolean(view?.WebGL2RenderingContext) && !view.matchMedia?.('(forced-colors: active), (prefers-contrast: more)').matches
}

// Returns null whenever the decorative layer cannot run; the caller keeps the SVG sky.
export function createSky(canvas, svg) {
  const view = canvas?.ownerDocument?.defaultView
  if (!skyAvailable(view)) return null
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' })
  if (!gl) return null
  const details = gl.getExtension('WEBGL_debug_renderer_info')
  if (softwareRenderer.test(String(gl.getParameter(details ? details.UNMASKED_RENDERER_WEBGL : gl.RENDERER)))) {
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return null
  }
  const vertex = compile(gl, gl.VERTEX_SHADER, vertexShader), fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentShader)
  const program = gl.createProgram()
  if (!vertex || !fragment) return null
  gl.attachShader(program, vertex)
  gl.attachShader(program, fragment)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  const location = Object.fromEntries(uniformNames.map(name => [name, gl.getUniformLocation(program, name)]))
  const emptyVertices = gl.createVertexArray()
  let scene = { glows: [], clusters: [], sun: null }
  let frame = 0, lost = false, painted = 0, slow = 0

  function paint() {
    frame = 0
    if (lost || !canvas.isConnected) return
    const box = canvas.getBoundingClientRect()
    const matrix = svg.getScreenCTM()
    if (!box.width || !box.height || !matrix?.a) return
    const ratio = Math.min(2, view.devicePixelRatio || 1)
    const width = Math.round(box.width * ratio), height = Math.round(box.height * ratio)
    if (canvas.width !== width || canvas.height !== height) Object.assign(canvas, { width, height })
    gl.viewport(0, 0, width, height)
    gl.useProgram(program)
    gl.bindVertexArray(emptyVertices)
    const origin = [(box.left - matrix.e) / matrix.a, (box.top - matrix.f) / matrix.d]
    const glows = new Float32Array(maxGlows * 4), tints = new Float32Array(maxGlows * 3)
    scene.glows.forEach((glow, i) => {
      glows.set([glow.x, glow.y, glow.radius, glow.strength], i * 4)
      tints.set(glow.tint, i * 3)
    })
    const clusters = new Float32Array(16), clusterTints = new Float32Array(12)
    scene.clusters.slice(0, 4).forEach((cluster, i) => {
      clusters.set([cluster.x, cluster.y, cluster.radius, cluster.strength], i * 4)
      clusterTints.set(cluster.tint, i * 3)
    })
    const centre = [origin[0] + box.width / 2 / matrix.a, origin[1] + box.height / 2 / matrix.d]
    gl.uniform2f(location.uResolution, width, height)
    gl.uniform2f(location.uOrigin, origin[0], origin[1])
    gl.uniform1f(location.uWorldPerPixel, 1 / (matrix.a * ratio))
    gl.uniform1f(location.uPixelRatio, ratio)
    gl.uniform2f(location.uPan, centre[0], centre[1])
    gl.uniform1i(location.uGlowCount, scene.glows.length)
    gl.uniform4fv(location.uGlow, glows)
    gl.uniform3fv(location.uGlowTint, tints)
    gl.uniform4fv(location.uCluster, clusters)
    gl.uniform3fv(location.uClusterTint, clusterTints)
    const sun = scene.sun
    gl.uniform4f(location.uSun, sun?.x ?? 0, sun?.y ?? 0, sun?.radius ?? 1, sun?.strength ?? 0)
    // After the first paint has compiled the shader, time two complete paints once. If both are slow, give up.
    const timed = ++painted === 2 || painted === 3
    const started = view.performance.now()
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    if (!timed) return
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4))
    if (view.performance.now() - started > slowPaint && ++slow === 2) {
      dispose()
      canvas.dispatchEvent(new view.CustomEvent('skyunavailable', { bubbles: true }))
    }
  }
  const draw = () => { if (!frame && !lost) frame = view.requestAnimationFrame(paint) }
  const resize = new view.ResizeObserver(() => canvas.isConnected ? draw() : dispose())
  resize.observe(canvas)
  function dispose() {
    resize.disconnect()
    if (frame) view.cancelAnimationFrame(frame)
    frame = 0
    if (!lost) gl.getExtension('WEBGL_lose_context')?.loseContext()
    lost = true
  }
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault()
    lost = true
    canvas.dispatchEvent(new view.CustomEvent('skyunavailable', { bubbles: true }))
  })
  return {
    update(next) { scene = next; draw() },
    draw,
    paint,
    dispose
  }
}
