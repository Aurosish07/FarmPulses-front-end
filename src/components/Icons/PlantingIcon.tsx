import * as React from "react"

const PlantingIcon = ({ size = 24, ...props }) => (
  <svg
    width={size}
    height={size}
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 100 100"
    {...props}
  >
    <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="4"/>
    
    {/* Shovel handle */}
    <line x1="45" y1="25" x2="45" y2="65" stroke="currentColor" strokeWidth="2"/>
    
    {/* Shovel blade */}
    <path d="M40 65 L50 65 L48 75 L42 75 Z" fill="currentColor"/>
    
    {/* Shovel grip */}
    <ellipse cx="45" cy="27" rx="6" ry="3" fill="none" stroke="currentColor" strokeWidth="2"/>
    
    {/* Plant stem */}
    <line x1="65" y1="50" x2="65" y2="75" stroke="currentColor" strokeWidth="2"/>
    
    {/* Left leaf */}
    <path d="M55 45 Q50 35, 60 40 Q65 45, 60 50 Z" fill="currentColor"/>
    
    {/* Right leaf */}
    <path d="M75 45 Q80 35, 70 40 Q65 45, 70 50 Z" fill="currentColor"/>
    
    {/* Ground line */}
    <line x1="30" y1="75" x2="85" y2="75" stroke="currentColor" strokeWidth="3"/>
  </svg>
)

export default PlantingIcon
