import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

interface ThreeFujiSceneProps {
  theme: 'light' | 'dark'
  paused: boolean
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
// - Cover-fits 16:9 Shin-Hanga day & night textures with 2.5D mouse-depth & scroll dolly zoom
// - Real-time liquid refraction ripples strictly across Lake Kawaguchiko (lower water plane)
// - Cinematic warm dusk sunset glow blooming naturally during the Day <-> Night crossfade midpoint
const FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uDayTex;
  uniform sampler2D uNightTex;
  uniform float uNight;
  uniform float uTime;
  uniform float uScroll;
  uniform vec2 uMouse;
  uniform vec2 uResolution;
  varying vec2 vUv;

  vec2 coverUv(vec2 uv, vec2 screenRes, float texAspect) {
    float screenAspect = screenRes.x / max(1.0, screenRes.y);
    vec2 outUv = uv;
    if (screenAspect > texAspect) {
      float scale = texAspect / screenAspect;
      outUv.y = (uv.y - 0.5) * scale + 0.5;
    } else {
      float scale = screenAspect / texAspect;
      // Keep Fujisan right-biased strictly inside available texture bleed (zero edge clamp smear)
      float maxOffset = max(0.0, 0.5 - 0.5 * scale);
      float anchorX = 0.5 + min(0.12, maxOffset);
      outUv.x = (uv.x - 0.5) * scale + anchorX;
    }
    return outUv;
  }

