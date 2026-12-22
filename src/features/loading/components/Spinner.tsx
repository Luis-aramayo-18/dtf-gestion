import { motion } from 'framer-motion';

interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function Spinner({ size = 'md', className = '' }: SpinnerProps) {
  const dimensions = {
    sm: 32,
    md: 48,
    lg: 64,
  }[size];

  const strokeWidth = {
    sm: 3.5,
    md: 5,
    lg: 6.5,
  }[size];

  const center = dimensions / 2;
  const radius = center - strokeWidth;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className={`inline-flex items-center justify-center ${className}`}>
      <motion.svg
        width={dimensions}
        height={dimensions}
        viewBox={`0 0 ${dimensions} ${dimensions}`}
        animate={{ rotate: 360 }}
        transition={{
          duration: 2, 
          repeat: Infinity,
          ease: 'linear',
        }}
      >
        <motion.circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          className="text-orange-500"
          strokeDasharray={circumference}
          animate={{
            strokeDashoffset: [circumference, circumference * 0.25, circumference],
          }}
          transition={{
            duration: 1.8,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      </motion.svg>
    </div>
  );
}