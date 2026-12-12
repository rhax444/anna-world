// Memory Wall UI: the photo viewer, the memories counter and the final message card.
import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, ChevronLeft, ChevronRight } from 'lucide-react'
import { useGame } from '../../store/useGame'
import { MEMORIES, MEMORY_TEXT } from '../../config/memories'
import { memoryUrl } from '../scene/MemoryWall'

const hand = { fontFamily: 'Caveat, cursive' }

function useAvailable() {
  const loaded = useGame((s) => s.memoryLoaded)
  return MEMORIES.map((_, i) => i).filter((i) => loaded[i])
}

function Counter() {
  const show = useGame((s) => s.giftStage === 'memories' && s.phase === 'playing' && s.memoryView === null && !s.paused)
  const seen = useGame((s) => s.memoriesSeen)
  const available = useAvailable()
  if (!available.length) return null
  const n = available.filter((i) => seen[i]).length
  return (
    <AnimatePresence>
      {show && (
        <motion.div key="counter" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
          className="pointer-events-none absolute left-1/2 top-[calc(var(--sat,0px)+70px)] z-10 -translate-x-1/2 rounded-full bg-white/90 px-4 py-1.5 text-sm font-semibold text-[#8f74d6] shadow-[0_3px_0_rgba(143,116,214,0.25)] sm:top-5">
          📸 {MEMORY_TEXT.counter(n, available.length)}
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function Viewer() {
  const index = useGame((s) => s.memoryView)
  const close = useGame((s) => s.closeMemory)
  const showMemory = useGame((s) => s.showMemory)
  const available = useAvailable()
  const [ready, setReady] = useState(false)
  const pos = available.indexOf(index)
  const go = (d) => {
    if (available.length < 2) return
    showMemory(available[(pos + d + available.length) % available.length])
  }

  useEffect(() => setReady(false), [index])
  useEffect(() => {
    if (index === null) return
    const onKey = (e) => {
      if (e.key === 'ArrowRight') go(1)
      else if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const m = index !== null ? MEMORIES[index] : null
  return (
    <AnimatePresence>
      {m && (
        <motion.div key="viewer" className="safe-pad absolute inset-0 z-40 flex items-center justify-center px-3 py-4"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          style={{ background: 'radial-gradient(ellipse at center, rgba(255,226,176,0.28), rgba(43,33,72,0.78))' }}
          onPointerDown={(e) => { if (e.target === e.currentTarget) close() }}>
          <motion.div key={index} className="relative flex max-h-full max-w-[min(92vw,760px)] flex-col items-center"
            initial={{ scale: 0.85, y: 30, rotate: -2, opacity: 0 }} animate={{ scale: 1, y: 0, rotate: 0, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 180, damping: 18 }}>
            <div className="flex min-h-0 flex-col items-center rounded-md bg-[#fffdf8] p-3 pb-4 shadow-[0_20px_50px_rgba(20,10,40,0.5)] sm:p-4 sm:pb-5">
              <div className="relative grid min-h-[120px] min-w-[160px] place-items-center">
                {!ready && <div className="absolute text-3xl opacity-60">💗</div>}
                <img src={memoryUrl(m)} alt={m.caption || `Memory ${index + 1}`} decoding="async" draggable={false} onLoad={() => setReady(true)}
                  className="block max-h-[min(62vh,640px)] max-w-full rounded-sm object-contain transition-opacity duration-300"
                  style={{ opacity: ready ? 1 : 0 }} />
              </div>
              {m.caption && (
                <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
                  className="mt-3 max-w-[min(85vw,640px)] px-2 text-center text-[22px] leading-tight text-[#6b4a7a] sm:text-[26px]" style={hand}>
                  {m.caption}
                </motion.p>
              )}
            </div>
            <div className="mt-3 flex items-center gap-3">
              {available.length > 1 && (
                <button onClick={() => go(-1)} aria-label="Previous memory" className="icon-btn grid h-11 w-11 place-items-center rounded-full bg-white/90 text-[#8f74d6]"><ChevronLeft size={22} /></button>
              )}
              <button onClick={close} className="game-btn px-6 py-2.5 text-base">{MEMORY_TEXT.closeButton}</button>
              {available.length > 1 && (
                <button onClick={() => go(1)} aria-label="Next memory" className="icon-btn grid h-11 w-11 place-items-center rounded-full bg-white/90 text-[#8f74d6]"><ChevronRight size={22} /></button>
              )}
            </div>
            <button onClick={close} aria-label="Close" className="absolute -right-2 -top-2 grid h-10 w-10 place-items-center rounded-full bg-[#f07aa8] text-white shadow-[0_3px_0_#c9567f]"><X size={20} /></button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function FinalCard() {
  const show = useGame((s) => s.memoryFinal === 'show')
  const close = useGame((s) => s.closeMemoryFinal)
  const words = MEMORY_TEXT.finalMessage.split(' ')
  return (
    <AnimatePresence>
      {show && (
        <motion.div key="final" className="safe-pad absolute inset-0 z-40 flex items-center justify-center px-4"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          style={{ background: 'radial-gradient(ellipse at center, rgba(255,214,230,0.3), rgba(43,33,72,0.7))' }}>
          {Array.from({ length: 14 }).map((_, i) => (
            <motion.span key={i} className="pointer-events-none absolute text-xl" style={{ left: `${(i * 41) % 100}%`, bottom: '-5%' }}
              animate={{ y: ['0vh', '-110vh'], opacity: [0, 1, 0] }} transition={{ duration: 7 + (i % 4), repeat: Infinity, delay: i * 0.5, ease: 'easeOut' }}>
              {['💗', '✨', '📸', '💖'][i % 4]}
            </motion.span>
          ))}
          <motion.div className="letter-paper relative w-full max-w-lg rounded-[28px] border-4 border-white px-6 pb-6 pt-10 text-center shadow-[0_10px_0_rgba(143,116,214,0.3),0_30px_60px_rgba(58,42,79,0.45)] sm:px-10"
            initial={{ scale: 0.6, y: 60, opacity: 0, rotate: 2 }} animate={{ scale: 1, y: 0, opacity: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 120, damping: 14 }}>
            <motion.div className="absolute left-1/2 top-0 grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[#f07aa8] text-2xl shadow-[0_4px_0_#c9567f]"
              animate={{ scale: [1, 1.12, 1] }} transition={{ repeat: Infinity, duration: 1.2 }}>❤️</motion.div>
            <p className="text-[25px] leading-[1.35] text-[#4a3b5c] sm:text-[28px]" style={hand}>
              {words.map((w, i) => (
                <motion.span key={i} initial={{ opacity: 0, filter: 'blur(4px)' }} animate={{ opacity: 1, filter: 'blur(0px)' }} transition={{ delay: 0.6 + i * 0.09 }}>
                  {w}{' '}
                </motion.span>
              ))}
            </p>
            <motion.button onClick={close} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 + words.length * 0.09 }}
              className="game-btn mt-5 px-7 py-3 text-lg">{MEMORY_TEXT.finalClose}</motion.button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default function MemoryUI() {
  const scene = useGame((s) => s.scene)
  if (scene !== 'secret') return null
  return (
    <>
      <Counter />
      <Viewer />
      <FinalCard />
    </>
  )
}
