import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

interface ThreeFujiSceneProps {
  theme: 'light' | 'dark'
  paused: boolean
  heroReady: boolean
  scrollProgressRef: React.MutableRefObject<number>
  onReady?: () => void
}

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

// Custom GLSL Fragment Shader:
// - Cover-fits 16:9 Shin-Hanga day & night textures with arrival dolly-in, 2.5D parallax & scroll depth
// - Animated Lake Kawaguchiko water ripples + interactive click shockwave refraction rings
// - Diagonal Day komorebi sunbeams & Night moonbeam shafts + drifting mountain mist + dusk blush
const FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uDayTex;
  uniform sampler2D uNightTex;
  uniform float uNight;
  uniform float uTime;
  uniform float uScroll;
  uniform float uReveal;
  uniform vec2 uMouse;
  uniform vec2 uResolution;
  uniform vec4 uRipples[4];
  varying vec2 vUv;

  vec2 coverUv(vec2 uv, vec2 screenRes, float texAspect) {
    float screenAspect = screenRes.x / max(1.0, screenRes.y);
    vec2 outUv = uv;
    if (screenAspect > texAspect) {
      float scale = texAspect / screenAspect;
      outUv.y = (uv.y - 0.5) * scale + 0.5;
    } else {
      float scale = screenAspect / texAspect;
      float maxOffset = max(0.0, 0.5 - 0.5 * scale);
      float anchorX = 0.5 + min(0.12, maxOffset);
      outUv.x = (uv.x - 0.5) * scale + anchorX;
    }
    return outUv;
  }

  void main() {
    vec2 uv = coverUv(vUv, uResolution, 16.0 / 9.0);
    float aspect = uResolution.x / max(1.0, uResolution.y);

    // Arrival camera dolly settle (1.14 -> 1.06) + scroll depth + 2.5D parallax
    float revealEase = 1.0 - pow(1.0 - clamp(uReveal, 0.0, 1.0), 3.0);
    float depthFactor = mix(0.018, 0.005, smoothstep(0.0, 0.78, uv.y));
    float zoom = mix(1.14, 1.06, revealEase) + uScroll * 0.10;
    vec2 centered = (uv - vec2(0.5, 0.5)) / zoom + vec2(0.5, 0.5);
    centered += uMouse * depthFactor;
    centered.y -= uScroll * 0.024;

    // Interactive click shockwave rings (refraction + luminous gold/silver crest)
    vec2 clickOffset = vec2(0.0);
    float clickGlow = 0.0;
    for (int i = 0; i < 4; i++) {
      vec4 rp = uRipples[i];
      if (rp.w > 0.01) {
        float age = uTime - rp.z;
        if (age >= 0.0 && age < 2.2) {
          vec2 delta = vUv - rp.xy;
          vec2 deltaAspect = vec2(delta.x * aspect, delta.y);
          float dist = length(deltaAspect);
          float radius = age * 0.46;
          float band = exp(-pow((dist - radius) * 20.0, 2.0));
          float fade = (1.0 - age / 2.2) * rp.w;
          vec2 dir = normalize(deltaAspect + vec2(0.0001));
          clickOffset += dir * band * fade * 0.011;
          clickGlow += band * fade * 0.24;
        }
      }
    }

    // Living Lake Kawaguchiko water ripples below shoreline (uv.y < 0.27)
    float waterMask = 1.0 - smoothstep(0.17, 0.28, centered.y);
    float wave1 = sin(centered.y * 92.0 - uTime * 2.25 + centered.x * 18.0);
    float wave2 = cos(centered.y * 148.0 + uTime * 1.55 - centered.x * 30.0);
    vec2 rippleOffset = vec2(
      (wave1 * 0.0031 + wave2 * 0.0015) * waterMask,
      wave1 * 0.0010 * waterMask
    );

    vec2 sampleUv = clamp(centered + rippleOffset + clickOffset, vec2(0.002), vec2(0.998));

    vec3 dayCol = texture2D(uDayTex, sampleUv).rgb;
    vec3 nightCol = texture2D(uNightTex, sampleUv).rgb;

    // Specular water glints along ripples + central reflection path
    float reflectionCol = exp(-pow((centered.x - 0.66) * 4.2, 2.0));
    float shimmer = smoothstep(0.55, 1.0, wave1 * 0.5 + 0.5) * waterMask * (0.09 + reflectionCol * 0.14);
    dayCol += vec3(1.0, 0.96, 0.86) * shimmer * 0.82;
    nightCol += vec3(0.76, 0.89, 1.0) * shimmer * 1.32;

    // Volumetric layered mountain mist drifting softly across Fuji's lower slopes
    float mistBand = smoothstep(0.19, 0.34, centered.y) * (1.0 - smoothstep(0.43, 0.60, centered.y));
    float mistWaveA = sin(centered.x * 4.8 - uTime * 0.28 + sin(centered.y * 7.5) * 0.7) * 0.5 + 0.5;
    float mistWaveB = cos(centered.x * 8.2 + uTime * 0.19 - centered.y * 5.8) * 0.5 + 0.5;
    float mistDensity = mistBand * (mistWaveA * 0.62 + mistWaveB * 0.38);

    // Diagonal drifting Day komorebi sunbeams & Night silver moonbeams
    float beamCoord = centered.x * 1.35 + centered.y * 0.72;
    float beamA = pow(max(0.0, sin(beamCoord * 5.5 - uTime * 0.22)), 6.0);
    float beamB = pow(max(0.0, sin(beamCoord * 9.0 + uTime * 0.14 + 1.4)), 8.0);
    float beamMask = smoothstep(0.24, 0.88, centered.y) * smoothstep(0.22, 0.86, centered.x);
    float rays = (beamA * 0.65 + beamB * 0.35) * beamMask;

    // Breathing celestial halo high over the mountain ridge
    float skyHalo = exp(-distance(centered, vec2(0.69, 0.77)) * 3.1) * (0.055 + 0.02 * sin(uTime * 0.62));
    dayCol = mix(dayCol, vec3(0.98, 0.95, 0.90), mistDensity * 0.17)
      + vec3(1.0, 0.94, 0.82) * (skyHalo + rays * 0.085);
    nightCol = mix(nightCol, vec3(0.15, 0.25, 0.44), mistDensity * 0.19)
      + vec3(0.68, 0.82, 1.0) * (skyHalo * 1.2 + rays * 0.068);

    vec3 col = mix(dayCol, nightCol, smoothstep(0.0, 1.0, uNight));

    // Luminous ring tint on interactive click shockwave
    vec3 ringTint = mix(vec3(0.96, 0.80, 0.64), vec3(0.74, 0.86, 1.0), uNight);
    col += ringTint * clickGlow;

    // Golden-vermilion twilight blush right at the Day <-> Night midpoint
    float dusk = sin(uNight * 3.14159265);
    float horizonGlow = smoothstep(0.15, 0.52, uv.y) * (1.0 - smoothstep(0.52, 0.92, uv.y));
    col += vec3(0.26, 0.10, 0.08) * dusk * horizonGlow * 0.9;

    // Arrival veil glow that softly clears as the hero settles in
    float arrivalVeil = (1.0 - revealEase) * 0.22;
    vec3 veilTint = mix(vec3(0.96, 0.93, 0.88), vec3(0.09, 0.16, 0.30), uNight);
    col = mix(col, veilTint, arrivalVeil);

    gl_FragColor = vec4(col, 1.0);
  }
