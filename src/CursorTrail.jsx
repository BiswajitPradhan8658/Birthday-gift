import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './CursorTrail.css';

const CursorTrail = () => {
    const [trails, setTrails] = useState([]);
    const lastPos = useRef({ x: 0, y: 0 });

    useEffect(() => {
        const handleMouseMove = (e) => {
            const dx = e.clientX - lastPos.current.x;
            const dy = e.clientY - lastPos.current.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance > 15) {
                lastPos.current = { x: e.clientX, y: e.clientY };
                const size = 0.7 + Math.random() * 0.7;
                const newTrail = {
                    id: Date.now() + Math.random(),
                    x: e.clientX,
                    y: e.clientY,
                    emoji: '❤️',
                    size,
                };
                setTrails((prev) => [...prev, newTrail]);
                setTimeout(() => {
                    setTrails((prev) => prev.filter((t) => t.id !== newTrail.id));
                }, 900);
            }
        };

        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    return (
        <div className="cursor-trail-container">
            <AnimatePresence>
                {trails.map((trail) => (
                    <motion.div
                        key={trail.id}
                        className="cursor-heart"
                        initial={{ opacity: 0.9, scale: trail.size ?? 1, y: trail.y, x: trail.x }}
                        animate={{ opacity: 0, scale: (trail.size ?? 1) * 0.25, y: trail.y - 50, x: trail.x }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.9, ease: [0.25, 0.46, 0.45, 0.94] }}
                        style={{ position: 'fixed', pointerEvents: 'none', zIndex: 9998 }}
                    >
                        {trail.emoji}
                    </motion.div>
                ))}
            </AnimatePresence>
        </div>
    );
};

export default CursorTrail;
