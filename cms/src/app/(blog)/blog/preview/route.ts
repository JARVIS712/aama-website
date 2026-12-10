import { draftMode, headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { payload, postURL } from '@/lib/blog'

/**
 * Turns on draft mode for a logged-in editor, then opens the post.
 * Used by the admin's Preview button and live-preview pane. /blog/preview?exit=1 turns it off.
 */
export async function GET(req: Request) {
  const url = new URL(req.url)
  const dm = await draftMode()
  if (url.searchParams.has('exit')) {
    dm.disable()
    redirect('/blog')
  }
  const p = await payload()
  const { user } = await p.auth({ headers: await headers() })
  if (!user) return new Response('Log in to the CMS to preview drafts.', { status: 401 })
  const slug = url.searchParams.get('slug') || ''
  if (!/^[a-z0-9-]+$/.test(slug)) return new Response('Save the post with a title first.', { status: 400 })
  dm.enable()
  redirect(postURL(slug))
}
