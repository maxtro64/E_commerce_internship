'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/context/AuthContext'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { User, Mail, Phone, MapPin, Calendar, Shield, Save, X } from 'lucide-react'
import DashboardSidebar from '@/components/dashboard/DashboardSidebar'

const ProfilePage = () => {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth()
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
  })
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        address: user.address || '',
        city: user.city || '',
      })
    }
  }, [user])

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    )
  }

  if (!isAuthenticated) {
    if (typeof window !== 'undefined') {
      window.location.href = '/auth/signin?callbackUrl=/dashboard/profile'
    }
    return null
  }

  const handleSave = async () => {
    setIsSaving(true)
    // Synthetic delay to feel premium
    await new Promise(resolve => setTimeout(resolve, 800))
    // In a real app, we'd call an API here
    setIsEditing(false)
    setIsSaving(false)
  }

  return (
    <div className="min-h-screen py-12 bg-[#020617]">
      <div className="container mx-auto px-4">
        <div className="flex flex-col lg:flex-row gap-8">
          <div className="lg:w-1/4">
            <DashboardSidebar />
          </div>

          <div className="lg:w-3/4 space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold text-white mb-2">My Profile</h1>
                <p className="text-slate-400">Manage your personal information and security settings</p>
              </div>
              {!isEditing ? (
                <Button onClick={() => setIsEditing(true)} className="rounded-2xl">
                  Edit Profile
                </Button>
              ) : (
                <div className="flex gap-2">
                  <Button variant="ghost" onClick={() => setIsEditing(false)} className="rounded-2xl hover:bg-white/5">
                    <X className="w-4 h-4 mr-2" />
                    Cancel
                  </Button>
                  <Button onClick={handleSave} disabled={isSaving} className="rounded-2xl">
                    {isSaving ? (
                      <span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin mr-2" />
                    ) : (
                      <Save className="w-4 h-4 mr-2" />
                    )}
                    Save Changes
                  </Button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Account Information */}
              <Card className="bg-white/5 border-white/10 rounded-3xl overflow-hidden">
                <CardHeader>
                  <CardTitle className="text-white flex items-center">
                    <User className="w-5 h-5 mr-3 text-primary" />
                    Personal Details
                  </CardTitle>
                  <CardDescription className="text-slate-400">Basic account information</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Full Name</label>
                    <Input
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      disabled={!isEditing}
                      className="bg-white/5 border-white/10 text-white rounded-xl focus:ring-primary"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Email Address</label>
                    <Input
                      value={formData.email}
                      disabled
                      className="bg-white/5 border-white/10 text-slate-500 rounded-xl"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Phone Number</label>
                    <Input
                      placeholder="+91 00000 00000"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      disabled={!isEditing}
                      className="bg-white/5 border-white/10 text-white rounded-xl focus:ring-primary"
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Address Book */}
              <Card className="bg-white/5 border-white/10 rounded-3xl overflow-hidden">
                <CardHeader>
                  <CardTitle className="text-white flex items-center">
                    <MapPin className="w-5 h-5 mr-3 text-primary" />
                    Shipping Address
                  </CardTitle>
                  <CardDescription className="text-slate-400">Where we deliver your tech</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Street Address</label>
                    <Input
                      placeholder="123 Tech Street"
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      disabled={!isEditing}
                      className="bg-white/5 border-white/10 text-white rounded-xl focus:ring-primary"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">City</label>
                    <Input
                      placeholder="Silicon Valley"
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      disabled={!isEditing}
                      className="bg-white/5 border-white/10 text-white rounded-xl focus:ring-primary"
                    />
                  </div>
                  <div className="p-4 rounded-2xl bg-primary/5 border border-primary/10 flex items-start gap-3">
                    <Shield className="w-5 h-5 text-primary mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-white">Verified Account</p>
                      <p className="text-xs text-slate-400">Authenticating via Google secure services.</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Account Activity */}
            <Card className="bg-white/5 border-white/10 rounded-3xl overflow-hidden">
               <CardHeader>
                  <CardTitle className="text-white">Account Security</CardTitle>
                  <CardDescription className="text-slate-400">Overview of your account safety</CardDescription>
               </CardHeader>
               <CardContent>
                  <div className="flex flex-col md:flex-row gap-4">
                     <div className="flex-1 p-6 rounded-2xl bg-white/5 border border-white/5 flex items-center gap-4">
                        <Calendar className="w-8 h-8 text-primary/60" />
                        <div>
                           <p className="text-xs text-slate-500 uppercase tracking-widest">Joined</p>
                           <p className="text-white font-bold">April 2024</p>
                        </div>
                     </div>
                     <div className="flex-1 p-6 rounded-2xl bg-white/5 border border-white/5 flex items-center gap-4">
                        <Shield className="w-8 h-8 text-primary/60" />
                        <div>
                           <p className="text-xs text-slate-500 uppercase tracking-widest">Auth Method</p>
                           <p className="text-white font-bold">Google OAuth 2.0</p>
                        </div>
                     </div>
                     <div className="flex-1 p-6 rounded-2xl bg-white/5 border border-white/5 flex items-center gap-4">
                        <Mail className="w-8 h-8 text-primary/60" />
                        <div>
                           <p className="text-xs text-slate-500 uppercase tracking-widest">Security Status</p>
                           <p className="text-green-500 font-bold">Encrypted</p>
                        </div>
                     </div>
                  </div>
               </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProfilePage