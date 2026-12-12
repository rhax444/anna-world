// The Memory Wall in the Secret Room: real photos in polaroid, wooden and gold frames,
// warm fairy-light garlands and a soft glow that wakes up after Soban's letter.
import { useEffect, useMemo, useRef, useState, useLayoutEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import { Sparkles } from '@react-three/drei'
import * as THREE from 'three'
import { Mat } from './Props'
import { useHeartGeometry } from './Collectibles'
import { useGame } from '../../store/useGame'
import { MEMORY_SLOTS, slotTransform } from '../../game/layout'
import { MEMORIES, MEMORY_FOLDER, MEMORY_TEXT } from '../../config/memories'

export const memoryUrl = (m) => MEMORY_FOLDER + encodeURI(m.file)

// ---------- photo loading (downscaled copies for the wall; viewer uses the original) ----------
const photoCache = new Map()
function loadPhoto(url) {
  if (!photoCache.has(url)) {
    photoCache.set(url, new Promise((resolve) => {
      const img = new Image()
      img.decoding = 'async'
      img.onload = () => {
        const w = img.naturalWidth, h = img.naturalHeight
        if (!w || !h) return resolve(null)
        const k = Math.min(1, 512 / Math.max(w, h))
        const c = document.createElement('canvas')
        c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k))
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
        const tex = new THREE.CanvasTexture(c)
        tex.colorSpace = THREE.SRGBColorSpace
        tex.anisotropy = 4
        resolve({ tex, aspect: w / h })
      }
      img.onerror = () => resolve(null)
      img.src = url
    }))
  }
  return photoCache.get(url)
}

// ---------- small canvas textures ----------
const handCache = new Map()
function useHandTexture(text, color = '#6b4a7a') {
  return useMemo(() => {
    if (!text) return null
    const key = text + color
    if (handCache.has(key)) return handCache.get(key)
    const c = document.createElement('canvas')
    c.width = 512; c.height = 128
    const tex = new THREE.CanvasTexture(c)
    tex.colorSpace = THREE.SRGBColorSpace
    const draw = () => {
      const g = c.getContext('2d')
      g.clearRect(0, 0, 512, 128)
      g.fillStyle = color
      g.textAlign = 'center'; g.textBaseline = 'middle'
      let fs = 84
      g.font = `700 ${fs}px Caveat, cursive`
      while (g.measureText(text).width > 480 && fs > 30) { fs -= 4; g.font = `700 ${fs}px Caveat, cursive` }
      g.fillText(text, 256, 66)
      tex.needsUpdate = true
    }
    draw()
    document.fonts?.load('700 84px Caveat').then(draw).catch(() => {})
    handCache.set(key, tex)
    return tex
  }, [text, color])
}

let haloTex, emptyTex
function getHalo() {
  if (haloTex) return haloTex
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')
  const grd = g.createRadialGradient(64, 64, 8, 64, 64, 64)
  grd.addColorStop(0, 'rgba(255,255,255,0.9)')
  grd.addColorStop(0.5, 'rgba(255,255,255,0.3)')
  grd.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = grd; g.fillRect(0, 0, 128, 128)
  haloTex = new THREE.CanvasTexture(c)
  return haloTex
}
function getEmpty() {
  if (emptyTex) return emptyTex
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const g = c.getContext('2d')
  g.fillStyle = '#f6ece4'; g.fillRect(0, 0, 256, 256)
  g.strokeStyle = 'rgba(201,86,127,0.35)'; g.lineWidth = 4; g.setLineDash([12, 10])
  g.strokeRect(18, 18, 220, 220)
  g.fillStyle = 'rgba(240,122,168,0.45)'
  g.font = '96px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'
  g.fillText('♡', 128, 132)
  emptyTex = new THREE.CanvasTexture(c)
  emptyTex.colorSpace = THREE.SRGBColorSpace
  return emptyTex
}

const STYLES = ['polaroid', 'wood', 'polaroid', 'gold', 'polaroid', 'wood', 'polaroid', 'polaroid', 'gold', 'polaroid']
const TAPE = ['#ffb3cf', '#c8b6f2', '#9fd8ff', '#ffd36b', '#b5ead7']