  void main() {
    vec2 uv = coverUv(vUv, uResolution, 16.0 / 9.0);

    // Subtle scroll dolly-in + 2.5D depth mouse parallax (zoom >= 1.06 absorbs parallax without edge smear)
    float depthFactor = mix(0.016, 0.004, smoothstep(0.0, 0.75, uv.y));
    float zoom = 1.06 + uScroll * 0.10;
    vec2 centered = (uv - vec2(0.5, 0.5)) / zoom + vec2(0.5, 0.5);
    centered += uMouse * depthFactor;
    centered.y -= uScroll * 0.025;

    // Animated Lake Kawaguchiko water ripples strictly below shoreline (uv.y < 0.26)
    float waterMask = 1.0 - smoothstep(0.18, 0.27, centered.y);
    float wave1 = sin(centered.y * 85.0 - uTime * 2.1 + centered.x * 16.0);
    float wave2 = cos(centered.y * 140.0 + uTime * 1.4 - centered.x * 28.0);
    vec2 rippleOffset = vec2((wave1 * 0.0024 + wave2 * 0.0012) * waterMask, wave1 * 0.0008 * waterMask);

    vec2 sampleUv = clamp(centered + rippleOffset, vec2(0.002), vec2(0.998));

    vec3 dayCol = texture2D(uDayTex, sampleUv).rgb;
    vec3 nightCol = texture2D(uNightTex, sampleUv).rgb;

    // Subtle specular moonlight & sunlight shimmer along the water ripples
    float shimmer = smoothstep(0.65, 1.0, wave1 * 0.5 + 0.5) * waterMask * 0.085;
    dayCol += vec3(1.0, 0.96, 0.88) * shimmer * 0.72;
    nightCol += vec3(0.76, 0.88, 1.0) * shimmer * 1.18;

    // Volumetric layered mountain mist drifting softly across Fuji's lower slopes
    float mistBand = smoothstep(0.20, 0.34, centered.y) * (1.0 - smoothstep(0.42, 0.58, centered.y));
    float mistWaveA = sin(centered.x * 5.2 - uTime * 0.24 + sin(centered.y * 8.0) * 0.7) * 0.5 + 0.5;
    float mistWaveB = cos(centered.x * 8.6 + uTime * 0.16 - centered.y * 6.0) * 0.5 + 0.5;
    float mistDensity = mistBand * (mistWaveA * 0.62 + mistWaveB * 0.38);

    // Subtle breathing celestial glow high over the mountain ridge
    float skyHalo = exp(-distance(centered, vec2(0.68, 0.76)) * 3.4) * (0.045 + 0.015 * sin(uTime * 0.55));
    dayCol = mix(dayCol, vec3(0.97, 0.95, 0.91), mistDensity * 0.14) + vec3(1.0, 0.93, 0.82) * skyHalo;
    nightCol = mix(nightCol, vec3(0.16, 0.25, 0.42), mistDensity * 0.16) + vec3(0.68, 0.80, 1.0) * skyHalo * 1.15;

    vec3 col = mix(dayCol, nightCol, smoothstep(0.0, 1.0, uNight));

    // Golden-vermilion twilight blush right at the transition midpoint (uNight ~ 0.5)
    float dusk = sin(uNight * 3.14159265);
    float horizonGlow = smoothstep(0.15, 0.52, uv.y) * (1.0 - smoothstep(0.52, 0.92, uv.y));
    col += vec3(0.24, 0.09, 0.07) * dusk * horizonGlow * 0.85;

    gl_FragColor = vec4(col, 1.0);
  }
`

export default function ThreeFujiScene({
  theme,
  paused,
  scrollProgressRef,
  onReady,
}: ThreeFujiSceneProps) {
  const mountRef = useRef<HTMLDivElement>(null)
  const themeRef = useRef(theme)
  const pausedRef = useRef(paused)
  const onReadyRef = useRef(onReady)
  const [webglOk, setWebglOk] = useState(true)

  themeRef.current = theme
  pausedRef.current = paused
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

    // Pass 1: Full-screen ortho shader background with liquid lake ripples & twilight crossfade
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

    const uniforms = {
      uDayTex: { value: dayTex },
      uNightTex: { value: nightTex },
      uNight: { value: themeRef.current === 'dark' ? 1.0 : 0.0 },
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uResolution: { value: new THREE.Vector2(container.clientWidth, container.clientHeight) },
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

    // Pass 2: True 3D perspective particle world (360 tumbling sakura petals + 450 luminous stars/motes)
    const fxScene = new THREE.Scene()
    const fxCamera = new THREE.PerspectiveCamera(
      45,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.1,
      100,
    )
    fxCamera.position.set(0, 0, 16)

    const PETAL_COUNT = 340
    const petalShape = new THREE.Shape()
    petalShape.moveTo(0, -0.13)
    petalShape.bezierCurveTo(0.1, -0.05, 0.09, 0.07, 0, 0.14)
    petalShape.bezierCurveTo(-0.09, 0.07, -0.1, -0.05, 0, -0.13)
    const petalGeo = new THREE.ShapeGeometry(petalShape, 5)
    const petalMat = new THREE.MeshBasicMaterial({
      color: 0xf6c7d8,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
    })
    const petals = new THREE.InstancedMesh(petalGeo, petalMat, PETAL_COUNT)

    const petalData = Array.from({ length: PETAL_COUNT }, () => ({
      x: (Math.random() - 0.5) * 28,
      y: (Math.random() - 0.5) * 16,
      z: Math.random() * 14 - 4,
      vx: -0.016 - Math.random() * 0.022,
      vy: -0.01 - Math.random() * 0.014,
      vz: (Math.random() - 0.5) * 0.01,
      rx: Math.random() * Math.PI * 2,
      ry: Math.random() * Math.PI * 2,
      rz: Math.random() * Math.PI * 2,
      vrx: (Math.random() - 0.5) * 0.032,
      vry: (Math.random() - 0.5) * 0.038,
      scale: 0.55 + Math.random() * 0.95,
      phase: Math.random() * Math.PI * 2,
    }))
    fxScene.add(petals)

    // 450 subtle twinkling nocturnal stars + warm drifting dusk motes
    const STAR_COUNT = 450
    const starPositions = new Float32Array(STAR_COUNT * 3)
    const starColors = new Float32Array(STAR_COUNT * 3)
    for (let i = 0; i < STAR_COUNT; i += 1) {
      starPositions[i * 3] = (Math.random() - 0.5) * 34
      starPositions[i * 3 + 1] = -0.5 + Math.random() * 11
      starPositions[i * 3 + 2] = -6 - Math.random() * 12
      const warm = Math.random() > 0.45
      starColors[i * 3] = warm ? 1.0 : 0.86
      starColors[i * 3 + 1] = warm ? 0.96 : 0.92
      starColors[i * 3 + 2] = warm ? 0.88 : 1.0
    }
    const starGeo = new THREE.BufferGeometry()
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3))
    starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3))
    const starMat = new THREE.PointsMaterial({
      size: 0.11,
      vertexColors: true,
      transparent: true,
      opacity: themeRef.current === 'dark' ? 0.88 : 0.0,
      sizeAttenuation: true,
    })
    const starField = new THREE.Points(starGeo, starMat)
    fxScene.add(starField)

    const pointer = { tx: 0, ty: 0, x: 0, y: 0 }
    const onPointerMove = (e: PointerEvent) => {
      pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2
      pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2
    }
    window.addEventListener('pointermove', onPointerMove, { passive: true })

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
    let time = 0
    let rafId = 0
    let isVisible = true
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

      pointer.x += (pointer.tx - pointer.x) * 0.05
      pointer.y += (pointer.ty - pointer.y) * 0.05

      uniforms.uNight.value = nightMix
      uniforms.uScroll.value = scrollProgressRef.current
      uniforms.uMouse.value.set(pointer.x, -pointer.y)

      if (!pausedRef.current) {
        time += 0.015
        uniforms.uTime.value = time

        // Gently tint 3D petals for nocturnal moonlight vs sunlit blush
        petalMat.color.setHex(nightMix > 0.5 ? 0xe4b2c8 : 0xf6c7d8)
        petalMat.opacity = 0.82 - nightMix * 0.08
        starMat.opacity = Math.max(0, (nightMix - 0.12) * 0.96)

        // Interactive mouse wind drift + 3D petal tumbling
        const windX = pointer.x * 0.012
        const windY = -pointer.y * 0.008

        for (let i = 0; i < PETAL_COUNT; i += 1) {
          const p = petalData[i]
          p.x += p.vx + windX + Math.sin(time * 0.9 + p.phase) * 0.008
          p.y += p.vy + windY
          p.z += p.vz + Math.cos(time * 0.7 + p.phase) * 0.006
          p.rx += p.vrx
          p.ry += p.vry

          if (p.y < -8.5 || p.x < -15.5) {
            p.x = 13 + Math.random() * 5
            p.y = 6 + Math.random() * 5
            p.z = Math.random() * 14 - 4
          }

          dummy.position.set(p.x, p.y, p.z)
          dummy.rotation.set(p.rx, p.ry, p.rz)
          dummy.scale.setScalar(p.scale)
          dummy.updateMatrix()
          petals.setMatrixAt(i, dummy.matrix)
        }
        petals.instanceMatrix.needsUpdate = true
        starField.rotation.y = time * 0.005
      }

      // Subtle 3D particle camera orbit & scroll depth push
      fxCamera.position.x = pointer.x * 0.9
      fxCamera.position.y = -pointer.y * 0.5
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
      window.removeEventListener('resize', onResize)
      quadGeo.dispose()
      quadMat.dispose()
      dayTex.dispose()
      nightTex.dispose()
      petalGeo.dispose()
      petalMat.dispose()
      starGeo.dispose()
      starMat.dispose()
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
