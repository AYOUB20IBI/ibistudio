/** Keeps "e-commerce" on one line without altering the text itself. */
export function NoBreak({ children }: { children: string }) {
  return children.split(/(e-commerce)/i).map((part, i) => (i % 2 ? <span key={i} className="whitespace-nowrap">{part}</span> : part));
}
