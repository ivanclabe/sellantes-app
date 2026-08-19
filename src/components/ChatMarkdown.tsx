import ReactMarkdown, { type Components } from 'react-markdown'
import remarkGfm from 'remark-gfm'

function makeComponents(tone: 'user' | 'assistant'): Components {
  const linkClass = tone === 'user' ? 'underline text-white hover:text-white/80' : 'underline text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300'
  const codeClass = tone === 'user' ? 'bg-white/15 text-white' : 'bg-gray-200/70 text-gray-800 dark:bg-gray-700/70 dark:text-gray-100'

  return {
    p: ({ children }) => <p className="[&:not(:first-child)]:mt-2">{children}</p>,
    strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
    em: ({ children }) => <em className="italic">{children}</em>,
    ul: ({ children }) => <ul className="mt-2 list-disc space-y-1 pl-4 first:mt-0">{children}</ul>,
    ol: ({ children }) => <ol className="mt-2 list-decimal space-y-1 pl-4 first:mt-0">{children}</ol>,
    li: ({ children }) => <li className="leading-snug">{children}</li>,
    a: ({ children, href }) => (
      <a href={href} target="_blank" rel="noreferrer" className={linkClass}>
        {children}
      </a>
    ),
    code: ({ children }) => <code className={`rounded px-1 py-0.5 font-mono text-[0.85em] ${codeClass}`}>{children}</code>,
    pre: ({ children }) => (
      <pre className={`mt-2 overflow-x-auto rounded-lg p-2.5 font-mono text-[0.85em] first:mt-0 ${codeClass}`}>{children}</pre>
    ),
    blockquote: ({ children }) => (
      <blockquote className="mt-2 border-l-2 border-current/30 pl-3 italic opacity-90 first:mt-0">{children}</blockquote>
    ),
    hr: () => <hr className="my-2 border-current/20" />,
    h1: ({ children }) => <p className="mt-2 font-semibold first:mt-0">{children}</p>,
    h2: ({ children }) => <p className="mt-2 font-semibold first:mt-0">{children}</p>,
    h3: ({ children }) => <p className="mt-2 font-semibold first:mt-0">{children}</p>,
    table: ({ children }) => (
      <div className="mt-2 overflow-x-auto first:mt-0">
        <table className="min-w-full border-collapse text-left text-[0.9em]">{children}</table>
      </div>
    ),
    th: ({ children }) => <th className="border-b border-current/20 px-2 py-1 font-semibold">{children}</th>,
    td: ({ children }) => <td className="border-b border-current/10 px-2 py-1 align-top">{children}</td>,
  }
}

export function ChatMarkdown({ content, tone }: { content: string; tone: 'user' | 'assistant' }) {
  return (
    <div className="text-sm leading-relaxed [&_p]:leading-relaxed">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={makeComponents(tone)}>
        {content}
      </ReactMarkdown>
    </div>
  )
}
