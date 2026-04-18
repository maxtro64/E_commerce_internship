'use client'

import { useState, useEffect } from 'react'
import { 
  Users, 
  Search, 
  MoreHorizontal, 
  UserPlus, 
  Shield, 
  ShieldAlert, 
  Mail, 
  Calendar,
  ChevronDown
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { usersAPI } from '@/lib/api'
import { useToast } from '@/components/toast/Toast'

export default function AdminUsersPage() {
  const [users, setUsers] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const { success, error: toastError } = useToast()

  const fetchUsers = async () => {
    try {
      setIsLoading(true)
      const res = await usersAPI.getAll()
      setUsers(res.data || [])
    } catch (err) {
      console.error('Failed to fetch users:', err)
      toastError('Failed to load users')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [])

  const handleRoleUpdate = async (id, newRole) => {
    try {
      await usersAPI.updateRole(id, newRole)
      success(`User role updated to ${newRole}`)
      setUsers(users.map(u => u.id === id ? { ...u, role: newRole } : u))
      fetchUsers() // Re-fetch to be sure
    } catch (err) {
      toastError('Failed to update user role')
    }
  }

  const filteredUsers = users.filter(user => 
    user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Active Users</h1>
          <p className="text-sm text-neutral-400 mt-1">Manage user accounts and administrative permissions.</p>
        </div>
      </div>

      <Card className="bg-white/[0.02] border-white/5 rounded-2xl overflow-hidden">
        <CardContent className="p-0">
          <div className="p-4 border-b border-white/5 bg-white/[0.01]">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
              <Input 
                placeholder="Search by name or email..." 
                className="pl-10 bg-white/5 border-white/10 rounded-xl"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-white/[0.01] border-b border-white/5">
                  <th className="px-6 py-4 text-[12px] font-semibold text-neutral-400 uppercase tracking-wider">User</th>
                  <th className="px-6 py-4 text-[12px] font-semibold text-neutral-400 uppercase tracking-wider">Role</th>
                  <th className="px-6 py-4 text-[12px] font-semibold text-neutral-400 uppercase tracking-wider">Joined</th>
                  <th className="px-6 py-4 text-[12px] font-semibold text-neutral-400 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {isLoading ? (
                  Array(5).fill(0).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td colSpan="4" className="px-6 py-6 border-b border-white/5">
                        <div className="h-4 w-full bg-white/5 rounded" />
                      </td>
                    </tr>
                  ))
                ) : filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="px-6 py-20 text-center text-neutral-500">
                      No users found
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((user) => (
                    <tr key={user.id} className="hover:bg-white/[0.01] transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white text-xs font-bold border border-white/10">
                            {user.name?.charAt(0) || 'U'}
                          </div>
                          <div>
                            <p className="font-medium text-white">{user.name}</p>
                            <p className="text-[12px] text-neutral-500">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <Badge className={`rounded-lg px-2 py-0.5 font-bold uppercase tracking-wider text-[10px] ${user.role === 'Admin' ? 'bg-purple-500/10 text-purple-400 border-purple-500/20' : 'bg-blue-500/10 text-blue-400 border-blue-500/20'}`}>
                          {user.role === 'Admin' ? <Shield className="w-3 h-3 mr-1 inline-block" /> : <Users className="w-3 h-3 mr-1 inline-block" />}
                          {user.role}
                        </Badge>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-[13px] text-neutral-400">
                          <Calendar className="w-3 h-3" />
                          {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          {user.role !== 'Admin' ? (
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="text-xs text-purple-400 hover:bg-purple-500/10 h-8 rounded-lg"
                              onClick={() => handleRoleUpdate(user.id, 'Admin')}
                            >
                              <ShieldAlert className="w-3 h-3 mr-1.5" />
                              Make Admin
                            </Button>
                          ) : (
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="text-xs text-blue-400 hover:bg-blue-500/10 h-8 rounded-lg"
                              onClick={() => handleRoleUpdate(user.id, 'User')}
                            >
                              <Users className="w-3 h-3 mr-1.5" />
                              Revoke Admin
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
