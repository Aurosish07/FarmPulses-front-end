import * as React from "react"

const WeatherIcon = ({ size = 24, ...props }) => (
  <svg
    width={size}
    height={size}
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 100 100"
    {...props}
  >
    <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="4"/>
    
    {/* Sun center */}
    <circle cx="50" cy="50" r="12" fill="none" stroke="currentColor" strokeWidth="2"/>
    
    {/* Sun rays - main directions */}
    <line x1="50" y1="25" x2="50" y2="18" stroke="currentColor" strokeWidth="2.5"/>
    <line x1="50" y1="75" x2="50" y2="82" stroke="currentColor" strokeWidth="2.5"/>
    <line x1="25" y1="50" x2="18" y2="50" stroke="currentColor" strokeWidth="2.5"/>
    <line x1="75" y1="50" x2="82" y2="50" stroke="currentColor" strokeWidth="2.5"/>
    
    {/* Sun rays - diagonal */}
    <line x1="32.3" y1="32.3" x2="27.6" y2="27.6" stroke="currentColor" strokeWidth="2"/>
    <line x1="67.7" y1="32.3" x2="72.4" y2="27.6" stroke="currentColor" strokeWidth="2"/>
    <line x1="32.3" y1="67.7" x2="27.6" y2="72.4" stroke="currentColor" strokeWidth="2"/>
    <line x1="67.7" y1="67.7" x2="72.4" y2="72.4" stroke="currentColor" strokeWidth="2"/>
    
    {/* Additional shorter rays */}
    <line x1="50" y1="30" x2="50" y2="28" stroke="currentColor" strokeWidth="1.5"/>
    <line x1="50" y1="70" x2="50" y2="72" stroke="currentColor" strokeWidth="1.5"/>
    <line x1="30" y1="50" x2="28" y2="50" stroke="currentColor" strokeWidth="1.5"/>
    <line x1="70" y1="50" x2="72" y2="50" stroke="currentColor" strokeWidth="1.5"/>
    
    {/* Diagonal shorter rays */}
    <line x1="35.8" y1="35.8" x2="34.4" y2="34.4" stroke="currentColor" strokeWidth="1.5"/>
    <line x1="64.2" y1="35.8" x2="65.6" y2="34.4" stroke="currentColor" strokeWidth="1.5"/>
    <line x1="35.8" y1="64.2" x2="34.4" y2="65.6" stroke="currentColor" strokeWidth="1.5"/>
    <line x1="64.2" y1="64.2" x2="65.6" y2="65.6" stroke="currentColor" strokeWidth="1.5"/>
  </svg>
)

export default WeatherIcon
