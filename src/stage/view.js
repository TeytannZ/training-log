// Drawing with WebGL. One view makes every picture in the app.
import { D, ad, cr, dot, nm, su } from './math.js'
import { each, swell } from './muscles.js'
import { balM, boxM, cylM } from './shapes.js'
import { IX } from './surface.js'

export const LT = `vec3 lit(vec3 c,vec3 N,vec3 W){vec3 n=normalize(N),v=normalize(E-W);float d=dot(n,L)*.5+.5,h=n.y*.5+.5;vec3 k=c*(mix(.30,1.10,d*d)*vec3(1.,.985,.96)+h*vec3(.10,.12,.17));float r=pow(1.-max(dot(n,v),0.),3.);return k+r*rim*vec3(.75,.85,1.);}`
export const VG = `attribute vec3 p,n,r;varying vec2 R;uniform mat4 V,O;uniform vec3 L;uniform float sh,tp;varying vec3 N,W;void main(){R=r.xy;vec3 q=p;q.xz*=mix(1.,tp,p.y+.5);vec4 w=O*vec4(q,1.);N=O[0].xyz/dot(O[0],O[0])*n.x+O[1].xyz/dot(O[1],O[1])*n.y+O[2].xyz/dot(O[2],O[2])*n.z;if(sh>.5){w.xyz-=L*(w.y/L.y);w.y=.002;}W=w.xyz;gl_Position=V*vec4(w.xyz,1.);}`
export const FG = `precision highp float;varying vec3 N,W;varying vec2 R;uniform sampler2D sk;uniform vec3 L,E,col;uniform float rim,sh,al,em,tx;${LT}void main(){if(sh>.5){gl_FragColor=vec4(0.,0.,0.,al);return;}vec3 c=col;float e=em;if(tx>.5){vec4 k=texture2D(sk,R);c=mix(c,k.rgb,k.a);e=.16*k.a;}gl_FragColor=vec4(mix(lit(c,N,W),c*1.10,e),al);}`
export const mul = (a, b) => {
  const o = new Float32Array(16)
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++) {
      let s = 0
      for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]
      o[c * 4 + r] = s
    }
  return o
}
export const persp = (f, a, n, z) => {
  const t = 1 / Math.tan((f * D) / 2)
  return new Float32Array([t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (z + n) / (n - z), -1, 0, 0, (2 * z * n) / (n - z), 0])
}
export const look = (e, t) => {
  const z = nm(su(e, t)),
    x = nm(cr([0, 1, 0], z)),
    y = cr(z, x)
  return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1])
}

