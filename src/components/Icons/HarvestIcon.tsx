import * as React from "react"

const HarvestIcon = ({ size = 24, ...props }) => (
  <svg
    width={size}
    height={size}
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 100 100"
    {...props}
  >
    <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="4"/>
    
    {/* Hand/palm */}
    <path 
      d="M25 60 Q25 55, 30 55 L70 55 Q75 55, 75 60 L75 70 Q75 75, 70 75 L30 75 Q25 75, 25 70 Z" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2"
    />
    
    {/* Apple body */}
    <path 
      d="M45 30 Q40 25, 45 25 Q50 20, 55 25 Q60 25, 55 30 Q60 35, 55 45 Q50 50, 45 45 Q40 35, 45 30 Z" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2"
    />
    
    {/* Apple stem */}
    <line x1="50" y1="25" x2="50" y2="20" stroke="currentColor" strokeWidth="2"/>
    
    {/* Apple leaf */}
    <path d="M52 22 Q58 20, 55 25" fill="none" stroke="currentColor" strokeWidth="1.5"/>
    
    {/* Hand thumb */}
    <path d="M25 65 Q20 60, 25 55" fill="none" stroke="currentColor" strokeWidth="2"/>
    
    {/* Apple highlight */}
    <path d="M47 32 Q49 30, 51 32" fill="none" stroke="currentColor" strokeWidth="1"/>
  </svg>
)

export default HarvestIcon
