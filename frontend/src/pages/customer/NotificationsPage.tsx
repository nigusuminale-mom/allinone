import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useMarketplace } from '../../context/MarketplaceContext'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'
import { EmptyState } from '../../components/EmptyState'
import { Bell, CheckCheck } from 'lucide-react'

export function NotificationsPage() {
  const { user } = useAuth()
  const { notifications, markNotificationRead, markAllNotificationsRead } = useMarketplace()
  const navigate = useNavigate()

  const visibleNotifications = notifications.filter(
    (n) => n.userId === user?.id
  )

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Bell className="w-7 h-7 text-primary" />
            Notifications
          </h1>
          <p className="text-sm text-muted-foreground">
            Order updates, payment verifications, stock alerts & seller reviews
          </p>
        </div>
        {visibleNotifications.some((n) => !n.isRead) && (
          <Button variant="outline" size="sm" onClick={() => markAllNotificationsRead(user?.id)}>
            <CheckCheck className="w-4 h-4 mr-2" />
            Mark All Read
          </Button>
        )}
      </div>

      {visibleNotifications.length === 0 ? (
        <EmptyState title="No notifications" message="You're all caught up!" />
      ) : (
        <div className="space-y-3">
          {visibleNotifications.map((n) => (
            <Card
              key={n.id}
              className={`p-4 flex items-start justify-between gap-4 transition ${
                n.isRead ? 'opacity-75' : 'border-primary/40 bg-primary/5'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-sm">{n.title}</p>
                  {!n.isRead && <Badge className="text-[10px]">New</Badge>}
                </div>
                <p className="text-sm text-muted-foreground">{n.message}</p>
                <p className="text-xs text-muted-foreground">
                  {new Date(n.createdAt).toLocaleString()}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {n.link && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      markNotificationRead(n.id)
                      navigate(n.link!)
                    }}
                  >
                    View
                  </Button>
                )}
                {!n.isRead && (
                  <Button size="sm" variant="ghost" onClick={() => markNotificationRead(n.id)}>
                    Mark Read
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
