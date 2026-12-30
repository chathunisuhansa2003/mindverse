import { useState } from 'react'
import MindCore from './components/MindCore'
import './App.css'

export default function App() {
  const [entered, setEntered] = useState(false)

  return (
    <main className={`mindverse ${entered ? 'awakened' : ''}`}>

      <div className="universe">
        <MindCore entered={entered} />
      </div>

      <div className="ambient-glow" />

      <header className="navigation">
        <a
          href="#home"
          className="logo"
          onClick={() => setEntered(false)}
        >
          <span className="logo-symbol">✧</span>
          MINDVERSE
        </a>
      </header>

      <section className="hero" id="home">
        <div className="hero-content" key={String(entered)}>

          <h1>
            {entered ? (
              <>
                The Mind
                <span>Core.</span>
              </>
            ) : (
              <>
                Enter my
                <span>imagination.</span>
              </>
            )}
          </h1>

          <p className="description">
            {entered
              ? 'You have awakened the heart of MINDVERSE.'
              : 'A universe shaped by curiosity, creativity and the infinite possibilities of the human mind.'}
          </p>

          <button
            className="portal-button"
            onClick={() => setEntered(!entered)}
          >
            <span>
              {entered ? 'Return to entrance' : 'Enter the universe'}
            </span>

            <span className="button-arrow">↗</span>
          </button>

        </div>
      </section>

      <div className="bottom-line">
        <span>IMAGINATION HAS NO BOUNDARIES.</span>
      </div>

    </main>
  )
}