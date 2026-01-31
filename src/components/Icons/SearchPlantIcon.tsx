import * as React from "react"

const SearchPlantIcon = ({ size = 24, ...props }) => (
  <svg
    width={size}
    height={size}
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 100 100"
    {...props}
  >
    <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="4"/>
    
    {/* Magnifying glass lens */}
    <circle cx="45" cy="40" r="18" fill="none" stroke="currentColor" strokeWidth="2.5"/>
    
    {/* Magnifying glass handle */}
    <line x1="58" y1="53" x2="70" y2="65" stroke="currentColor" strokeWidth="2.5"/>
    
    {/* Plant inside magnifying glass - stem */}
    <line x1="45" y1="35" x2="45" y2="48" stroke="currentColor" strokeWidth="1.5"/>
    
    {/* Plant leaves */}
    <path d="M40 32 Q35 28, 40 30 Q45 32, 42 35" fill="currentColor"/>
    <path d="M50 32 Q55 28, 50 30 Q45 32, 48 35" fill="currentColor"/>
    
    {/* Small plant details */}
    <path d="M42 38 Q38 36, 42 37" fill="none" stroke="currentColor" strokeWidth="1"/>
    <path d="M48 38 Q52 36, 48 37" fill="none" stroke="currentColor" strokeWidth="1"/>
  </svg>
)

export default SearchPlantIcon
