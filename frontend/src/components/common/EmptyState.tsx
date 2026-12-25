export default function EmptyState({ message = "No data available." }: { message?: string }) {
  return <p role="status">{message}</p>;
}
