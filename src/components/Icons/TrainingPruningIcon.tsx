import * as React from "react"

const TrainingPruningIcon = ({ size = 24, ...props }) => (
  <svg
    width={size}
    height={size}
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 100 100"
    {...props}
  >
    <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="4"/>
    
    {/* Plant branch */}
    <path d="M35 65 Q40 55, 45 50 Q50 45, 55 50" fill="none" stroke="currentColor" strokeWidth="2"/>
    
    {/* Leaves on branch */}
    <path d="M40 50 Q35 45, 40 45 Q45 45, 42 52" fill="currentColor"/>
    <path d="M50 48 Q45 43, 50 43 Q55 43, 52 50" fill="currentColor"/>
    <path d="M58 52 Q53 47, 58 47 Q63 47, 60 54" fill="currentColor"/>
    
    {/* Pruning shears/scissors */}
    <g transform="translate(60,35) rotate(45)">
      {/* Upper blade */}
      <path d="M0 0 L12 0 L10 4 L-2 4 Z" fill="none" stroke="currentColor" strokeWidth="1.5"/>
      {/* Lower blade */}
      <path d="M0 8 L12 8 L10 4 L-2 4 Z" fill="none" stroke="currentColor" strokeWidth="1.5"/>
      {/* Pivot point */}
      <circle cx="10" cy="4" r="1" fill="currentColor"/>
      {/* Handles */}
      <line x1="-2" y1="2" x2="-8" y2="2" stroke="currentColor" strokeWidth="1.5"/>
      <line x1="-2" y1="6" x2="-8" y2="6" stroke="currentColor" strokeWidth="1.5"/>
    </g>
    
    {/* Cut marks */}
    <line x1="52" y1="48" x2="56" y2="44" stroke="currentColor" strokeWidth="1" strokeDasharray="2,1"/>
  </svg>
)

export default TrainingPruningIcon
