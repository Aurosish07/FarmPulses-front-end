import * as React from "react"

const NutrientTestIcon = ({ size = 24, ...props }) => (
  <svg
    width={size}
    height={size}
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 100 100"
    {...props}
  >
    <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="4"/>
    
    {/* Test tube */}
    <rect x="45" y="35" width="10" height="40" rx="5" fill="none" stroke="currentColor" strokeWidth="2"/>
    
    {/* Test tube rim */}
    <rect x="43" y="35" width="14" height="3" rx="1" fill="none" stroke="currentColor" strokeWidth="2"/>
    
    {/* Liquid level */}
    <rect x="46" y="55" width="8" height="19" rx="4" fill="currentColor"/>
    
    {/* Measurement marks */}
    <line x1="40" y1="40" x2="43" y2="40" stroke="currentColor" strokeWidth="1"/>
    <line x1="40" y1="45" x2="43" y2="45" stroke="currentColor" strokeWidth="1"/>
    <line x1="40" y1="50" x2="43" y2="50" stroke="currentColor" strokeWidth="1"/>
    <line x1="40" y1="55" x2="43" y2="55" stroke="currentColor" strokeWidth="1"/>
    <line x1="40" y1="60" x2="43" y2="60" stroke="currentColor" strokeWidth="1"/>
    
    {/* Plant/leaf growing from tube */}
    <path d="M50 30 Q45 25, 50 20 Q55 25, 50 30" fill="currentColor"/>
    <line x1="50" y1="30" x2="50" y2="35" stroke="currentColor" strokeWidth="1.5"/>
  </svg>
)

export default NutrientTestIcon
