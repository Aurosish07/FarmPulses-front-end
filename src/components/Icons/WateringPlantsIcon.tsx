import * as React from "react"

const WateringPlantsIcon = ({ size = 24, ...props }) => (
  <svg
    width={size}
    height={size}
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 100 100"
    {...props}
  >
    <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="4"/>
    
    {/* Watering can body */}
    <ellipse cx="55" cy="60" rx="18" ry="12" fill="none" stroke="currentColor" strokeWidth="2"/>
    
    {/* Watering can handle */}
    <path d="M73 55 Q80 50, 80 60 Q80 70, 73 65" fill="none" stroke="currentColor" strokeWidth="2"/>
    
    {/* Watering can spout */}
    <path d="M37 55 Q25 45, 30 40" fill="none" stroke="currentColor" strokeWidth="2"/>
    
    {/* Spout end/shower head */}
    <circle cx="30" cy="40" r="3" fill="none" stroke="currentColor" strokeWidth="1.5"/>
    
    {/* Water droplets */}
    <circle cx="25" cy="45" r="1" fill="currentColor"/>
    <circle cx="23" cy="48" r="1" fill="currentColor"/>
    <circle cx="27" cy="50" r="1" fill="currentColor"/>
    <circle cx="21" cy="52" r="1" fill="currentColor"/>
    <circle cx="25" cy="55" r="1" fill="currentColor"/>
    <circle cx="29" cy="53" r="1" fill="currentColor"/>
    <circle cx="31" cy="57" r="1" fill="currentColor"/>
    <circle cx="26" cy="59" r="1" fill="currentColor"/>
    <circle cx="22" cy="56" r="1" fill="currentColor"/>
    <circle cx="28" cy="62" r="1" fill="currentColor"/>
    
    {/* Watering can top/lid */}
    <ellipse cx="55" cy="48" rx="12" ry="4" fill="none" stroke="currentColor" strokeWidth="1.5"/>
    
    {/* Small plant being watered */}
    <line x1="35" y1="75" x2="35" y2="68" stroke="currentColor" strokeWidth="1.5"/>
    <path d="M32 70 Q30 68, 32 68 Q35 68, 33 72" fill="currentColor"/>
    <path d="M38 70 Q40 68, 38 68 Q35 68, 37 72" fill="currentColor"/>
  </svg>
)

export default WateringPlantsIcon
