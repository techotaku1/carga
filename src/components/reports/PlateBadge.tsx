// Renders a plate like the yellow plates on Colombian cargo trucks.
export const PlateBadge = (props: { plate: string; size?: 'sm' | 'md' }) => (
  <span
    className={`inline-flex items-center rounded-[3px] border border-[#14161b] bg-[#f5c518] leading-none font-bold tracking-[0.08em] whitespace-nowrap text-[#14161b] normal-case ${
      props.size === 'sm' ? 'px-1 py-0.5 text-[9px]' : 'px-1.5 py-1 text-xs'
    }`}
  >
    {props.plate}
  </span>
);
