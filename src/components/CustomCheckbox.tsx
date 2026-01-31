import React from 'react';

interface CustomCheckboxProps {
  checked: boolean;
  disabled?: boolean;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  label: string;
  value: string;
}

const CustomCheckbox: React.FC<CustomCheckboxProps> = ({
  checked,
  disabled,
  onChange,
  label,
  value,
}) => {
  return (
    <label className="flex items-center gap-2 cursor-pointer">
      <input
        type="checkbox"
        className="sr-only peer"
        checked={checked}
        disabled={disabled}
        onChange={onChange}
        value={value}
      />
      <div
        className={`
          w-4 h-4 border-2 rounded flex items-center justify-center 
          transition-colors duration-200
          peer-checked:bg-black peer-checked:border-black
          peer-disabled:peer-checked:bg-black peer-disabled:peer-checked:border-black
          ${disabled ? 'cursor-not-allowed border-gray-300' : 'cursor-pointer border-gray-500'}
        `}
      >
        <svg
          className={`
            w-3 h-3 text-white
            ${checked ? 'block' : 'hidden'}
          `}
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      </div>
      <span className={`text-sm ${disabled ? 'text-gray-400' : 'text-gray-700'}`}>
        {label}
      </span>
    </label>
  );
};

export default CustomCheckbox;
