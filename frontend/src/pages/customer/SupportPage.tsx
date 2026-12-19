import React, { useState } from 'react'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Input } from '../../components/ui/Input'
import { Label } from '../../components/ui/Label'
import { Badge } from '../../components/ui/Badge'
import { EmptyState } from '../../components/EmptyState'
import { useToast } from '../../hooks/useToast'
import { useAuth } from '../../hooks/useAuth'
import { useMarketplace } from '../../context/MarketplaceContext'
import type { SupportTicket } from '../../types'
import { MessageCircle, Plus } from 'lucide-react'

export function SupportPage() {
  const { user } = useAuth()
  const { addToast } = useToast()
  const { tickets, createTicket, addTicketMessage } = useMarketplace()

  const userTickets = tickets.filter((t) => t.userId === user?.id)
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(
    userTickets[0]?.id || null
  )
  const [isCreatingNew, setIsCreatingNew] = useState(false)
  const [newMessage, setNewMessage] = useState('')
  const [formData, setFormData] = useState({
    category: 'Order Issue',
    subject: '',
    description: '',
    orderId: '',
  })

  const selectedTicket: SupportTicket | undefined = userTickets.find(
    (t) => t.id === selectedTicketId
  )

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.subject.trim() || !formData.description.trim()) {
      addToast('Please fill in all required fields', undefined, 'error')
      return
    }
    const created = createTicket({
      userId: user?.id || '1',
      userName: user?.name || 'Customer',
      category: formData.category,
      orderId: formData.orderId || undefined,
      priority: 'medium',
      subject: formData.subject.trim(),
      description: formData.description.trim(),
    })
    setFormData({ category: 'Order Issue', subject: '', description: '', orderId: '' })
    setIsCreatingNew(false)
    setSelectedTicketId(created.id)
    addToast('Support ticket submitted', undefined, 'success')
  }

  const handleAddMessage = () => {
    if (!newMessage.trim() || !selectedTicket) return
    addTicketMessage(
      selectedTicket.id,
      user?.id || '1',
      user?.name || 'Customer',
      user?.role || 'customer',
      newMessage.trim()
    )
    setNewMessage('')
    addToast('Message sent')
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Customer Support & Complaints</h1>
          <p className="text-sm text-muted-foreground">
            Open a complaint, track dispute resolution, or message our support agents
          </p>
        </div>
        {!isCreatingNew && (
          <Button onClick={() => setIsCreatingNew(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Create Ticket
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          {userTickets.length === 0 ? (
            <EmptyState
              title="No support tickets"
              message="Create a new ticket to get support."
              actionLabel="Create Ticket"
              onAction={() => setIsCreatingNew(true)}
            />
          ) : (
            <div className="space-y-2">
              {userTickets.map((ticket) => (
                <Card
                  key={ticket.id}
                  className={`p-4 cursor-pointer hover:shadow-md transition ${
                    selectedTicketId === ticket.id && !isCreatingNew ? 'ring-2 ring-primary' : ''
                  }`}
                  onClick={() => {
                    setIsCreatingNew(false)
                    setSelectedTicketId(ticket.id)
                  }}
                >
                  <div className="flex items-start justify-between mb-1">
                    <h3 className="font-semibold text-sm line-clamp-2">{ticket.subject}</h3>
                    <Badge variant={ticket.status === 'resolved' ? 'outline' : 'secondary'}>
                      {ticket.status.replace(/_/g, ' ')}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    #{ticket.id} · {new Date(ticket.createdAt).toLocaleDateString()}
                  </p>
                </Card>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-2">
          {isCreatingNew ? (
            <Card className="p-6">
              <h2 className="text-xl font-bold mb-4">Submit a Support Ticket / Complaint</h2>
              <form onSubmit={handleCreateTicket} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="tkt-cat">Category</Label>
                    <select
                      id="tkt-cat"
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="w-full mt-1 px-3 py-2 border border-input bg-background rounded-md text-sm"
                    >
                      <option>Order Issue</option>
                      <option>Payment / Refund</option>
                      <option>Delivery Complaint</option>
                      <option>Product Quality</option>
                      <option>Account / Verification</option>
                    </select>
                  </div>
                  <div>
                    <Label htmlFor="tkt-ord">Order ID (Optional)</Label>
                    <Input
                      id="tkt-ord"
                      placeholder="e.g., ORD-1002"
                      value={formData.orderId}
                      onChange={(e) => setFormData({ ...formData, orderId: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="subject">Subject</Label>
                  <Input
                    id="subject"
                    placeholder="Briefly describe your issue"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="description">Description</Label>
                  <textarea
                    id="description"
                    placeholder="Provide detailed information..."
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={5}
                    className="w-full mt-1 px-3 py-2 border border-input bg-background rounded-md text-sm"
                    required
                  />
                </div>

                <div className="flex gap-2">
                  <Button type="submit">Submit Ticket</Button>
                  <Button type="button" variant="outline" onClick={() => setIsCreatingNew(false)}>
                    Cancel
                  </Button>
                </div>
              </form>
            </Card>
          ) : selectedTicket ? (
            <Card className="p-6">
              <div className="mb-6">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h2 className="text-xl font-bold">{selectedTicket.subject}</h2>
                    <p className="text-xs text-muted-foreground">
                      Ticket #{selectedTicket.id}
                      {selectedTicket.orderId ? ` · Order ${selectedTicket.orderId}` : ''}
                    </p>
                  </div>
                  <Badge variant={selectedTicket.status === 'resolved' ? 'outline' : 'secondary'}>
                    {selectedTicket.status.replace(/_/g, ' ')}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">{selectedTicket.description}</p>
              </div>

              <div className="mb-6 pt-4 border-t">
                <h3 className="font-semibold mb-3 flex items-center gap-2 text-sm">
                  <MessageCircle className="w-4 h-4" />
                  Conversation
                </h3>
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {selectedTicket.messages.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No replies yet.</p>
                  ) : (
                    selectedTicket.messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`p-3 rounded-lg text-sm ${
                          msg.userId === (user?.id || '1')
                            ? 'bg-primary/10 ml-6'
                            : 'bg-muted mr-6'
                        }`}
                      >
                        <p className="text-xs font-semibold mb-1">
                          {msg.senderName || 'User'} ({msg.senderRole || 'customer'})
                        </p>
                        <p>{msg.message}</p>
                        <p className="text-[11px] text-muted-foreground mt-1">
                          {new Date(msg.createdAt).toLocaleString()}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {selectedTicket.status !== 'resolved' && selectedTicket.status !== 'closed' && (
                <div className="flex gap-2">
                  <Input
                    placeholder="Type your message..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault()
                        handleAddMessage()
                      }
                    }}
                  />
                  <Button onClick={handleAddMessage} disabled={!newMessage.trim()}>
                    Send
                  </Button>
                </div>
              )}
            </Card>
          ) : (
            <EmptyState
              title="Select a ticket"
              message="Choose a support ticket to view details and messages."
            />
          )}
        </div>
      </div>
    </div>
  )
}
