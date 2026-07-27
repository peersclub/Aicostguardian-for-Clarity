'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import {
  Leaf,
  TreePine,
  Zap,
  Bell,
  Download,
  Settings,
  Shield,
  Award,
  TrendingDown,
  AlertCircle,
  Check,
  ChevronLeft,
  Info,
  ToggleLeft,
  ToggleRight,
  Sliders
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider as SliderComponent } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { Co2Widget } from '@/components/co2/Co2Widget';
import { Co2Chart } from '@/components/co2/Co2Chart';

interface EcoSettings {
  ecoModeEnabled: boolean;
  ecoModeLevel: 'strict' | 'balanced' | 'performance';
  maxCo2PerQuery: number;
  maxDailyCo2: number;
  autoSelectGreenModel: boolean;
  showCo2Warnings: boolean;
  blockHighEmissions: boolean;
  co2AlertThreshold: number;
  emailNotifications: boolean;
  weeklyReports: boolean;
  monthlyReports: boolean;
  preferredProviders: string[];
  excludedModels: string[];
}

export default function SustainabilityClient({ initialSession }: { initialSession: any }) {
  const { data: session } = useSession();
  const router = useRouter();
  const [settings, setSettings] = useState<EcoSettings>({
    ecoModeEnabled: false,
    ecoModeLevel: 'balanced',
    maxCo2PerQuery: 100,
    maxDailyCo2: 10000,
    autoSelectGreenModel: false,
    showCo2Warnings: true,
    blockHighEmissions: false,
    co2AlertThreshold: 50,
    emailNotifications: false,
    weeklyReports: false,
    monthlyReports: false,
    preferredProviders: [],
    excludedModels: []
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setLoading(true);
      // In a real implementation, fetch from API
      // const response = await fetch('/api/settings/sustainability');
      // const data = await response.json();
      // setSettings(data);

      // For now, use localStorage
      const saved = localStorage.getItem('eco-settings');
      if (saved) {
        setSettings(JSON.parse(saved));
      }
    } catch (error) {
      console.error('Failed to load settings:', error);
      toast.error('Failed to load sustainability settings');
    } finally {
      setLoading(false);
    }
  };

  const saveSettings = async () => {
    try {
      setSaving(true);
      // In a real implementation, save to API
      // await fetch('/api/settings/sustainability', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(settings)
      // });

      // For now, save to localStorage
      localStorage.setItem('eco-settings', JSON.stringify(settings));
      toast.success('Sustainability settings saved successfully');
    } catch (error) {
      console.error('Failed to save settings:', error);
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const toggleEcoMode = () => {
    setSettings(prev => ({ ...prev, ecoModeEnabled: !prev.ecoModeEnabled }));
  };

  const updateSetting = (key: keyof EcoSettings, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-950 to-gray-900 p-8">
        <div className="max-w-6xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-700 rounded w-64 mb-8"></div>
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-32 bg-gray-100 dark:bg-gray-800 rounded-xl"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-950 to-gray-900 p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => router.back()}
            >
              <ChevronLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                <Leaf className="w-6 h-6 text-green-400" />
                Sustainability Settings
              </h1>
              <p className="text-gray-400 text-sm mt-1">
                Configure your environmental impact preferences
              </p>
            </div>
          </div>
          <Button
            onClick={saveSettings}
            disabled={saving}
            className="bg-green-600 hover:bg-green-700"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Settings */}
          <div className="lg:col-span-2 space-y-6">
            {/* Eco Mode */}
            <Card className="p-6 bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none border-gray-200 dark:border-gray-700">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                    <TreePine className="w-5 h-5 text-green-400" />
                    Eco Mode
                  </h3>
                  <p className="text-sm text-gray-400 mt-1">
                    Automatically select the most eco-friendly models
                  </p>
                </div>
                <Switch
                  checked={settings.ecoModeEnabled}
                  onCheckedChange={toggleEcoMode}
                />
              </div>

              {settings.ecoModeEnabled && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="space-y-4 pt-4 border-t border-gray-200 dark:border-gray-700"
                >
                  <div>
                    <Label className="text-gray-300 mb-2">Eco Mode Level</Label>
                    <Select
                      value={settings.ecoModeLevel}
                      onValueChange={(value) => updateSetting('ecoModeLevel', value)}
                    >
                      <SelectTrigger className="bg-gray-800/50 border-gray-600 text-gray-900 dark:text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="strict">
                          <div>
                            <div className="font-medium">Strict</div>
                            <div className="text-xs text-gray-400">Always use greenest model</div>
                          </div>
                        </SelectItem>
                        <SelectItem value="balanced">
                          <div>
                            <div className="font-medium">Balanced</div>
                            <div className="text-xs text-gray-400">Balance between green & performance</div>
                          </div>
                        </SelectItem>
                        <SelectItem value="performance">
                          <div>
                            <div className="font-medium">Performance</div>
                            <div className="text-xs text-gray-400">Prefer performance, suggest green</div>
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex items-center justify-between">
                    <Label className="text-gray-700 dark:text-gray-300">Auto-select green models</Label>
                    <Switch
                      checked={settings.autoSelectGreenModel}
                      onCheckedChange={(value) => updateSetting('autoSelectGreenModel', value)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label className="text-gray-700 dark:text-gray-300">Show CO₂ warnings</Label>
                    <Switch
                      checked={settings.showCo2Warnings}
                      onCheckedChange={(value) => updateSetting('showCo2Warnings', value)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label className="text-gray-700 dark:text-gray-300">Block high emission queries</Label>
                    <Switch
                      checked={settings.blockHighEmissions}
                      onCheckedChange={(value) => updateSetting('blockHighEmissions', value)}
                    />
                  </div>
                </motion.div>
              )}
            </Card>

            {/* CO2 Thresholds */}
            <Card className="p-6 bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-white flex items-center gap-2 mb-4">
                <AlertCircle className="w-5 h-5 text-yellow-400" />
                CO₂ Thresholds
              </h3>

              <div className="space-y-6">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Label className="text-gray-700 dark:text-gray-300">Max CO₂ per query</Label>
                    <span className="text-sm text-gray-400">{settings.maxCo2PerQuery}g</span>
                  </div>
                  <SliderComponent
                    value={[settings.maxCo2PerQuery]}
                    onValueChange={([value]) => updateSetting('maxCo2PerQuery', value)}
                    min={10}
                    max={500}
                    step={10}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>10g</span>
                    <span>500g</span>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Label className="text-gray-700 dark:text-gray-300">Daily CO₂ limit</Label>
                    <span className="text-sm text-gray-400">{(settings.maxDailyCo2 / 1000).toFixed(1)}kg</span>
                  </div>
                  <SliderComponent
                    value={[settings.maxDailyCo2]}
                    onValueChange={([value]) => updateSetting('maxDailyCo2', value)}
                    min={1000}
                    max={50000}
                    step={1000}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>1kg</span>
                    <span>50kg</span>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Label className="text-gray-700 dark:text-gray-300">Alert threshold</Label>
                    <span className="text-sm text-gray-400">{settings.co2AlertThreshold}g</span>
                  </div>
                  <SliderComponent
                    value={[settings.co2AlertThreshold]}
                    onValueChange={([value]) => updateSetting('co2AlertThreshold', value)}
                    min={10}
                    max={200}
                    step={5}
                    className="w-full"
                  />
                </div>
              </div>
            </Card>

            {/* Notifications & Reports */}
            <Card className="p-6 bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-white flex items-center gap-2 mb-4">
                <Bell className="w-5 h-5 text-blue-400" />
                Notifications & Reports
              </h3>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label className="text-gray-700 dark:text-gray-300">Email notifications</Label>
                  <Switch
                    checked={settings.emailNotifications}
                    onCheckedChange={(value) => updateSetting('emailNotifications', value)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label className="text-gray-700 dark:text-gray-300">Weekly sustainability report</Label>
                  <Switch
                    checked={settings.weeklyReports}
                    onCheckedChange={(value) => updateSetting('weeklyReports', value)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label className="text-gray-700 dark:text-gray-300">Monthly sustainability report</Label>
                  <Switch
                    checked={settings.monthlyReports}
                    onCheckedChange={(value) => updateSetting('monthlyReports', value)}
                  />
                </div>
              </div>
            </Card>
          </div>

          {/* Right Column - Stats & Info */}
          <div className="space-y-6">
            {/* Current Impact */}
            {session?.user?.id && (
              <Co2Widget
                level="user"
                entityId={session.user.id}
                period="monthly"
                className="h-auto"
              />
            )}

            {/* Quick Actions */}
            <Card className="p-6 bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-white mb-4">Quick Actions</h3>

              <div className="space-y-3">
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => router.push('/analytics/sustainability')}
                >
                  <Award className="w-4 h-4 mr-2" />
                  View Sustainability Dashboard
                </Button>

                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => {
                    // Generate report logic
                    toast.info('Report generation coming soon!');
                  }}
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download CO₂ Report
                </Button>

                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => router.push('/leaderboard')}
                >
                  <Award className="w-4 h-4 mr-2" />
                  View Leaderboard
                </Button>
              </div>
            </Card>

            {/* Tips */}
            <Card className="p-6 bg-gradient-to-br from-green-900/20 to-emerald-900/20 border-green-700/30">
              <h3 className="text-lg font-semibold text-green-400 mb-3 flex items-center gap-2">
                <Info className="w-5 h-5" />
                Eco Tips
              </h3>

              <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-green-400 mt-0.5" />
                  <span>Use Claude Haiku or Gemini Flash for simple tasks</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-green-400 mt-0.5" />
                  <span>Batch similar queries to reduce overhead</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-green-400 mt-0.5" />
                  <span>Google Gemini uses 100% renewable energy</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-green-400 mt-0.5" />
                  <span>Optimize prompts to reduce token usage</span>
                </li>
              </ul>
            </Card>

            {/* Achievements */}
            <Card className="p-6 bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-white mb-3">Your Achievements</h3>

              <div className="grid grid-cols-3 gap-3">
                <div className="text-center">
                  <div className="w-12 h-12 mx-auto mb-1 rounded-full bg-green-500/20 flex items-center justify-center">
                    <Leaf className="w-6 h-6 text-green-400" />
                  </div>
                  <div className="text-xs text-gray-400">Eco Warrior</div>
                </div>
                <div className="text-center opacity-50">
                  <div className="w-12 h-12 mx-auto mb-1 rounded-full bg-gray-700 flex items-center justify-center">
                    <TreePine className="w-6 h-6 text-gray-500" />
                  </div>
                  <div className="text-xs text-gray-500">Tree Saver</div>
                </div>
                <div className="text-center opacity-50">
                  <div className="w-12 h-12 mx-auto mb-1 rounded-full bg-gray-700 flex items-center justify-center">
                    <Award className="w-6 h-6 text-gray-500" />
                  </div>
                  <div className="text-xs text-gray-500">Champion</div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}