import { Link } from 'react-router-dom'
import { t } from '../content'
import { useLang, useTitle } from '../i18n'

export function NotFoundPage() {
  const { tr } = useLang()
  const title = t('Không tìm thấy trang này', 'Page not found')
  useTitle(title)
  return (
    <div className="mx-auto max-w-2xl px-4 pt-24 sm:px-6">
      <h1>{tr(title)}</h1>
      <p className="mt-4 text-lg text-muted">
        {tr(t('Đường dẫn có thể đã đổi. Bạn có thể tìm lại trong danh sách bài viết.', 'The address may have changed. Try the article list.'))}
      </p>
      <Link to="/articles" className="btn-primary mt-8">
        {tr(t('Xem tất cả bài viết', 'See all articles'))}
      </Link>
    </div>
  )
}