// ---------- one photo frame ----------
function MemoryFrame({ index, memory, slot }) {
  const [photo, setPhoto] = useState(undefined) // undefined = loading, null = missing
  const markLoaded = useGame((s) => s.markMemoryLoaded)
  const seen = useGame((s) => !!s.memoriesSeen[index])
  const halo = useRef()
  const heartGeo = useHeartGeometry(0.04)
  const style = memory.frame || STYLES[index % STYLES.length]
  const label = useHandTexture(memory.label)

  useEffect(() => {
    let alive = true
    loadPhoto(memoryUrl(memory)).then((p) => {
      if (!alive) return
      setPhoto(p)
      markLoaded(index, !!p)
    })
    return () => { alive = false }
  }, [memory, index, markLoaded])

  // fit the photo inside the slot without stretching
  let pw = slot.w * 0.85, ph = slot.h * 0.8
  if (photo) {
    if (photo.aspect > slot.w / slot.h) { pw = slot.w; ph = slot.w / photo.aspect }
    else { ph = slot.h; pw = slot.h * photo.aspect }
    if (style === 'polaroid') { pw *= 0.86; ph *= 0.86 }
  }

  const { position, rotation } = slotTransform(slot)
  const tilt = style === 'polaroid' ? (((index * 37) % 7) - 3) * 0.022 : (((index * 13) % 3) - 1) * 0.008

  useFrame(({ clock }) => {
    if (!halo.current) return
    const s = useGame.getState()
    const active = s.giftStage === 'memories'
    const near = active && s.nearby === `memory-${index}`
    const target = near ? 0.75 + Math.sin(clock.elapsedTime * 4) * 0.15 : active ? 0.32 + Math.sin(clock.elapsedTime * 1.3 + index) * 0.06 : 0.08
    const m = halo.current.material
    m.opacity += (target - m.opacity) * 0.08
    const sc = near ? 1.12 : 1
    halo.current.scale.x += (sc * (pw + 0.9) - halo.current.scale.x) * 0.1
    halo.current.scale.y += (sc * (ph + 0.9) - halo.current.scale.y) * 0.1
  })

  const photoMat = photo
    ? <meshBasicMaterial map={photo.tex} toneMapped={false} />
    : <meshBasicMaterial map={getEmpty()} toneMapped={false} />

  return (
    <group position={position} rotation={rotation}>
      <mesh ref={halo} position={[0, 0, -0.06]} scale={[pw + 0.9, ph + 0.9, 1]}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={getHalo()} color="#ffd9a8" transparent opacity={0.08} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      <group rotation={[0, 0, tilt]}>
        {style === 'polaroid' && (
          <>
            <mesh position={[0, -0.07, 0]} castShadow>
              <boxGeometry args={[pw + 0.12, ph + 0.28, 0.02]} />
              <Mat color="#fffdf8" rough={0.9} />
            </mesh>
            <mesh position={[0, 0, 0.012]}><planeGeometry args={[pw, ph]} />{photoMat}</mesh>
            {label && (
              <mesh position={[0, -ph / 2 - 0.11, 0.012]}>
                <planeGeometry args={[Math.min(pw + 0.05, 0.9), Math.min(pw + 0.05, 0.9) / 4]} />
                <meshBasicMaterial map={label} transparent toneMapped={false} />
              </mesh>
            )}
            <mesh position={[0.02, ph / 2 + 0.04, 0.016]} rotation={[0, 0, tilt * -4 + 0.08]}>
              <planeGeometry args={[0.24, 0.07]} />
              <meshBasicMaterial color={TAPE[index % TAPE.length]} transparent opacity={0.8} />
            </mesh>
          </>
        )}
        {style === 'wood' && (
          <>
            <mesh castShadow><boxGeometry args={[pw + 0.18, ph + 0.18, 0.05]} /><Mat color="#a8714a" rough={0.7} /></mesh>
            <mesh position={[0, 0, 0.026]}><planeGeometry args={[pw + 0.07, ph + 0.07]} /><Mat color="#fff6e9" /></mesh>
            <mesh position={[0, 0, 0.028]}><planeGeometry args={[pw, ph]} />{photoMat}</mesh>
          </>
        )}
        {style === 'gold' && (
          <>
            <mesh castShadow><boxGeometry args={[pw + 0.2, ph + 0.2, 0.05]} /><Mat color="#d9b45f" rough={0.35} metal={0.6} /></mesh>
            <mesh position={[0, 0, 0.026]}><boxGeometry args={[pw + 0.12, ph + 0.12, 0.01]} /><Mat color="#f3dba0" rough={0.4} metal={0.4} /></mesh>
            <mesh position={[0, 0, 0.033]}><planeGeometry args={[pw + 0.04, ph + 0.04]} /><Mat color="#fff6e9" /></mesh>
            <mesh position={[0, 0, 0.035]}><planeGeometry args={[pw, ph]} />{photoMat}</mesh>
          </>
        )}
        {style !== 'polaroid' && label && (
          <mesh position={[0, -ph / 2 - 0.2, 0.01]} rotation={[0, 0, -tilt]}>
            <planeGeometry args={[0.7, 0.175]} />
            <meshBasicMaterial map={label} transparent toneMapped={false} />
          </mesh>
        )}
        {seen && (
          <mesh geometry={heartGeo} position={[pw / 2 + 0.02, ph / 2 + 0.02, 0.05]} scale={0.22}>
            <meshStandardMaterial color="#ff6fa3" emissive="#ff3d86" emissiveIntensity={0.6} />
          </mesh>
        )}
      </group>
    </group>
  )
}

