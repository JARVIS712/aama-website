import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import { RichText, type JSXConvertersFunction } from '@payloadcms/richtext-lexical/react'
import type { CalloutBlock, CodeBlock } from '@/payload-types'
import { Img } from './Img'

type Upload = { value: unknown; fields?: { caption?: string } }

const converters: JSXConvertersFunction = ({ defaultConverters }) => ({
  ...defaultConverters,
  // Images get absolute URLs and a figure, so they work on aads.aama.lk too.
  upload: ({ node }) => {
    const n = node as unknown as Upload
    const doc = n.value as { mimeType?: string; url?: string; filename?: string; alt?: string } | null
    if (!doc || typeof doc !== 'object') return null
    if (!doc.mimeType?.startsWith('image')) {
      return (
        <a className="ulink" href={doc.url}>
          {doc.filename}
        </a>
      )
    }
    return (
      <figure className="art-fig">
        <Img media={doc} size="card" sizes="(max-width: 860px) 100vw, 720px" />
        {doc.alt ? <figcaption>{doc.alt}</figcaption> : null}
      </figure>
    )
  },
  blocks: {
    code: ({ node }: { node: { fields: CodeBlock } }) => {
      const { filename, language, code } = node.fields
      const lines = code.replace(/\n$/, '').split('\n')
      return (
        <figure className="code art-code">
          {(filename || language) && (
            <figcaption className="code__bar">
              <span>{filename}</span>
              <span className="code__tag">{language}</span>
            </figcaption>
          )}
          <pre>
            <ol className="code__lines">
              {lines.map((l, i) => (
                <li key={i}>{l || ' '}</li>
              ))}
            </ol>
          </pre>
        </figure>
      )
    },
    callout: ({ node }: { node: { fields: CalloutBlock } }) => (
      <aside className={`callout callout--${node.fields.tone ?? 'note'}`}>
        <b>{node.fields.tone === 'warning' ? 'Watch out' : node.fields.tone === 'tip' ? 'Tip' : 'Note'}</b>
        <p>{node.fields.text}</p>
      </aside>
    ),
  },
})

export function Body({ data }: { data: SerializedEditorState }) {
  return <RichText className="prose" data={data} converters={converters} />
}
