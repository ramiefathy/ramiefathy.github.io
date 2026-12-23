import { useId } from 'react';
import { ICONS } from '../lib/icons.js';

const Icon = ({ name }) => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    <path d={ICONS[name]} />
  </svg>
);

/** The mark: one field of view, half in each stain, split along the junction. */
export const Mark = () => {
  const clipId = `mark-field-${useId().replace(/:/g, '')}`;
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <clipPath id={clipId}><circle cx="16" cy="16" r="14" /></clipPath>
      <g clipPath={`url(#${clipId})`}>
        <path fill="#fdf1f5" d="M0 0h16v32H0z" />
        <path fill="#080c1d" d="M16 0h16v32H16z" />
        <path fill="#ea7ba0" d="M0 14c4 0 4 7 8 7s4-7 8-7v18H0Z" />
        <path fill="#1d3a5c" d="M16 14c4 0 4 7 8 7s4-7 8-7v18H16Z" />
        <path fill="none" stroke="#3a3089" strokeWidth="2.6" d="M0 14c4 0 4 7 8 7s4-7 8-7" />
        <path fill="none" stroke="#a5ef86" strokeWidth="2.6" d="M16 14c4 0 4 7 8 7s4-7 8-7" />
      </g>
      <circle cx="16" cy="16" r="14.500" fill="none" stroke="currentColor" strokeWidth="2.2" />
    </svg>
  );
};

/** The stain switch shows what you would get: the other half filled in. */
export const StainIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" focusable="false">
    <circle cx="12" cy="12" r="8.600" />
    <path fill="currentColor" stroke="none" d="M12 3.400a8.600 8.600 0 0 1 0 17.200c0-2.900-2.600-2.900-2.600-5.700S12 12 12 9.100s0-2.800 0-5.700Z" />
  </svg>
);

export default Icon;
