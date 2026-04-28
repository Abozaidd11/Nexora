import { useEffect, useState } from 'react'
import { Search, Star } from 'lucide-react'
import { Card, CardContent, CardHeader } from '@/shared/components/ui/Card'
import { Badge } from '@/shared/components/ui/Badge'
import { Input } from '@/shared/components/ui/Input'
import api from '@/services/api'

export default function Reviews() {
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    api.get('/admin/reviews')
      .then((res) => {
        const list = res.data?.data?.reviews ?? res.data?.data ?? res.data ?? []
        setReviews(list)
      })
      .catch((err) => {
        console.error('Failed to load reviews', err)
      })
      .finally(() => setLoading(false))
  }, [])

  const filtered = reviews.filter((r) => {
    const product = (r.product?.name || '').toLowerCase()
    const userName = (r.user?.name || '').toLowerCase()
    const userEmail = (r.user?.email || '').toLowerCase()
    const comment = (r.comment || '').toLowerCase()
    const q = search.toLowerCase()
    return product.includes(q) || userName.includes(q) || userEmail.includes(q) || comment.includes(q)
  })

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="bg-gradient-to-r from-primary via-indigo-500 to-blue-500 bg-clip-text text-2xl font-black tracking-tight text-transparent">
            Reviews
          </h1>
          <Badge variant="secondary" className="text-[10px] font-semibold uppercase tracking-wider">Feedback</Badge>
        </div>
        <p className="text-sm text-muted-foreground">Customer reviews submitted after delivered orders</p>
      </div>

      <Card className="border-border/70 bg-card/80 shadow-xl backdrop-blur-xl">
        <CardHeader>
          <div className="relative max-w-sm">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search reviews..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center h-32">
              <div className="h-6 w-6 rounded-full border-4 border-primary border-t-transparent animate-spin" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    {['Product', 'Customer', 'Rating', 'Comment', 'Date'].map((h) => (
                      <th key={h} className="text-left text-xs font-medium text-muted-foreground px-6 py-3">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-8 text-center text-sm text-muted-foreground">
                        No reviews found
                      </td>
                    </tr>
                  ) : filtered.map((review) => (
                    <tr key={review._id} className="border-b border-border/50 hover:bg-muted/30 transition-colors align-top">
                      <td className="px-6 py-4 text-sm font-medium text-foreground">{review.product?.name || 'Unknown Product'}</td>
                      <td className="px-6 py-4">
                        <p className="text-sm text-foreground">{review.user?.name || 'Unknown User'}</p>
                        <p className="text-xs text-muted-foreground">{review.user?.email || '-'}</p>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              size={14}
                              className={i < review.rating ? 'text-yellow-400 fill-yellow-400' : 'text-muted-foreground fill-muted'}
                            />
                          ))}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-muted-foreground max-w-sm whitespace-pre-wrap">{review.comment || '-'}</td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">{new Date(review.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
