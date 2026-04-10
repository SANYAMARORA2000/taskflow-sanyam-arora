interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
}

const sizeMap = {
  sm: 16,
  md: 32,
  lg: 48,
} as const;

export default function LoadingSpinner({ size = 'md' }: LoadingSpinnerProps) {
  const pixels = sizeMap[size];

  return (
    <div className="spinner-container" role="status" aria-label="Loading">
      <div
        className="spinner"
        style={{ width: pixels, height: pixels }}
      />
      <span className="sr-only">Loading...</span>
    </div>
  );
}
