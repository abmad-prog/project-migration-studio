export function CountBadge({ count }: { count: number }): React.JSX.Element | null {
  if (count <= 0) {
    return null;
  }
  return (
    <span className="absolute top-1 end-1 min-w-4 h-4 px-1 rounded-full bg-status-error text-primary-foreground text-[10px] font-bold flex items-center justify-center">
      {count > 9 ? "9+" : count}
    </span>
  );
}
