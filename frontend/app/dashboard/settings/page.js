'use client'

import { useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { Bell, Shield, Eye, Moon, Globe, Terminal, LogOut } from 'lucide-react'
import DashboardSidebar from '@/components/dashboard/DashboardSidebar'

const SettingsPage = () => {
  const { isAuthenticated, isLoading: authLoading, logout } = useAuth()
  const [notifications, setNotifications] = useState(true)
  const [marketing, setMarketing] = useState(false)
  const [darkMode, setDarkMode] = useState(true)

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    )
  }

  if (!isAuthenticated) {
    if (typeof window !== 'undefined') {
      window.location.href = '/auth/signin?callbackUrl=/dashboard/settings'
    }
    return null
  }

  return (
    <div className="min-h-screen py-12 bg-[#020617]">
      <div className="container mx-auto px-4">
        <div className="flex flex-col lg:flex-row gap-8">
          <div className="lg:w-1/4">
            <DashboardSidebar />
          </div>

          <div className="lg:w-3/4 space-y-8">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">Settings</h1>
              <p className="text-slate-400">Manage your account preferences and notification settings</p>
            </div>

            <div className="space-y-6">
              {/* Notifications */}
              <Card className="bg-white/5 border-white/10 rounded-3xl overflow-hidden">
                <CardHeader>
                  <CardTitle className="text-white flex items-center">
                    <Bell className="w-5 h-5 mr-3 text-primary" />
                    Notification Preferences
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <h4 className="font-medium text-white">Push Notifications</h4>
                      <p className="text-sm text-slate-400">Receive alerts about order updates and shipping</p>
                    </div>
                    <Switch checked={notifications} onCheckedChange={setNotifications} className="data-[state=checked]:bg-primary" />
                  </div>
                  <div className="flex items-center justify-between pt-4 border-t border-white/5">
                    <div className="space-y-0.5">
                      <h4 className="font-medium text-white">Marketing Communications</h4>
                      <p className="text-sm text-slate-400">Get emails about seasonal sales and member exclusives</p>
                    </div>
                    <Switch checked={marketing} onCheckedChange={setMarketing} className="data-[state=checked]:bg-primary" />
                  </div>
                </CardContent>
              </Card>

              {/* Personalization */}
              <Card className="bg-white/5 border-white/10 rounded-3xl overflow-hidden">
                <CardHeader>
                  <CardTitle className="text-white flex items-center">
                    <Eye className="w-5 h-5 mr-3 text-primary" />
                    Appearance & Language
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                       <Moon className="w-5 h-5 text-slate-500" />
                       <div className="space-y-0.5">
                          <h4 className="font-medium text-white">Dark Interface</h4>
                          <p className="text-sm text-slate-400">Enable high-contrast dark mode for reduced eye strain</p>
                       </div>
                    </div>
                    <Switch checked={darkMode} onCheckedChange={setDarkMode} className="data-[state=checked]:bg-primary" />
                  </div>
                  <div className="flex items-center justify-between pt-4 border-t border-white/5">
                    <div className="flex items-center gap-4">
                       <Globe className="w-5 h-5 text-slate-500" />
                       <div className="space-y-0.5">
                          <h4 className="font-medium text-white">Language</h4>
                          <p className="text-sm text-slate-400">Choose your preferred interface language</p>
                       </div>
                    </div>
                    <Badge variant="outline" className="border-white/20 text-white rounded-lg px-3">English (US)</Badge>
                  </div>
                </CardContent>
              </Card>

              {/* Security */}
              <Card className="bg-white/5 border-white/10 rounded-3xl overflow-hidden">
                <CardHeader>
                  <CardTitle className="text-white flex items-center">
                    <Shield className="w-5 h-5 mr-3 text-primary" />
                    Security & Sessions
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="p-6 rounded-2xl bg-white/5 border border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                     <div>
                        <h4 className="font-bold text-white mb-1">Authenticated via Google</h4>
                        <p className="text-sm text-slate-400 max-w-md">
                           Your account is linked to Google. Passwords and 2FA are managed through your Google Account settings for maximum security.
                        </p>
                     </div>
                     <Button variant="outline" className="border-white/10 text-white hover:bg-white/10 rounded-xl" asChild>
                        <a href="https://myaccount.google.com/security" target="_blank" rel="noopener noreferrer">Manage Google Security</a>
                     </Button>
                  </div>

                  <div className="pt-6 flex flex-col sm:flex-row gap-4">
                     <Button 
                        variant="destructive" 
                        className="rounded-xl flex-1 md:flex-none px-8"
                        onClick={logout}
                     >
                        <LogOut className="w-4 h-4 mr-2" />
                        Log Out Everywhere
                     </Button>
                     <Button 
                        variant="ghost" 
                        className="text-red-500 hover:text-red-400 hover:bg-red-500/10 rounded-xl flex-1 md:flex-none px-8"
                     >
                        Deactivate Account
                     </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SettingsPage
