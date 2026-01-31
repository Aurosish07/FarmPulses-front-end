import * as React from "react"

const WarehouseIcon = ({ size = 24, ...props }) => (
  <svg
    width={size}
    height={size}
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 100 100"
    {...props}
  >
    <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="4"/>
    
    {/* Warehouse roof */}
    <path d="M25 45 L50 25 L75 45" fill="none" stroke="currentColor" strokeWidth="2"/>
    
    {/* Warehouse walls */}
    <rect x="25" y="45" width="50" height="30" fill="none" stroke="currentColor" strokeWidth="2"/>
    
    {/* Door */}
    <rect x="40" y="60" width="20" height="15" fill="none" stroke="currentColor" strokeWidth="2"/>
    
    {/* Door handle */}
    <circle cx="57" cy="67" r="1.5" fill="currentColor"/>
    
    {/* Roof support beam */}
    <line x1="50" y1="25" x2="50" y2="45" stroke="currentColor" strokeWidth="1"/>
    
    {/* Side supports */}
    <line x1="25" y1="45" x2="30" y2="40" stroke="currentColor" strokeWidth="2"/>
    <line x1="75" y1="45" x2="70" y2="40" stroke="currentColor" strokeWidth="2"/>
    
    {/* Window */}
    <circle cx="50" cy="35" r="3" fill="none" stroke="currentColor" strokeWidth="1.5"/>
  </svg>
)

export default WarehouseIcon
