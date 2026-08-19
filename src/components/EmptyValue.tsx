export function EmptyValue({ text = 'No disponible' }: { text?: string }) {
  return <span className="text-gray-400 dark:text-gray-600 italic">{text}</span>
}