// ---------- warm fairy-light garland across the top of a wall section ----------
function Garland({ from, to, y, sag = 0.28, count = 14, z = -6.76 }) {
  const ref = useRef()
  const mat = useRef()
  const points = useMemo(() => Array.from({ length: count }).map((_, i) => {
    const k = i / (count - 1)
    return new THREE.Vector3(from + (to - from) * k, y - Math.sin(k * Math.PI) * sag, z)
  }), [from, to, y, sag, count, z])
  const wire = useMemo(() => new THREE.CatmullRomCurve3(points), [points])
  useLayoutEffect(() => {
    const m = new THREE.Matrix4()
    points.forEach((p, i) => ref.current.setMatrixAt(i, m.makeTranslation(p.x, p.y - 0.05, p.z + 0.02)))
    ref.current.instanceMatrix.needsUpdate = true
  }, [points])
  useFrame(({ clock }) => {
    if (!mat.current) return
    const active = useGame.getState().giftStage === 'memories'
    const target = active ? 2.2 + Math.sin(clock.elapsedTime * 2.2) * 0.35 : 0.7
    mat.current.emissiveIntensity += (target - mat.current.emissiveIntensity) * 0.05
  })
  return (
    <group>
      <mesh>
        <tubeGeometry args={[wire, 40, 0.008, 4, false]} />
        <meshBasicMaterial color="#6d5a4a" />
      </mesh>
      <instancedMesh ref={ref} args={[null, null, count]}>
        <sphereGeometry args={[0.045, 8, 6]} />
        <meshStandardMaterial ref={mat} color="#ffe2b0" emissive="#ffc46b" emissiveIntensity={0.7} />
      </instancedMesh>
    </group>
  )
}

function TitlePlaque() {
  const tex = useHandTexture(MEMORY_TEXT.wallTitle, '#fff6e9')
  return (
    <group position={[0, 3.72, -6.82]}>
      {[-0.7, 0.7].map((x) => (
        <mesh key={x} position={[x / 2, 0.22, 0]} rotation={[0, 0, x > 0 ? -0.55 : 0.55]}>
          <boxGeometry args={[0.012, 0.42, 0.012]} />
          <meshBasicMaterial color="#6d5a4a" />
        </mesh>
      ))}
      <mesh castShadow><boxGeometry args={[1.9, 0.42, 0.05]} /><Mat color="#9b6a45" rough={0.75} /></mesh>
      <mesh position={[0, 0, 0.027]}>
        <planeGeometry args={[1.7, 0.42]} />
        <meshBasicMaterial map={tex} transparent toneMapped={false} />
      </mesh>
    </group>
  )
}

function WallLights() {
  const a = useRef(), b = useRef()
  useFrame(() => {
    const on = useGame.getState().giftStage === 'memories'
    for (const l of [a.current, b.current]) if (l) l.intensity += ((on ? 5 : 0.6) - l.intensity) * 0.04
  })
  return (
    <>
      <pointLight ref={a} position={[-4.2, 3.1, -4.9]} color="#ffd9a8" intensity={0.6} distance={6} decay={1.6} />
      <pointLight ref={b} position={[4.2, 3.1, -4.9]} color="#ffd9a8" intensity={0.6} distance={6} decay={1.6} />
    </>
  )
}

export default function MemoryWall() {
  const active = useGame((s) => s.giftStage === 'memories')
  const list = MEMORIES.slice(0, MEMORY_SLOTS.length)
  return (
    <group>
      <TitlePlaque />
      <Garland from={-6.85} to={-1.95} y={3.9} sag={0.22} />
      <Garland from={1.95} to={6.85} y={3.9} sag={0.22} />
      {list.map((m, i) => <MemoryFrame key={`${i}-${m.file}`} index={i} memory={m} slot={MEMORY_SLOTS[i]} />)}
      <WallLights />
      {active && <Sparkles count={36} scale={[13, 2.6, 1.2]} position={[0, 2.7, -6.3]} size={4} speed={0.3} color="#ffe2b0" />}
    </group>
  )
}
