export default function MoreButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      aria-label="Show more"
      className="px-2 text-(color:--text-muted) hover:text-(color:--primary) cursor-pointer"
    >
      ...
    </button>
  );
}