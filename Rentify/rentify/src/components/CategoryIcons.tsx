interface CategoryIconProps {
  type: 'suv' | 'sedan' | 'hatchback' | 'van' | 'luxury';
  className?: string;
}

export function CategoryIcons({ type, className = 'h-8 w-8' }: CategoryIconProps) {
  const icons: Record<string, JSX.Element> = {
    suv: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 32" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M4 24h4m48 0h4M12 24a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm40 0a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" />
        <path d="M8 20h-4a2 2 0 0 1-2-2v-4a2 2 0 0 1 1-1.7L10 8l12-4h20l10 6 8 4a2 2 0 0 1 1 1.7V18a2 2 0 0 1-2 2h-3" />
        <path d="M16 20h32" />
        <path d="M22 12V4M42 12l-8-6" />
      </svg>
    ),
    sedan: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 32" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M4 24h4m48 0h4M12 24a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm40 0a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" />
        <path d="M8 20H4a2 2 0 0 1-2-2v-4l6-2 10-8h18l12 8 10 2v4a2 2 0 0 1-2 2h-3" />
        <path d="M16 20h32" />
        <path d="M20 12V4M38 12l6-8" />
      </svg>
    ),
    hatchback: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 32" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M4 24h4m48 0h4M12 24a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm40 0a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" />
        <path d="M8 20H4a2 2 0 0 1-2-2v-4l6-2 10-6h16l14 4 10 4v4a2 2 0 0 1-2 2h-3" />
        <path d="M16 20h32" />
        <path d="M20 12V6M46 12l4-2" />
      </svg>
    ),
    van: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 32" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M4 24h4m48 0h4M12 24a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm40 0a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" />
        <path d="M8 20H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h36l14 6 8 4v4a2 2 0 0 1-2 2h-3" />
        <path d="M16 20h32" />
        <path d="M24 4v8M36 4v8M50 12l6 2" />
      </svg>
    ),
    luxury: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 32" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M4 24h4m48 0h4M12 24a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm40 0a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" />
        <path d="M8 20H4a2 2 0 0 1-2-2v-4l6-2 8-8h22l10 8 8 2v4a2 2 0 0 1-2 2h-3" />
        <path d="M16 20h32" />
        <path d="M18 12V4M40 12l8-8" />
        <path d="M30 8l2-4 2 4" />
      </svg>
    ),
  };

  return icons[type] || null;
}
