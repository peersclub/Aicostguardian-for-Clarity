"use client"

import { useState, useEffect } from "react"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { RefreshCw, Shield, ShieldAlert, Activity, Users } from "lucide-react"

export default function AdminDashboard() {
    const [stats, setStats] = useState<any>(null)
    const [loading, setLoading] = useState(true)
    const [lastUpdated, setLastUpdated] = useState<Date>(new Date())

    const fetchStats = async () => {
        setLoading(true)
        try {
            const res = await fetch("/api/admin/stats")
            const data = await res.json()
            setStats(data)
            setLastUpdated(new Date())
        } catch (err) {
            console.error("Failed to fetch stats", err)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchStats()
        // Poll every 30 seconds
        const interval = setInterval(fetchStats, 30000)
        return () => clearInterval(interval)
    }, [])

    if (!stats && loading) {
        return <div className="p-8">Loading dashboard...</div>
    }

    return (
        <div className="container mx-auto p-6 space-y-8">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold">Reliability Dashboard</h1>
                    <p className="text-muted-foreground">
                        System health, circuit breakers, and security events.
                        <span className="ml-2 text-xs">Updated: {lastUpdated.toLocaleTimeString()}</span>
                    </p>
                </div>
                <Button onClick={fetchStats} disabled={loading} variant="outline">
                    <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                    Refresh
                </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Circuit Breakers</CardTitle>
                        <Activity className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {Object.values(stats?.circuits || {}).filter((c: any) => c.state === 'OPEN').length > 0
                                ? <span className="text-red-500">Degraded</span>
                                : <span className="text-green-500">Healthy</span>}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            {Object.keys(stats?.circuits || {}).length} services monitored
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Active Blocks</CardTitle>
                        <ShieldAlert className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats?.rateLimit?.blockedCount || 0}</div>
                        <p className="text-xs text-muted-foreground">
                            Users currently rate limited
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Memory Usage</CardTitle>
                        <Activity className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {stats?.memory?.current ? Math.round(stats.memory.current.heapUsed / 1024 / 1024) : 0} MB
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Trend: {stats?.memory?.trend || 'Unknown'}
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Online Users</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">--</div>
                        <p className="text-xs text-muted-foreground">
                            Real-time connections
                        </p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="col-span-1">
                    <CardHeader>
                        <CardTitle>Circuit Status</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {Object.entries(stats?.circuits || {}).map(([name, data]: [string, any]) => (
                                <div key={name} className="flex items-center justify-between p-2 border rounded">
                                    <div className="flex items-center space-x-2">
                                        <div className={`w-3 h-3 rounded-full ${data.state === 'CLOSED' ? 'bg-green-500' :
                                                data.state === 'OPEN' ? 'bg-red-500' : 'bg-yellow-500'
                                            }`} />
                                        <span className="font-medium capitalize">{name}</span>
                                    </div>
                                    <div className="flex items-center space-x-4">
                                        <span className="text-sm text-muted-foreground">
                                            Failures: {data.failures}
                                        </span>
                                        <Badge variant={data.state === 'CLOSED' ? 'outline' : 'destructive'}>
                                            {data.state}
                                        </Badge>
                                    </div>
                                </div>
                            ))}
                            {Object.keys(stats?.circuits || {}).length === 0 && (
                                <div className="text-sm text-muted-foreground">No active circuits</div>
                            )}
                        </div>
                    </CardContent>
                </Card>

                <Card className="col-span-1">
                    <CardHeader>
                        <CardTitle>Security Events</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ScrollArea className="h-[300px]">
                            <div className="space-y-2">
                                {(stats?.auditLog || []).map((log: any, i: number) => (
                                    <div key={i} className="flex flex-col p-2 border-b text-sm">
                                        <div className="flex justify-between">
                                            <span className="font-semibold">{log.action}</span>
                                            <span className="text-muted-foreground text-xs">
                                                {new Date(log.createdAt).toLocaleString()}
                                            </span>
                                        </div>
                                        <div className="text-muted-foreground truncate">
                                            User: {log.userId?.slice(0, 8)}... | Resource: {log.resource || 'N/A'}
                                        </div>
                                    </div>
                                ))}
                                {(!stats?.auditLog || stats.auditLog.length === 0) && (
                                    <div className="text-sm text-muted-foreground">No recent events</div>
                                )}
                            </div>
                        </ScrollArea>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
