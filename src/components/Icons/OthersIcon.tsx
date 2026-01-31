import * as React from "react"

const OthersIcon = ({ size = 24, ...props }) => (
  <svg
    width={size}
    height={size}
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 100 100"
    {...props}
  >
    <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="4"/>
    
    {/* Spiral pattern */}
    <path 
      d="M50 50 Q65 50, 65 35 Q65 20, 50 20 Q35 20, 35 35 Q35 50, 50 50 Q65 50, 65 35 Q65 50, 50 50 Q35 50, 35 35 Q35 65, 50 65 Q65 65, 65 50 Q65 35, 50 35 Q50 50, 50 50" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2.5"
    />
    
    {/* Simplified concentric spiral */}
    <circle cx="50" cy="50" r="25" fill="none" stroke="currentColor" strokeWidth="2"/>
    <circle cx="50" cy="50" r="18" fill="none" stroke="currentColor" strokeWidth="2"/>
    <circle cx="50" cy="50" r="11" fill="none" stroke="currentColor" strokeWidth="2"/>
    <circle cx="50" cy="50" r="4" fill="none" stroke="currentColor" strokeWidth="2"/>
  </svg>
)

export default OthersIcon
