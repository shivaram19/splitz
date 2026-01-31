import { motion } from 'framer-motion';

export function AmbientBackground() {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
      <motion.div
        animate={{
          x: [0, 20, -10, 30, 0],
          y: [0, -30, 20, 10, 0],
          scale: [1, 1.1, 0.95, 1.05, 1],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="absolute -top-24 -right-24 w-72 h-72 rounded-full 
                   bg-accent-purple/40 blur-[80px]"
      />
      <motion.div
        animate={{
          x: [0, -20, 10, -30, 0],
          y: [0, 20, -30, 10, 0],
          scale: [1, 0.95, 1.1, 1.05, 1],
        }}
        transition={{
          duration: 25,
          repeat: Infinity,
          ease: 'easeInOut',
          delay: 5,
        }}
        className="absolute bottom-1/4 -left-20 w-64 h-64 rounded-full 
                   bg-accent-pink/40 blur-[80px]"
      />
      <motion.div
        animate={{
          x: [0, 30, -20, 10, 0],
          y: [0, 10, -20, 30, 0],
          scale: [1, 1.05, 0.9, 1.1, 1],
        }}
        transition={{
          duration: 30,
          repeat: Infinity,
          ease: 'easeInOut',
          delay: 10,
        }}
        className="absolute top-1/2 -right-16 w-56 h-56 rounded-full 
                   bg-accent-violet/40 blur-[80px]"
      />
    </div>
  );
}
