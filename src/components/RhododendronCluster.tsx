import rhododendronSpray from '../assets/images/rhododendron_corner_spray_1798274166187.jpg';

interface RhododendronClusterProps {
  className?: string;
  variant?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  size?: 'sm' | 'md' | 'lg';
}

export default function RhododendronCluster({
  className = '',
  variant = 'bottom-left',
  size = 'md',
}: RhododendronClusterProps) {
  const isTop = variant.startsWith('top');
  const isRight = variant.endsWith('right');
  const swayClass = isTop ? 'rhododendron-sway-top' : 'rhododendron-sway';

  const sizeClass =
    size === 'sm'
      ? 'h-32 w-32 sm:h-40 sm:w-40 lg:h-44 lg:w-44'
      : size === 'lg'
        ? 'h-40 w-40 sm:h-52 sm:w-52 lg:h-60 lg:w-60'
        : 'h-36 w-36 sm:h-44 sm:w-44 lg:h-52 lg:w-52';

  const flipStyle = {
    scale: `${isRight ? -1 : 1} ${isTop ? -1 : 1}`,
    transformOrigin: 'center center',
  } as const;

  return (
    <img
      src={rhododendronSpray}
      alt=""
      aria-hidden="true"
      width={512}
      height={512}
      decoding="async"
      referrerPolicy="no-referrer"
      style={flipStyle}
      className={`pointer-events-none select-none object-contain ${sizeClass} ${swayClass} rhododendron-photo-blend ${className}`}
    />
  );
}
