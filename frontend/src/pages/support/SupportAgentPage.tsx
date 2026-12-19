import { useState } from 'react'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { StatusBadge } from '../../components/StatusBadge'
import { EmptyState } from '../../components/EmptyState'
import { useMarketplace } from '../../context/MarketplaceContext'
import { useAuth } from '../../hooks/useAuth'
import { useToast } from '../../hooks/useToast'
import type { SupportTicket } from '../../types'
import { MessageSquare, RefreshCw } from 'lucide-react'

export function SupportAgentPage() {
  const { tickets, addTicketMessage, updateTicketStatus, requestRefund } = useMarketplace()
  const { user } = useAuth()
  const { addToast } = useToast()

  const [selectedId, setSelectedId] = useState<string>(tickets[0]?.id || '')
  const [reply, setReply] = useState('')
  const [refundAmount, setRefundAmount] = useState(25)

  const selected = tickets.find((t) => t.id === selectedId) || tickets[0]

  const handleReply = () => {
    if (!selected || !reply.trim()) return
    addTicketMessage(
      selected.id,
      user?.id || '6',
      user?.name || 'Support Agent',
      'support_agent',
      reply.trim()
    )
    setReply('')
    addToast('Reply sent to customer')
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Support Agent Desk</h1>
        <p className="text-sm text-muted-foreground">
          Triage customer & seller complaints, respond in real time, and escalate refund requests
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-2">
          {tickets.map((t) => (
            <Card
              key={t.id}
              onClick={() => setSelectedId(t.id)}
              className={`p-4 cursor-pointer transition ${
                selected?.id === t.id ? 'ring-2 ring-primary' : 'hover:bg-muted/40'
              }`}
            >
              <div className="flex items-start justify-between gap-2 mb-1">
                <p className="font-semibold text-sm line-clamp-1">{t.subject}</p>
                <StatusBadge status={t.status} />
              </div>
              <p className="text-xs text-muted-foreground">
                #{t.id} · {t.userName || `User ${t.userId}`}
              </p>
            </Card>
          ))}
        </div>

        <div className="lg:col-span-2">
          {!selected ? (
            <EmptyState title="No tickets" message="All support tickets are resolved." />
          ) : (
            <Card className="p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b pb-4">
                <div>
                  <h2 className="text-xl font-bold">{selected.subject}</h2>
                  <p className="text-xs text-muted-foreground">
                    Ticket #{selected.id} · Submitted{' '}
                    {new Date(selected.createdAt).toLocaleDateString()}
                    {selected.orderId ? ` · Order ${selected.orderId}` : ''}
                  </p>
                </div>
                <select
                  value={selected.status}
                  onChange={(e) => {
                    updateTicketStatus(
                      selected.id,
                      e.target.value as SupportTicket['status'],
                      user?.name || 'Support Agent',
                      'support_agent'
                    )
                    addToast(`Ticket status changed to ${e.target.value}`)
                  }}
                  className="px-3 py-1.5 border border-input bg-background rounded-md text-sm"
                >
                  <option value="open">Open</option>
                  <option value="in_progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                  <option value="closed">Closed</option>
                </select>
              </div>

              <p className="text-sm bg-muted/40 p-3 rounded-lg">{selected.description}</p>

              <div className="space-y-2 max-h-64 overflow-y-auto">
                <h3 className="text-sm font-semibold flex items-center gap-1.5">
                  <MessageSquare className="w-4 h-4" /> Thread
                </h3>
                {selected.messages.length === 0 ? (
                  <p className="text-xs text-muted-foreground">No replies yet.</p>
                ) : (
                  selected.messages.map((m) => (
                    <div
                      key={m.id}
                      className={`p-3 rounded-lg text-sm ${
                        m.senderRole === 'support_agent' ? 'bg-primary/10 ml-6' : 'bg-muted mr-6'
                      }`}
                    >
                      <p className="text-xs font-semibold mb-1">
                        {m.senderName || 'User'} ({m.senderRole || 'customer'})
                      </p>
                      <p>{m.message}</p>
                    </div>
                  ))
                )}
              </div>

              <div className="flex gap-2">
                <Input
                  placeholder="Write agent response..."
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                />
                <Button onClick={handleReply} disabled={!reply.trim()}>
                  Send Reply
                </Button>
              </div>

              <div className="border-t pt-4 flex flex-wrap items-center gap-3">
                <span className="text-xs font-medium text-muted-foreground">
                  Escalate Refund to Admin ($):
                </span>
                <Input
                  type="number"
                  value={refundAmount}
                  onChange={(e) => setRefundAmount(Number(e.target.value))}
                  className="w-28"
                />
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    requestRefund(
                      selected.orderId || 'ORD-1001',
                      selected.userName || 'Customer',
                      refundAmount,
                      `Escalated from ticket #${selected.id}: ${selected.subject}`
                    )
                    addToast('Refund request escalated to Admin queue', undefined, 'success')
                  }}
                >
                  <RefreshCw className="w-3.5 h-3.5 mr-1" /> Escalate Refund
                </Button>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
