import React, { useState, useEffect, useRef } from 'react';
import { Parallax } from 'react-parallax';
import Confetti from 'react-confetti';
import { useWindowSize } from 'react-use';
import { useInView } from 'react-intersection-observer';
import { motion, useScroll, useTransform } from 'framer-motion';
import CursorTrail from './CursorTrail';
import './App.css';

// A simple hook to simulate a typewriter effect
const useTypewriter = (text, speed = 50, start = false) => {
  const [displayedText, setDisplayedText] = useState('');

  useEffect(() => {
    if (!start) return;

    let i = 0;
    const intervalId = setInterval(() => {
      setDisplayedText((prev) => prev + text.charAt(i));
      i++;
      if (i >= text.length) {
        clearInterval(intervalId);
      }
    }, speed);

    return () => clearInterval(intervalId);
  }, [text, speed, start]);

  return displayedText;
};

// Component for individual animated countdown numbers with circular progress
const CountdownItem = ({ label, value, max }) => {
  const percentage = (value / max) * 100;
  // Circumference for SVG circle (r=40)
  const circumference = 2 * Math.PI * 40;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="countdown-item">
      <svg className="progress-ring" width="100" height="100">
        <circle className="progress-ring-circle bg" stroke="rgba(255,255,255,0.1)" strokeWidth="6" fill="transparent" r="40" cx="50" cy="50" />
        <circle
          className="progress-ring-circle fg"
          stroke="#ff416c"
          strokeWidth="6"
          fill="transparent"
          r="40" cx="50" cy="50"
          style={{ strokeDasharray: circumference, strokeDashoffset }}
        />
      </svg>
      <div className="countdown-value-container">
        <span className="countdown-value" key={value}>{value < 10 ? `0${value}` : value}</span>
      </div>
      <span className="countdown-label">{label}</span>
    </div>
  );
};


// Sample placeholder images. In a real app, replace these with actual photos.
const memories = [
  "/my photo.jpg",
  "/photo1.jpg",
  "/photo2.jpg",
  "/photo3.jpg",
  "/photo4.jpg",
  "/photo5.jpg",
  "/photo6.jpg",
  "/photo7.jpg",
];

const specialMessageLines = [
  "To the most wonderful person I know,",
  "Every moment with you is a treasure.",
  "Your smile brightens up my darkest days.",
  "I am so grateful for all our beautiful memories together.",
  "Thank you for simply being you.",
  "Wishing you a year filled with endless joy and love.",
  "Happy Birthday, Rima! ❤️"
];

