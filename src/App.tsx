import { Suspense, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Loader } from '@react-three/drei'
import { BookProvider } from './BookContext'
import { LEAF_COUNT } from './bookConfig'
import { Scene } from './components/Scene'
import { Overlay } from './components/Overlay'
import { CosmicBackdrop } from './components/CosmicBackdrop'
import './App.css'

function LoadingScreen() {
  return (
    <div className="boot">
      <div className="boot__mark">W+K</div>
      <div className="boot__line">
        <span />
      </div>
      <p>Opening portfolio…</p>
    </div>
  )
}

export default function App() {
  const [ready, setReady] = useState(false)

  return (
    <BookProvider totalLeaves={LEAF_COUNT}>
      <div className="app">
        <CosmicBackdrop />
        <Canvas
          className="book-canvas"
          shadows
          dpr={[1, 1.75]}
          camera={{ position: [3.2, 2.1, 4.6], fov: 38, near: 0.1, far: 60 }}
          gl={{ antialias: true, alpha: true }}
          onCreated={({ gl }) => {
            gl.setClearColor(0x000000, 0)
            requestAnimationFrame(() => setReady(true))
          }}
        >
          <Suspense fallback={null}>
            <Scene />
          </Suspense>
        </Canvas>

        <Overlay />
        <Loader
          containerStyles={{ background: '#070707' }}
          innerStyles={{ width: 160, background: 'rgba(255,255,255,0.12)' }}
          barStyles={{ background: '#f2f0eb', height: 2 }}
          dataStyles={{
            color: 'rgba(242,240,235,0.6)',
            fontFamily: 'Archivo, sans-serif',
            fontSize: 11,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
          }}
          dataInterpolation={(p) => `Loading ${p.toFixed(0)}%`}
        />

        {!ready && <LoadingScreen />}
      </div>
    </BookProvider>
  )
}
