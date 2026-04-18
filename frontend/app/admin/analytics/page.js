'use client'

import { useState, useEffect } from 'react'
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  Calendar, 
  ArrowUpRight, 
  ArrowDownRight,
  DollarSign,
  ShoppingCart,
  Users,
  Target
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { adminAPI } from '@/lib/api'
import { formatCurrency } from '@/lib/utils'

export default function AdminAnalyticsPage() {
  const [stats, setStats] = useState(null)
  const [revenueData, setRevenueData] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        setError(null)
        const [statsRes, revenueRes] = await Promise.all([
          adminAPI.getStats(),
          adminAPI.getRevenue()
        ])
        const statsData = statsRes?.data || statsRes || {}
        const revenueData = revenueRes?.data || revenueRes || {}
        console.log('Analytics Stats:', statsData)
        console.log('Revenue Data:', revenueData)
        setStats(statsData)
        setRevenueData(revenueData)
      } catch (err) {
        console.error('Failed to load analytics:', err)
        setError('Failed to load analytics data. Please check your connection.')
      } finally {
        setIsLoading(false)
      }
    }
    fetchData()
  }, [])

  if (isLoading) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-[400px] flex flex-col items-center justify-center space-y-4">
        <div className="text-red-500 font-medium">{error}</div>
        <Button onClick={() => window.location.reload()}>Retry</Button>
      </div>
    )
  }

  const dailyRevenue = revenueData?.dailyRevenue || []
  const maxRevenue = Math.max(...dailyRevenue.map(d => d.revenue), 1)

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Analytics Explorer</h1>
          <p className="text-[15px] text-neutral-400 mt-1.5">Deep-dive into your store performance and sales metrics.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="border-white/10 text-white rounded-xl bg-white/5">
            <Calendar className="w-4 h-4 mr-2" />
            Last 30 Days
          </Button>
          <Button className="bg-blue-600 hover:bg-blue-500 text-white rounded-xl">Generate PDF</Button>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales Performance Card */}
        <Card className="lg:col-span-2 bg-white/[0.02] border-white/5 rounded-3xl p-4 overflow-hidden relative">
          <div className="absolute top-0 right-0 p-8 opacity-5">
             <BarChart3 className="w-32 h-32 text-blue-400" />
          </div>
          <CardHeader className="pb-8">
            <CardTitle className="text-xl font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-400" />
              Revenue Growth
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline gap-4 mb-8">
              <span className="text-5xl font-extrabold text-white tracking-tighter">
                {formatCurrency(stats?.totalRevenue || 0)}
              </span>
              <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 font-bold px-2 py-1">
                <ArrowUpRight className="w-4 h-4 mr-1 inline-block -mt-1" />
                +18.4%
              </Badge>
            </div>
            
            {/* Real Data Visualizer */}
            <div className="h-48 w-full flex items-end justify-between gap-1 px-2 mt-auto">
              {dailyRevenue.length > 0 ? dailyRevenue.map((d, i) => {
                const heightPercent = (d.revenue / maxRevenue) * 100
                return (
                  <div 
                    key={i} 
                    className="flex-1 rounded-t-sm bg-gradient-to-t from-blue-600/20 to-blue-500/80 transition-all hover:to-blue-400 cursor-pointer group relative"
                    style={{ height: `${Math.max(heightPercent, 2)}%` }}
                  >
                     <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-white text-black text-[10px] px-2 py-1 rounded shadow-xl opacity-0 group-hover:opacity-100 transition-opacity z-20 whitespace-nowrap pointer-events-none">
                        <p className="font-bold">{formatCurrency(d.revenue)}</p>
                        <p className="text-neutral-500 text-[8px]">{new Date(d.date).toLocaleDateString()}</p>
                     </div>
                  </div>
                )
              }) : (
                <div className="w-full h-full flex items-center justify-center text-neutral-500 text-sm italic">
                  No revenue data available for the selected period
                </div>
              )}
            </div>
            <div className="flex justify-between mt-4 px-2 text-[10px] text-neutral-500 font-bold uppercase tracking-widest">
               <span>{dailyRevenue.length > 0 ? new Date(dailyRevenue[0].date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : ''}</span>
               <span>Today</span>
            </div>
          </CardContent>
        </Card>

        {/* Action Center */}
        <div className="space-y-6">
          <Card className="bg-gradient-to-br from-blue-600/20 to-transparent border-white/5 rounded-3xl p-2">
            <CardContent className="p-6">
              <div className="w-12 h-12 rounded-2xl bg-blue-500/20 flex items-center justify-center mb-6">
                 <Target className="w-6 h-6 text-blue-400" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Monthly Goal</h3>
              <p className="text-sm text-neutral-400 mb-6">You have reached 84% of your monthly revenue target.</p>
              <div className="space-y-3">
                 <div className="flex justify-between text-xs font-bold uppercase tracking-tighter">
                   <span className="text-neutral-500">Progress</span>
                   <span className="text-blue-400">84%</span>
                 </div>
                 <div className="h-2 rounded-full bg-white/5 overflow-hidden">
                    <div className="h-full bg-blue-500 w-[84%] rounded-full shadow-[0_0_15px_rgba(59,130,246,0.5)]" />
                 </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/[0.02] border-white/5 rounded-3xl p-6">
            <div className="flex items-center gap-4 mb-4">
               <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  <DollarSign className="w-4 h-4" />
               </div>
               <div>
                  <p className="text-xs text-neutral-500 font-bold uppercase tracking-widest">Avg Order Value</p>
                  <p className="text-xl font-bold text-white">{formatCurrency(stats?.averageOrderValue || 0)}</p>
               </div>
            </div>
            <div className="flex items-center gap-4">
               <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20">
                  <ShoppingCart className="w-4 h-4" />
               </div>
               <div>
                  <p className="text-xs text-neutral-500 font-bold uppercase tracking-widest">Conversion Rate</p>
                  <p className="text-xl font-bold text-white">4.2%</p>
               </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Tables Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
         <Card className="bg-white/[0.02] border-white/5 rounded-3xl overflow-hidden p-2">
            <CardHeader>
               <CardTitle className="text-lg font-bold text-white">Customers by Region</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
               {[
                 { region: 'Mumbai', users: 1240, percent: 45 },
                 { region: 'Delhi NCR', users: 890, percent: 32 },
                 { region: 'Bangalore', users: 430, percent: 15 },
                 { region: 'Others', users: 210, percent: 8 }
               ].map(item => (
                 <div key={item.region} className="space-y-1.5">
                    <div className="flex justify-between text-sm">
                       <span className="text-neutral-300 font-medium">{item.region}</span>
                       <span className="text-neutral-500 font-bold">{item.users.toLocaleString()}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                       <div className="h-full bg-white/20 rounded-full" style={{ width: `${item.percent}%` }} />
                    </div>
                 </div>
               ))}
            </CardContent>
         </Card>

         <Card className="bg-white/[0.02] border-white/5 rounded-3xl overflow-hidden p-2">
            <CardHeader>
               <CardTitle className="text-lg font-bold text-white">Traffic Sources</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
               {[
                 { source: 'Direct Search', value: '42%', color: 'bg-blue-500' },
                 { source: 'Social Media', value: '28%', color: 'bg-emerald-500' },
                 { source: 'Referrals', value: '18%', color: 'bg-amber-500' },
                 { source: 'Email Campaigns', value: '12%', color: 'bg-rose-500' }
               ].map(item => (
                 <div key={item.source} className="flex items-center justify-between p-3 rounded-2xl bg-white/[0.01] border border-white/5">
                    <div className="flex items-center gap-3">
                       <div className={`w-3 h-3 rounded-full ${item.color}`} />
                       <span className="text-sm font-medium text-neutral-300">{item.source}</span>
                    </div>
                    <span className="text-sm font-bold text-white">{item.value}</span>
                 </div>
               ))}
            </CardContent>
         </Card>
      </div>
    </div>
  )
}