`

function isInteractiveElement(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false
  return Boolean(
    target.closest('a, button, input, textarea, select, [role="button"], [role="dialog"], header'),
  )
}

export default function ThreeFujiScene({
  theme,
  paused,
  heroReady,
  scrollProgressRef,
  onReady,
}: ThreeFujiSceneProps) {
  const mountRef = useRef<HTMLDivElement>(null)
  const themeRef = useRef(theme)
  const pausedRef = useRef(paused)
  const heroReadyRef = useRef(heroReady)
  const onReadyRef = useRef(onReady)
  const [webglOk, setWebglOk] = useState(true)

  themeRef.current = theme
  pausedRef.current = paused
  heroReadyRef.current = heroReady
  onReadyRef.current = onReady

  useEffect(() => {
    const container = mountRef.current
    if (!container) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setWebglOk(false)
      return
    }

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      })
    } catch {
      setWebglOk(false)
      return
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    renderer.setPixelRatio(dpr)
    renderer.setSize(container.clientWidth, container.clientHeight)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    container.appendChild(renderer.domElement)

    // Pass 1: Full-screen ortho shader background
    const bgScene = new THREE.Scene()
    const bgCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)

    const loader = new THREE.TextureLoader()
    let loadedCount = 0
    const markLoaded = () => {
      loadedCount += 1
      if (loadedCount >= 2) {
        onReadyRef.current?.()
      }
    }

    const base = import.meta.env.BASE_URL
    const dayTex = loader.load(`${base}art/fuji-day.webp`, markLoaded)
    const nightTex = loader.load(`${base}art/fuji-night.webp`, markLoaded)
    dayTex.colorSpace = THREE.SRGBColorSpace
    nightTex.colorSpace = THREE.SRGBColorSpace
    dayTex.minFilter = THREE.LinearFilter
    nightTex.minFilter = THREE.LinearFilter

    const rippleUniforms = [
      new THREE.Vector4(0.5, 0.5, -10, 0),
      new THREE.Vector4(0.5, 0.5, -10, 0),
      new THREE.Vector4(0.5, 0.5, -10, 0),
      new THREE.Vector4(0.5, 0.5, -10, 0),
    ]
    let rippleIdx = 0

    const uniforms = {
      uDayTex: { value: dayTex },
      uNightTex: { value: nightTex },
      uNight: { value: themeRef.current === 'dark' ? 1.0 : 0.0 },
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uReveal: { value: heroReadyRef.current ? 0.0 : 0.0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uResolution: { value: new THREE.Vector2(container.clientWidth, container.clientHeight) },
      uRipples: { value: rippleUniforms },
    }

    const quadGeo = new THREE.PlaneGeometry(2, 2)
    const quadMat = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
      depthWrite: false,
      depthTest: false,
    })
    bgScene.add(new THREE.Mesh(quadGeo, quadMat))

    // Pass 2: True 3D perspective particle world
    const fxScene = new THREE.Scene()
    const fxCamera = new THREE.PerspectiveCamera(
      45,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.1,
      100,
    )
    fxCamera.position.set(0, 0, 16)

    // 320 multi-hue tumbling 3D sakura petals + rare warm gold kinpaku flakes
    const PETAL_COUNT = 320
    const petalShape = new THREE.Shape()
    petalShape.moveTo(0, -0.14)
    petalShape.bezierCurveTo(0.11, -0.05, 0.10, 0.07, 0.025, 0.14)
    petalShape.lineTo(0, 0.10)
    petalShape.lineTo(-0.025, 0.14)
    petalShape.bezierCurveTo(-0.10, 0.07, -0.11, -0.05, 0, -0.14)
    const petalGeo = new THREE.ShapeGeometry(petalShape, 6)
    const petalMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.86,
    })
    const petals = new THREE.InstancedMesh(petalGeo, petalMat, PETAL_COUNT)

    const dayPalette = [
      new THREE.Color(0xfce7ef),
      new THREE.Color(0xf6bfd4),
      new THREE.Color(0xe690b2),
      new THREE.Color(0xf2d194),
    ]
    const nightPalette = [
      new THREE.Color(0xf2d4e2),
      new THREE.Color(0xdba5be),
      new THREE.Color(0xb982a4),
      new THREE.Color(0xf0c97e),
    ]
    const colorScratch = new THREE.Color()

    const petalData = Array.from({ length: PETAL_COUNT }, (_, i) => {
      const paletteIdx = i % 13 === 0 ? 3 : i % 3
      petals.setColorAt(i, themeRef.current === 'dark' ? nightPalette[paletteIdx] : dayPalette[paletteIdx])
      return {
        x: (Math.random() - 0.5) * 28,
        y: (Math.random() - 0.5) * 16,
        z: Math.random() * 14 - 4,
        vx: -0.017 - Math.random() * 0.024,
        vy: -0.009 - Math.random() * 0.013,
        vz: (Math.random() - 0.5) * 0.01,
        boostX: 0,
        boostY: 0,
        rx: Math.random() * Math.PI * 2,
        ry: Math.random() * Math.PI * 2,
        rz: Math.random() * Math.PI * 2,
        vrx: (Math.random() - 0.5) * 0.034,
        vry: (Math.random() - 0.5) * 0.04,
        scale: 0.55 + Math.random() * 0.98,
        phase: Math.random() * Math.PI * 2,
        paletteIdx,
      }
    })
    if (petals.instanceColor) petals.instanceColor.needsUpdate = true
    fxScene.add(petals)

    // 460 twinkling nocturnal stars
    const STAR_COUNT = 460
    const starPositions = new Float32Array(STAR_COUNT * 3)
    const starColors = new Float32Array(STAR_COUNT * 3)
    for (let i = 0; i < STAR_COUNT; i += 1) {
      starPositions[i * 3] = (Math.random() - 0.5) * 34
      starPositions[i * 3 + 1] = -0.2 + Math.random() * 11.2
      starPositions[i * 3 + 2] = -6 - Math.random() * 12
      const warm = Math.random() > 0.45
      starColors[i * 3] = warm ? 1.0 : 0.84
      starColors[i * 3 + 1] = warm ? 0.96 : 0.92
      starColors[i * 3 + 2] = warm ? 0.86 : 1.0
    }
    const starGeo = new THREE.BufferGeometry()
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3))
    starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3))
    const starMat = new THREE.PointsMaterial({
      size: 0.115,
      vertexColors: true,
      transparent: true,
      opacity: themeRef.current === 'dark' ? 0.88 : 0.0,
      sizeAttenuation: true,
    })
    const starField = new THREE.Points(starGeo, starMat)
    fxScene.add(starField)

    // 56 rising shoreline hotaru fireflies (Night) / sunlit golden blossom motes (Day)
    const MOTE_COUNT = 56
    const motePositions = new Float32Array(MOTE_COUNT * 3)
    const moteSeeds = Array.from({ length: MOTE_COUNT }, (_, i) => {
      const x = (Math.random() - 0.35) * 24
      const y = -6.5 + Math.random() * 8.5
      const z = Math.random() * 8 - 1
      motePositions[i * 3] = x
      motePositions[i * 3 + 1] = y
      motePositions[i * 3 + 2] = z
      return {
        x,
        y,
        z,
        vy: 0.005 + Math.random() * 0.009,
        phase: Math.random() * Math.PI * 2,
      }
    })
    const moteGeo = new THREE.BufferGeometry()
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3))
    const moteMat = new THREE.PointsMaterial({
      color: 0xf7d88b,
      size: 0.16,
      transparent: true,
      opacity: 0.62,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    })
    const moteField = new THREE.Points(moteGeo, moteMat)
    fxScene.add(moteField)

    const pointer = { tx: 0, ty: 0, x: 0, y: 0 }
    let time = 0
    let gustEnergy = 0
    let didArrivalGust = false

    const triggerPetalGust = (worldX: number, worldY: number, strength: number) => {
      gustEnergy = Math.min(1.6, gustEnergy + strength)
      for (let i = 0; i < PETAL_COUNT; i += 1) {
        const p = petalData[i]
        const dx = p.x - worldX
        const dy = p.y - worldY
        const dist = Math.hypot(dx, dy) + 0.8
        const falloff = Math.exp(-dist * 0.18) * strength
        p.boostX += (dx / dist) * 0.24 * falloff - 0.06 * falloff
        p.boostY += (dy / dist) * 0.20 * falloff + 0.08 * falloff
      }
    }

    const onPointerMove = (e: PointerEvent) => {
      pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2
      pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2
    }

    const onPointerDown = (e: PointerEvent) => {
      if (pausedRef.current || isInteractiveElement(e.target)) return
      const rect = container.getBoundingClientRect()
      if (e.clientY < rect.top || e.clientY > rect.bottom) return
      const nx = (e.clientX - rect.left) / Math.max(1, rect.width)
      const ny = 1.0 - (e.clientY - rect.top) / Math.max(1, rect.height)
      rippleUniforms[rippleIdx].set(nx, ny, time, 1.0)
      rippleIdx = (rippleIdx + 1) % rippleUniforms.length

      // Map screen click into approximate 3D petal plane
      const worldX = (nx - 0.5) * 24
      const worldY = (ny - 0.5) * 14
      triggerPetalGust(worldX, worldY, 1.15)
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerdown', onPointerDown, { passive: true })

    const onResize = () => {
      if (!container) return
      const w = Math.max(1, container.clientWidth)
      const h = Math.max(1, container.clientHeight)
      fxCamera.aspect = w / h
      fxCamera.updateProjectionMatrix()
      renderer.setSize(w, h)
      uniforms.uResolution.value.set(w, h)
    }
    window.addEventListener('resize', onResize, { passive: true })

    let nightMix = themeRef.current === 'dark' ? 1 : 0
    let revealProgress = 0
    let rafId = 0
    let isVisible = true
    let lastColorBucket = -1
    const dummy = new THREE.Object3D()
    renderer.autoClear = false

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true
      },
      { threshold: 0.01 },
    )
    io.observe(container)

    const animate = () => {
      rafId = window.requestAnimationFrame(animate)
      if (!isVisible || document.hidden) return

      const targetNight = themeRef.current === 'dark' ? 1 : 0
      nightMix += (targetNight - nightMix) * 0.055

      if (heroReadyRef.current) {
        if (!didArrivalGust) {
          didArrivalGust = true
          triggerPetalGust(3.5, 0.5, 0.95)
        }
        revealProgress = Math.min(1, revealProgress + 0.016)
      }

      pointer.x += (pointer.tx - pointer.x) * 0.055
      pointer.y += (pointer.ty - pointer.y) * 0.055

      uniforms.uNight.value = nightMix
      uniforms.uReveal.value = revealProgress
      uniforms.uScroll.value = scrollProgressRef.current
      uniforms.uMouse.value.set(pointer.x, -pointer.y)

      // Update petal palette smoothly across Day <-> Night transitions
      const colorBucket = Math.round(nightMix * 10)
      if (colorBucket !== lastColorBucket) {
        lastColorBucket = colorBucket
        const mixT = colorBucket / 10
        for (let i = 0; i < PETAL_COUNT; i += 1) {
          const idx = petalData[i].paletteIdx
          colorScratch.copy(dayPalette[idx]).lerp(nightPalette[idx], mixT)
          petals.setColorAt(i, colorScratch)
        }
        if (petals.instanceColor) petals.instanceColor.needsUpdate = true
      }

      if (!pausedRef.current) {
        time += 0.015
        uniforms.uTime.value = time
        gustEnergy *= 0.965

        petalMat.opacity = 0.86 - nightMix * 0.07
        starMat.opacity = Math.max(0, (nightMix - 0.1) * (0.86 + Math.sin(time * 1.4) * 0.10))
        moteMat.opacity = nightMix > 0.45 ? 0.55 + Math.sin(time * 1.8) * 0.18 : 0.34 + Math.sin(time * 1.1) * 0.12

        // Breathing wind swell + pointer wake repulsion
        const breezeWave = Math.sin(time * 0.38) * 0.011 + gustEnergy * 0.014
        const cursorWorldX = pointer.x * 12
        const cursorWorldY = -pointer.y * 7

        for (let i = 0; i < PETAL_COUNT; i += 1) {
          const p = petalData[i]

          // Subtle cursor wake swirl
          const cdx = p.x - cursorWorldX
          const cdy = p.y - cursorWorldY
          const cDistSq = cdx * cdx + cdy * cdy
          if (cDistSq < 11.5 && cDistSq > 0.02) {
            const push = (1 - cDistSq / 11.5) * 0.014
            p.boostX += (cdx * 0.45 - cdy * 0.55) * push
            p.boostY += (cdy * 0.45 + cdx * 0.35) * push
          }

          p.boostX *= 0.94
          p.boostY *= 0.94

          p.x += p.vx - breezeWave + p.boostX + Math.sin(time * 0.95 + p.phase) * 0.009
          p.y += p.vy + p.boostY + Math.cos(time * 0.65 + p.phase) * 0.004
          p.z += p.vz + Math.cos(time * 0.72 + p.phase) * 0.007
          p.rx += p.vrx + gustEnergy * 0.015
          p.ry += p.vry

          if (p.y < -8.6 || p.x < -15.8 || p.x > 16.8 || p.y > 10.5) {
            p.x = 13 + Math.random() * 5.2
            p.y = 5.5 + Math.random() * 5.5
            p.z = Math.random() * 14 - 4
            p.boostX = 0
            p.boostY = 0
          }

          dummy.position.set(p.x, p.y, p.z)
          dummy.rotation.set(p.rx, p.ry, p.rz)
          dummy.scale.setScalar(p.scale)
          dummy.updateMatrix()
          petals.setMatrixAt(i, dummy.matrix)
        }
        petals.instanceMatrix.needsUpdate = true

        // Drift shoreline motes upward
        const posAttr = moteGeo.getAttribute('position') as THREE.BufferAttribute
        for (let i = 0; i < MOTE_COUNT; i += 1) {
          const m = moteSeeds[i]
          m.y += m.vy
          m.x += Math.sin(time * 0.8 + m.phase) * 0.006
          if (m.y > 3.2) {
            m.y = -6.8
            m.x = (Math.random() - 0.35) * 24
          }
          posAttr.setXYZ(i, m.x, m.y, m.z)
        }
        posAttr.needsUpdate = true

        starField.rotation.y = time * 0.0045
      }

      // Gentle breathing idle camera float + pointer orbit + scroll push
      const idleSwayX = Math.sin(time * 0.32) * 0.22
      const idleSwayY = Math.cos(time * 0.25) * 0.14
      fxCamera.position.x = pointer.x * 0.95 + idleSwayX
      fxCamera.position.y = -pointer.y * 0.55 + idleSwayY
      fxCamera.position.z = 16 - scrollProgressRef.current * 4.5
      fxCamera.lookAt(0, 0, 0)

      renderer.clear()
      renderer.render(bgScene, bgCamera)
      renderer.clearDepth()
      renderer.render(fxScene, fxCamera)
    }

    animate()

    return () => {
      io.disconnect()
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('resize', onResize)
      quadGeo.dispose()
      quadMat.dispose()
      dayTex.dispose()
      nightTex.dispose()
      petalGeo.dispose()
      petalMat.dispose()
      starGeo.dispose()
      starMat.dispose()
      moteGeo.dispose()
      moteMat.dispose()
      renderer.dispose()
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [scrollProgressRef])

  if (!webglOk) return null

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  )
}