export class View {
  constructor(cv) {
    this.cv = cv
    const g = (this.g = cv.getContext('webgl', { antialias: true, alpha: true, stencil: true, premultipliedAlpha: false }))
    if (!g) throw Error('no webgl')
    const pr = (v, f) => {
      const p = g.createProgram()
      for (const [t, s] of [
        [g.VERTEX_SHADER, v],
        [g.FRAGMENT_SHADER, f],
      ]) {
        const h = g.createShader(t)
        g.shaderSource(h, s)
        g.compileShader(h)
        if (!g.getShaderParameter(h, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(h))
        g.attachShader(p, h)
      }
      ;['p', 'n', 'r'].forEach((a, i) => g.bindAttribLocation(p, i, a))
      g.linkProgram(p)
      const u = {}
      for (let i = 0; i < g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i++) {
        const k = g.getActiveUniform(p, i).name
        u[k.replace('[0]', '')] = g.getUniformLocation(p, k)
      }
      return { p, u }
    }
    this.Q = pr(VG, FG)
    const bf = (d, t = g.ARRAY_BUFFER) => {
      const b = g.createBuffer()
      g.bindBuffer(t, b)
      g.bufferData(t, d, g.STATIC_DRAW)
      return b
    }
    this.sh = {}
    for (const [k, m] of [
      ['b', boxM()],
      ['c', cylM()],
      ['s', balM()],
    ])
      this.sh[k] = [bf(new Float32Array(m[0])), bf(new Float32Array(m[1])), m[0].length / 3]
    this.dy = [0, 1, 2].map(() => bf(new Float32Array(3)))
    this.ix = {}
    this.bf = bf
    this.th = { rim: 0.25, al: 0.13 }
    // size in pixels, and where the light comes from (degrees). null follows the camera
    this.wh = [0, 0]
    this.lz = 0
    swell()
    const t = (this.tx = g.createTexture())
    g.bindTexture(g.TEXTURE_2D, t)
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE)
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE)
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR)
    const s = (this.sk = document.createElement('canvas'))
    s.width = 2048
    s.height = 1024
    this.sc = s.getContext('2d')
  }
  // paint the muscles once, then the picture stays on the stand. ht: [name, colour] of the working ones. The others are not shown
  skin(ht) {
    const key = JSON.stringify(ht)
    if (key === this.key) return
    this.key = key
    const c = this.sc,
      g = this.g,
      on = {}
    ht.forEach(([n, v, h]) => (on[n] = [v, h]))
    c.setTransform(1, 0, 0, 1, 0, 0)
    c.clearRect(0, 0, 2048, 1024)
    c.scale(2, 2)
    c.lineJoin = 'round'
    const css = (v, a = 1) => `rgba(${v.map((x) => Math.round(x * 255))},${a})`
    each(c, (m) => {
      if (!on[m]) return
      const [v, h] = on[m]
      c.fillStyle = css(v)
      c.fill()
      // steadying muscles are striped, so they are told apart without colour too
      if (h) {
        c.save()
        c.clip()
        c.lineWidth = 3.2
        c.strokeStyle = css(v.map((x) => x * 0.7))
        c.beginPath()
        for (let i = -512; i < 1024; i += 9) {
          c.moveTo(i, 0)
          c.lineTo(i + 512, 512)
        }
        c.stroke()
        c.restore()
      }
    })
    each(c, (m) => {
      if (on[m]) {
        c.lineWidth = 2.6
        c.strokeStyle = css(
          on[m][0].map((x) => x * 0.42),
          0.85,
        )
        c.stroke()
      }
    })
    g.bindTexture(g.TEXTURE_2D, this.tx)
    g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, this.sk)
    g.generateMipmap(g.TEXTURE_2D)
  }
  size() {
    if (this.wh) {
      const [w, h] = this.wh
      if (this.cv.width !== w || this.cv.height !== h) {
        this.cv.width = w
        this.cv.height = h
      }
      return
    }
    const r = Math.min(2, devicePixelRatio || 1),
      w = Math.round(this.cv.clientWidth * r),
      h = Math.round(this.cv.clientHeight * r)
    if (this.cv.width !== w || this.cv.height !== h) {
      this.cv.width = w
      this.cv.height = h
    }
  }
  project(p) {
    const v = this.VP,
      x = v[0] * p[0] + v[4] * p[1] + v[8] * p[2] + v[12],
      y = v[1] * p[0] + v[5] * p[1] + v[9] * p[2] + v[13],
      w = v[3] * p[0] + v[7] * p[1] + v[11] * p[2] + v[15]
    return [((x / w) * 0.5 + 0.5) * 100, (0.5 - (y / w) * 0.5) * 100]
  }
  draw(k, gear, cam) {
    this.size()
    this.k = k
    const g = this.g,
      { width: w, height: h } = this.cv,
      az0 = (this.lz == null ? cam[0] : this.lz) - 12,
      L = nm([0.72 * Math.sin(az0 * D), 1, 0.72 * Math.cos(az0 * D)])
    g.viewport(0, 0, w, h)
    g.clearColor(0, 0, 0, 0)
    g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT | g.STENCIL_BUFFER_BIT)
    const [az, el, di, tg, sf] = cam,
      e = ad(tg, [di * Math.sin(az * D) * Math.cos(el * D), di * Math.sin(el * D), di * Math.cos(az * D) * Math.cos(el * D)]),
      asp = w / h,
      fv = asp < 1 ? (2 * Math.atan(Math.tan(15 * D) / asp)) / D : 30
    {
      const p = persp(fv, asp, 0.1, 20)
      if (sf) {
        p[8] = -sf[0]
        p[9] = -sf[1]
      }
      this.VP = mul(p, look(e, tg))
    }
    this.eye = e
    const things = (sh) => {
      const { p, u } = this.Q
      g.useProgram(p)
      g.uniformMatrix4fv(u.V, false, this.VP)
      g.uniform3fv(u.L, L)
      g.uniform3fv(u.E, e)
      g.uniform1f(u.sh, sh)
      g.uniform1f(u.rim, this.th.rim * 0.5)
      g.uniform1f(u.al, sh ? this.th.al : 1)
      for (const o of gear) {
        const own = o.m === 'd',
          m = own ? this.dy : this.sh[o.m]
        for (let i = 0; i < 2 + own; i++) {
          g.bindBuffer(g.ARRAY_BUFFER, m[i])
          if (own) g.bufferData(g.ARRAY_BUFFER, [o.p, o.N, o.r][i], g.DYNAMIC_DRAW)
          g.enableVertexAttribArray(i)
          g.vertexAttribPointer(i, 3, g.FLOAT, false, 0, 0)
        }
        if (!own) {
          g.disableVertexAttribArray(2)
          g.vertexAttrib3f(2, 0, 0, 0)
        }
        g.uniformMatrix4fv(u.O, false, o.M)
        g.uniform3fv(u.col, o.col)
        g.uniform1f(u.em, o.em || 0)
        g.uniform1f(u.tp, o.tp || 1)
        g.uniform1f(u.tx, own && !sh ? 1 : 0)
        if (own && !sh) this.skin(o.ht)
        if (own) {
          const I = (this.ix[o.key] ||= this.bf(IX[o.key], g.ELEMENT_ARRAY_BUFFER))
          g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, I)
          g.drawElements(g.TRIANGLES, IX[o.key].length, g.UNSIGNED_SHORT, 0)
        } else g.drawArrays(g.TRIANGLES, 0, m[2])
      }
    }
    g.enable(g.DEPTH_TEST)
    g.enable(g.BLEND)
    g.blendFuncSeparate(g.SRC_ALPHA, g.ONE_MINUS_SRC_ALPHA, g.ONE, g.ONE_MINUS_SRC_ALPHA)
    g.enable(g.STENCIL_TEST)
    g.stencilFunc(g.EQUAL, 0, 255)
    g.stencilOp(g.KEEP, g.KEEP, g.INCR)
    g.depthMask(false)
    things(1)
    g.depthMask(true)
    g.disable(g.STENCIL_TEST)
    things(0)
  }
}
