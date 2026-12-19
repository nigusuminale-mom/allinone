import { useState } from 'react'
import { Card } from '../../components/ui/Card'
import { Input } from '../../components/ui/Input'
import { Button } from '../../components/ui/Button'
import { StatusBadge } from '../../components/StatusBadge'
import { useMarketplace } from '../../context/MarketplaceContext'
import { useAuth } from '../../hooks/useAuth'
import { useToast } from '../../hooks/useToast'
import type { UserRole } from '../../types'

const ROLES: UserRole[] = [
  'customer',
  'seller',
  'delivery_agent',
  'support_agent',
  'admin',
  'super_admin',
]

export function AdminUsersPage() {
  const { users, updateUserStatus, updateUserRole } = useMarketplace()
  const { user: actor } = useAuth()
  const { addToast } = useToast()
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState<string>('all')

  const filtered = users.filter((u) => {
    if (roleFilter !== 'all' && u.role !== roleFilter) return false
    if (
      search.trim() &&
      !u.name.toLowerCase().includes(search.toLowerCase()) &&
      !u.email.toLowerCase().includes(search.toLowerCase())
    ) {
      return false
    }
    return true
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">User Management</h1>
        <p className="text-sm text-muted-foreground">
          Manage platform users, role assignments, and account status
        </p>
      </div>

      <Card className="p-4 flex flex-col sm:flex-row gap-4">
        <Input
          placeholder="Search by name or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1"
        />
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="px-3 py-2 border border-input bg-background rounded-md text-sm"
        >
          <option value="all">All Roles</option>
          {ROLES.map((r) => (
            <option key={r} value={r}>
              {r.replace(/_/g, ' ').toUpperCase()}
            </option>
          ))}
        </select>
      </Card>

      <Card className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted text-xs uppercase">
            <tr className="border-b">
              <th className="px-4 py-3 text-left">User</th>
              <th className="px-4 py-3 text-left">Phone</th>
              <th className="px-4 py-3 text-left">Role</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-left">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filtered.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-3">
                  <p className="font-medium">{u.name}</p>
                  <p className="text-xs text-muted-foreground">{u.email}</p>
                </td>
                <td className="px-4 py-3 text-xs text-muted-foreground">{u.phone || '-'}</td>
                <td className="px-4 py-3">
                  <select
                    value={u.role}
                    onChange={(e) => {
                      updateUserRole(
                        u.id,
                        e.target.value as UserRole,
                        actor?.name || 'Admin',
                        actor?.role || 'admin'
                      )
                      addToast(`Updated ${u.name}'s role`)
                    }}
                    className="px-2 py-1 border border-input bg-background rounded text-xs"
                  >
                    {ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={u.status || 'active'} />
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    {u.status !== 'active' ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          updateUserStatus(
                            u.id,
                            'active',
                            actor?.name || 'Admin',
                            actor?.role || 'admin'
                          )
                          addToast(`${u.name} activated`)
                        }}
                      >
                        Activate
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => {
                          updateUserStatus(
                            u.id,
                            'suspended',
                            actor?.name || 'Admin',
                            actor?.role || 'admin'
                          )
                          addToast(`${u.name} suspended`)
                        }}
                      >
                        Suspend
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  )
}
