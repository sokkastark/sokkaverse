import React, { useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import FilmStripGallery from "./FilmStripGallery";
import "./CinematicMind.css";

const CinematicMind = () => {
  const navigate = useNavigate();
  const scrollRef = useRef(null);

  // Framer Motion scroll-based animation
  const { scrollXProgress } = useScroll({ container: scrollRef });

  // Parallax layers move at different speeds
  const bgX = useTransform(scrollXProgress, [0, 1], ["0%", "-40%"]);
  const midX = useTransform(scrollXProgress, [0, 1], ["0%", "-80%"]);
  const frontX = useTransform(scrollXProgress, [0, 1], ["0%", "-120%"]);

  return (
    <div className="cinematic-container">
      {/* Background Layers */}
      <motion.div className="parallax-layer bg" style={{ x: bgX }} />
      <motion.div className="parallax-layer mid" style={{ x: midX }} />
      <motion.div className="parallax-layer front" style={{ x: frontX }} />

      {/* Scrollable Reel Area */}
      <div className="cinematic-reel" ref={scrollRef}>
        {/* Scene 1 — Frame */}
        <section className="scene scene-frame">
          <h1>I. The Frame (Photography)</h1>
          <p>// Mastering light, post-processing, and visual precision.</p>
          <FilmStripGallery />
        </section>

        {/* Scene 2 — Sequence */}
        <section className="scene scene-sequence">
          <h1>II. The Sequence (Videography)</h1>
          <p>// Storytelling through motion, rhythm, and emotion.</p>
        </section>

        {/* Scene 3 — Vision */}
        <section className="scene scene-vision">
          <h1>III. The Vision (Director’s Mind)</h1>
          <p>// Where film ideas and creative consultation are born.</p>
        </section>
      </div>

      {/* Overlayed HUD */}
      <motion.div
        className="director-overlay"
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.4 }}
      >
        <p className="overlay-label">// DIRECTOR'S NOTES</p>
        <p className="overlay-text">
          Scroll → to explore the cinematic world.
        </p>
      </motion.div>

      {/* Back Button */}
      <motion.button
        className="cinematic-back-btn"
        onClick={() => navigate("/")}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
      >
        ← Back to Galaxy
      </motion.button>
    </div>
  );
};

export default CinematicMind;
