'use client'

import { useState } from 'react'
import { 
  Settings, 
  Globe, 
  Bell, 
  Shield, 
  CreditCard, 
  Mail, 
  Save, 
  Trash2,
  Database,
  Smartphone,
  CheckCircle2,
  Lock
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { useToast } from '@/components/toast/Toast'

export default function AdminSettingsPage() {
  const { success } = useToast()
  const [isSaving, setIsSaving] = useState(false)

  const handleSave = () => {
    setIsSaving(true)
    setTimeout(() => {
      setIsSaving(false)
      success('Settings updated successfully')
    }, 1500)
  }

  return (
    <div className="space-y-8 max-w-5xl">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/5 pb-8">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">System Settings</h1>
          <p className="text-[15px] text-neutral-400 mt-1.5">Configure your store's global preferences and security.</p>
        </div>
        <Button 
          className="bg-blue-600 hover:bg-blue-500 text-white rounded-xl h-11 px-8 font-bold shadow-[0_0_20px_rgba(37,99,235,0.2)]"
          onClick={handleSave}
          disabled={isSaving}
        >
          {isSaving ? 'Saving...' : 'Save All Changes'}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Navigation Sidebar */}
        <div className="space-y-1">
          {[
            { id: 'general', label: 'General', icon: Globe },
            { id: 'payments', label: 'Payments', icon: CreditCard },
            { id: 'notifications', label: 'Notifications', icon: Bell },
            { id: 'security', label: 'Security', icon: Shield },
            { id: 'emails', label: 'Email Templates', icon: Mail },
            { id: 'database', label: 'Data & Backup', icon: Database },
          ].map((item, i) => (
            <button
              key={item.id}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                i === 0 ? 'bg-white/5 text-white shadow-sm' : 'text-neutral-500 hover:text-neutral-300 hover:bg-white/[0.02]'
              }`}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="lg:col-span-3 space-y-8">
          {/* Store Info */}
          <Card className="bg-white/[0.02] border-white/5 rounded-3xl p-2">
            <CardHeader className="p-6">
              <CardTitle className="text-white text-lg">Store Information</CardTitle>
              <CardDescription className="text-neutral-500">How your customers see your business.</CardDescription>
            </CardHeader>
            <CardContent className="p-6 pt-0 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-neutral-500 uppercase tracking-widest ml-1">Store Name</label>
                  <Input defaultValue="ElectroMart Premium" className="bg-white/5 border-white/10 rounded-xl h-11" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-neutral-500 uppercase tracking-widest ml-1">Contact Email</label>
                  <Input defaultValue="support@electromart.com" className="bg-white/5 border-white/10 rounded-xl h-11" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-neutral-500 uppercase tracking-widest ml-1">Store Description</label>
                <Input defaultValue="Your one-stop shop for premium electronics and gadgets." className="bg-white/5 border-white/10 rounded-xl h-11" />
              </div>
            </CardContent>
          </Card>

          {/* Regional Settings */}
          <Card className="bg-white/[0.02] border-white/5 rounded-3xl p-2">
             <CardHeader className="p-6">
               <CardTitle className="text-white text-lg">Regional & Currency</CardTitle>
             </CardHeader>
             <CardContent className="p-6 pt-0 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-neutral-500 uppercase tracking-widest ml-1">Currency</label>
                    <Input defaultValue="INR (₹)" disabled className="bg-white/5 border-white/10 rounded-xl h-11 opacity-50 cursor-not-allowed" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-neutral-500 uppercase tracking-widest ml-1">Language</label>
                    <Input defaultValue="English" className="bg-white/5 border-white/10 rounded-xl h-11" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-neutral-500 uppercase tracking-widest ml-1">Timezone</label>
                    <Input defaultValue="IST (UTC+5:30)" className="bg-white/5 border-white/10 rounded-xl h-11" />
                  </div>
                </div>
             </CardContent>
          </Card>

          {/* Feature Toggles */}
          <Card className="bg-white/[0.02] border-white/5 rounded-3xl p-2">
            <CardHeader className="p-6 pb-2">
               <CardTitle className="text-white text-lg">Feature Management</CardTitle>
            </CardHeader>
            <CardContent className="divide-y divide-white/5">
               {[
                 { title: 'Enable Guest Checkout', desc: 'Allow customers to buy without an account', active: true },
                 { title: 'Reward Points System', desc: 'Give points on every purchase', active: false },
                 { title: 'Search Engine Indexing', desc: 'Allow Google to crawl your store', active: true },
                 { title: 'Stock Alerts', desc: 'Notify admin when stock is low', active: true },
               ].map((feature, i) => (
                 <div key={i} className="py-5 flex items-center justify-between">
                    <div>
                       <p className="text-sm font-semibold text-white">{feature.title}</p>
                       <p className="text-xs text-neutral-500">{feature.desc}</p>
                    </div>
                    <Switch defaultChecked={feature.active} />
                 </div>
               ))}
            </CardContent>
          </Card>

          {/* Danger Zone */}
          <Card className="bg-rose-500/5 border-rose-500/10 rounded-3xl p-2">
             <CardHeader className="p-6">
               <CardTitle className="text-rose-400 text-lg">Danger Zone</CardTitle>
               <CardDescription className="text-rose-500/60">Destructive actions for your store database.</CardDescription>
             </CardHeader>
             <CardContent className="p-6 pt-0 flex flex-col md:flex-row gap-4">
                <Button variant="outline" className="border-rose-500/20 text-rose-400 hover:bg-rose-500/10 rounded-xl">
                   <Lock className="w-4 h-4 mr-2" />
                   Maintenance Mode
                </Button>
                <Button variant="outline" className="border-rose-500/20 text-rose-400 hover:bg-rose-500/10 rounded-xl">
                   <Trash2 className="w-4 h-4 mr-2" />
                   Clear Cache
                </Button>
             </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