function App() {
  const { width, height } = useWindowSize();
  const [showContent, setShowContent] = useState(false);
  const [isFlipped, setIsFlipped] = useState(false);
  const [showSurprise, setShowSurprise] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);

  // Confetti state
  const [showConfetti, setShowConfetti] = useState(false);

  // Countdown State
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const birthdayDateStr = "2026-06-28T00:00:00"; // Assuming the coming birthday

  // Final Surprise State
  const [showFinalSurprise, setShowFinalSurprise] = useState(false);

  // Use Intersection Observer to detect when the Final Message section enters the viewport
  const { ref: messageRef, inView: messageInView } = useInView({
    triggerOnce: true, // Only trigger animation once
    threshold: 0.3,    // Trigger when 30% of the section is visible
  });

  const audioRef = useRef(null);
  const contentRef = useRef(null);

  const message = `Happy Birthday Rima!\n\nI hope this special day brings you all the joy and happiness you deserve.\nYou are an amazing person, and I'm so glad to have you in my life.\n\nMay all your dreams come true!\n\nWith lots of love ❤️`;
  const typewrittenText = useTypewriter(message, 60, isFlipped);

  // --- Scroll Animations Setup ---
  const { scrollYProgress } = useScroll();

  // Background color gradient that shifts based on scroll progression
  const bgGradient = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    [
      "linear-gradient(135deg, #0f172a, #1e1b4b, #31113b)", // Top
      "linear-gradient(135deg, #31113b, #4a044e, #1e1b4b)", // Middle
      "linear-gradient(135deg, #1e1b4b, #0f172a, #31113b)"  // Bottom
    ]
  );

  // Initial mount animations
  useEffect(() => {
    const timer = setTimeout(() => setShowContent(true), 100);
    return () => clearTimeout(timer);
  }, []);

  // Confetti trigger
  useEffect(() => {
    if (messageInView) {
      setShowConfetti(true);
      // Stop confetti after 5 seconds but keep the fireworks animation running in CSS
      const timer = setTimeout(() => setShowConfetti(false), 5000);
      return () => clearTimeout(timer);
    }
  }, [messageInView]);

  // Countdown timer logic
  useEffect(() => {
    const calculateTimeLeft = () => {
      const difference = +new Date(birthdayDateStr) - +new Date();
      let newTimeLeft = { days: 0, hours: 0, minutes: 0, seconds: 0 };

      if (difference > 0) {
        newTimeLeft = {
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60),
        };
      }
      setTimeLeft(newTimeLeft);
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(timer);
  }, [birthdayDateStr]);


  const handleOpenSurprise = () => {
    setShowSurprise(true);
    if (audioRef.current) {
      audioRef.current.play().then(() => {
        setIsPlaying(true);
      }).catch(e => console.log("Audio play failed:", e));
    }
  };

  const toggleAudio = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play().catch(e => console.log(e));
      }
      setIsPlaying(!isPlaying);
    }
  };

  const scrollDown = () => {
    contentRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleFinalSurpriseClick = () => {
    setShowFinalSurprise(true);
  };

  const closeFinalSurprise = () => {
    setShowFinalSurprise(false);
  };

  return (
    <motion.div
      className="app-container"
      style={{ background: bgGradient }}
    >
      <CursorTrail />
      {/* Background Audio */}
      <audio
        ref={audioRef}
        src="https://cdn.pixabay.com/download/audio/2022/10/24/audio_3a7d45e486.mp3?filename=happy-birthday-music-box-12345.mp3"
        loop
      />

      {/* Confetti (appears when messageInView is true) */}
      {showConfetti && (
        <Confetti
          width={width}
          height={height}
          recycle={false}
          numberOfPieces={500}
          gravity={0.15}
          style={{ position: 'fixed', zIndex: 9999 }}
        />
      )}

      {/* Music Toggle Button */}
      {showSurprise && (
        <button className="music-toggle" onClick={toggleAudio} title={isPlaying ? "Pause Music" : "Play Music"}>
          {isPlaying ? '🎵 🔊' : '🎵 🔇'}
        </button>
      )}

      {/* --- Landing Section --- */}
      {!showSurprise ? (
        <div className="hero-section">
          {/* Floating balloons background */}
          <div className="balloons-container">
            {[...Array(15)].map((_, i) => (
              <div key={i} className={`balloon balloon-${i + 1}`}>❤️‍🩹❣️</div>
            ))}
          </div>

          <motion.div
            className={`content ${showContent ? 'show' : ''}`}
            initial={{ opacity: 0, y: 60 }}
            animate={{ opacity: showContent ? 1 : 0, y: showContent ? 0 : 60 }}
            transition={{ duration: 1.2, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <motion.h1
              className="main-title"
              initial={{ scale: 0.75, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 80, damping: 14, delay: 0.2 }}
            >
              Happy Birthday Rima❤️ 🎉
            </motion.h1>
            <motion.p
              className="subtitle"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 1, ease: [0.25, 0.46, 0.45, 0.94] }}
            >
              A small surprise made with love
            </motion.p>
            <motion.button
              className="glow-button"
              onClick={handleOpenSurprise}
              whileHover={{ scale: 1.07, y: -4 }}
              whileTap={{ scale: 0.93 }}
              transition={{ type: 'spring', stiffness: 400, damping: 20 }}
            >
              Open Your Surprise
            </motion.button>
          </motion.div>
        </div>
      ) : (
        <>
          {/* --- Surprise Section --- */}
          <div className="surprise-section">
            <div className="hearts-container">
              {[...Array(20)].map((_, i) => (
                <div key={i} className={`heart heart-${i + 1}`}>💖</div>
              ))}
            </div>

            {/* 3D Flip Card */}
            <div className="scene">
              <div className={`card ${isFlipped ? 'is-flipped' : ''}`} onClick={() => setIsFlipped(true)}>
                <div className="card-face card-front">
                  <h2>Click to open your card ✨</h2>
                  <div className="envelope-icon">✉️</div>
                </div>

                <div className="card-face card-back">
                  <div className="typewriter-content">
                    <p>{typewrittenText}</p>
                    <span className="cursor">|</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Scroll indicator (visible after card is flipped) */}
            {isFlipped && (
              <div className="scroll-indicator" onClick={scrollDown}>
                <p>Scroll for more</p>
                <div className="chevron"></div>
                <div className="chevron"></div>
                <div className="chevron"></div>
              </div>
            )}
          </div>

          <div ref={contentRef}>
            {/* --- Countdown Timer Section --- */}
            {isFlipped && (
              <motion.div
                className="countdown-section"
                initial={{ opacity: 0, y: 60 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ type: 'spring', stiffness: 60, damping: 18, duration: 1.2 }}
              >
                <h2 className="section-title">Counting down the moments...</h2>
                <div className="countdown-container">
                  <CountdownItem label="Days" value={timeLeft.days} max={365} />
                  <CountdownItem label="Hours" value={timeLeft.hours} max={24} />
                  <CountdownItem label="Minutes" value={timeLeft.minutes} max={60} />
                  <CountdownItem label="Seconds" value={timeLeft.seconds} max={60} />
                </div>
              </motion.div>
            )}

            {/* --- Memory Gallery Section --- */}
            {isFlipped && (
              <div className="gallery-section">
                <Parallax
                  blur={2}
                  bgImage="https://images.unsplash.com/photo-1533174000243-b268df1de405?q=80&w=2000"
                  bgImageAlt="Memories background"
                  strength={200}
                >
                  <div className="parallax-content">
                    <motion.h2
                      className="gallery-title"
                      initial={{ opacity: 0, scale: 0.85, y: 30 }}
                      whileInView={{ opacity: 1, scale: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ type: 'spring', stiffness: 70, damping: 16 }}
                    >
                      Our Beautiful Memories ✨
                    </motion.h2>

                    <div className="photo-grid">
                      {memories.map((imgUrl, idx) => (
                        <motion.div
                          key={idx}
                          className="photo-item"
                          onClick={() => setSelectedImage(imgUrl)}
                          initial={{ opacity: 0, y: 40, scale: 0.95 }}
                          whileInView={{ opacity: 1, y: 0, scale: 1 }}
                          viewport={{ once: true, margin: '-40px' }}
                          transition={{ type: 'spring', stiffness: 80, damping: 18, delay: idx * 0.08 }}
                          whileHover={{ scale: 1.06, y: -8 }}
                          whileTap={{ scale: 0.97 }}
                        >
                          <img src={imgUrl} alt={`Memory ${idx + 1}`} loading="lazy" />
                          <div className="photo-overlay">
                            <span>View</span>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </Parallax>
              </div>
            )}

            {/* --- Special Message Section --- */}
            {isFlipped && (
              <div className="final-message-section" ref={messageRef}>
                {/* Fireworks CSS Background effect */}
                <div className="fireworks-container">
                  {messageInView && (
                    <>
                      <div className="firework"></div>
                      <div className="firework"></div>
                      <div className="firework"></div>
                      <div className="firework"></div>
                    </>
                  )}
                </div>

                <div className={`message-box ${messageInView ? 'visible' : ''}`}>
                  {specialMessageLines.map((line, index) => (
                    <motion.p
                      key={index}
                      className="message-line"
                      initial={{ opacity: 0, y: 30, filter: 'blur(4px)' }}
                      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                      viewport={{ once: true, margin: '-40px' }}
                      transition={{ delay: index * 0.7, duration: 0.9, ease: [0.25, 0.46, 0.45, 0.94] }}
                    >
                      {line}
                    </motion.p>
                  ))}
                </div>

                {/* Final Surprise Trigger Button */}
                <div className={`final-trigger-wrapper ${messageInView ? 'visible' : ''}`}>
                  <button className="final-glow-button" onClick={handleFinalSurpriseClick}>
                    Click for Final Surprise 🎁
                  </button>
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {/* --- Final Surprise Overlay --- */}
      {showFinalSurprise && (
        <div className="final-surprise-overlay">
          {/* Background glowing particles */}
          <div className="particles-container">
            {[...Array(30)].map((_, i) => (
              <div key={i} className={`particle particle-${i + 1}`}></div>
            ))}
          </div>

          {/* Floating Hearts */}
          <div className="hearts-container overlay-hearts">
            {[...Array(20)].map((_, i) => (
              <div key={i} className={`heart heart-${i + 1}`}>💖</div>
            ))}
          </div>

          {/* Fireworks */}
          <div className="fireworks-container overlay-fireworks">
            <div className="firework"></div>
            <div className="firework"></div>
            <div className="firework"></div>
            <div className="firework"></div>
            <div className="firework"></div>
            <div className="firework"></div>
          </div>

          {/* Central Animated Message */}
          <div className="final-surprise-content">
            <h1 className="final-special-message">You Are Special 💖</h1>
            <button className="close-final-surprise" onClick={closeFinalSurprise}>✕</button>
          </div>
        </div>
      )}

      {/* --- Image Modal --- */}
      {selectedImage && (
        <div className="modal-overlay" onClick={() => setSelectedImage(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="close-modal" onClick={() => setSelectedImage(null)}>✕</button>
            <img src={selectedImage} alt="Expanded memory" className="expanded-image" />
          </div>
        </div>
      )}
    </motion.div>
  );
}

export default App;
