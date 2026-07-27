import React from 'react'
import {
  Heart,
  Star,
  Share,
  MoreVertical,
  User,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Users,
  ShoppingCart,
  Activity,
  ArrowRight,
  MapPin,
  Mail,
  Phone
} from 'lucide-react'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"

export function CardsShowcase() {
  return (
    <div className="space-y-16">
      <BasicCardsShowcase />
      <CardsWithHeadersShowcase />
      <CardsWithImagesShowcase />
      <CardsWithActionsShowcase />
      <InteractiveCardsShowcase />
      <ProductCardsShowcase />
      <ProfileCardsShowcase />
      <StatsCardsShowcase />
    </div>
  )
}

function BasicCardsShowcase() {
  return (
    <div>
      <h3 className="text-xl font-semibold mb-4 text-foreground">Basic Cards</h3>
      <p className="text-sm mb-6 text-muted-foreground">Simple content containers</p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Simple Card</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              A basic card with minimal styling. Perfect for simple content display.
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Card with Shadow</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Enhanced with shadow for more depth and visual hierarchy.
            </p>
          </CardContent>
        </Card>

        <Card className="border-2 border-primary bg-gradient-to-br from-primary/5 to-secondary/5">
          <CardHeader>
            <CardTitle>Highlighted Card</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              A card with accent border and gradient background.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function CardsWithHeadersShowcase() {
  return (
    <div>
      <h3 className="text-xl font-semibold mb-4 text-foreground">Cards with Headers</h3>
      <p className="text-sm mb-6 text-muted-foreground">Cards with title sections</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="border-b">
            <CardTitle>Card Title</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">
              Card content goes here. This layout separates the title from the main content area.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="border-b flex flex-row items-center justify-between space-y-0 pb-4">
            <CardTitle>Card with Actions</CardTitle>
            <Button variant="ghost" size="icon" className="-mr-2">
              <MoreVertical className="w-5 h-5" />
            </Button>
          </CardHeader>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">
              This card includes an action menu in the header for additional functionality.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function CardsWithImagesShowcase() {
  return (
    <div>
      <h3 className="text-xl font-semibold mb-4 text-foreground">Cards with Images</h3>
      <p className="text-sm mb-6 text-muted-foreground">Cards featuring visual content</p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="overflow-hidden">
          <div className="h-48 bg-gradient-to-br from-purple-500 to-pink-500"></div>
          <CardHeader>
            <CardTitle>Image Card</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              A card with a large image at the top.
            </p>
          </CardContent>
        </Card>

        <Card className="overflow-hidden">
          <div className="flex flex-row p-6 gap-4">
            <div className="w-24 h-24 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 flex-shrink-0"></div>
            <div className="flex-1">
              <h4 className="font-semibold mb-2">Horizontal Layout</h4>
              <p className="text-sm text-muted-foreground">
                Image positioned on the left side.
              </p>
            </div>
          </div>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-green-500 to-emerald-500 mb-4"></div>
            <CardTitle className="mb-2">Icon Card</CardTitle>
            <p className="text-sm text-muted-foreground">
              Small icon or thumbnail image.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function CardsWithActionsShowcase() {
  return (
    <div>
      <h3 className="text-xl font-semibold mb-4 text-foreground">Cards with Actions</h3>
      <p className="text-sm mb-6 text-muted-foreground">Cards with interactive buttons</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardContent className="pt-6">
            <CardTitle className="mb-2">Premium Features</CardTitle>
            <p className="text-sm text-muted-foreground mb-4">
              Unlock advanced features and capabilities with our premium plan.
            </p>
          </CardContent>
          <CardFooter className="border-t p-4 flex gap-2">
            <Button className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600">Upgrade</Button>
            <Button variant="outline" className="flex-1">Learn More</Button>
          </CardFooter>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <CardTitle className="mb-2">Product Launch</CardTitle>
            <p className="text-sm text-muted-foreground mb-4">
              Check out our latest product release with exciting new features.
            </p>
          </CardContent>
          <CardFooter className="border-t p-4">
            <Button className="w-full bg-gradient-to-r from-purple-600 to-pink-600">
              Explore Now <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  )
}

function InteractiveCardsShowcase() {
  return (
    <div>
      <h3 className="text-xl font-semibold mb-4 text-foreground">Interactive Cards</h3>
      <p className="text-sm mb-6 text-muted-foreground">Hoverable and clickable cards</p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="cursor-pointer transition-all hover:scale-105 hover:shadow-xl hover:border-primary">
          <CardContent className="pt-6">
            <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 text-primary">
              <Activity className="w-6 h-6" />
            </div>
            <CardTitle className="mb-2">Hover Effect</CardTitle>
            <p className="text-sm text-muted-foreground">
              Card with scale and border color change on hover.
            </p>
          </CardContent>
        </Card>

        <Card className="cursor-pointer transition-all hover:bg-muted/50">
          <CardContent className="pt-6">
            <div className="w-12 h-12 rounded-lg bg-blue-500/10 flex items-center justify-center mb-4 text-blue-500">
              <ShoppingCart className="w-6 h-6" />
            </div>
            <CardTitle className="mb-2">Background Hover</CardTitle>
            <p className="text-sm text-muted-foreground">
              Subtle background color change.
            </p>
          </CardContent>
        </Card>

        <Card className="cursor-pointer transition-all hover:shadow-2xl">
          <CardContent className="pt-6">
            <div className="w-12 h-12 rounded-lg bg-green-500/10 flex items-center justify-center mb-4 text-green-500">
              <Users className="w-6 h-6" />
            </div>
            <CardTitle className="mb-2">Shadow Hover</CardTitle>
            <p className="text-sm text-muted-foreground">
              Enhanced shadow elevation on hover.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function ProductCardsShowcase() {
  return (
    <div>
      <h3 className="text-xl font-semibold mb-4 text-foreground">Product Cards</h3>
      <p className="text-sm mb-6 text-muted-foreground">E-commerce style product cards</p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="overflow-hidden group">
          <div className="relative h-48 bg-gradient-to-br from-purple-500 to-pink-500 overflow-hidden">
            <Badge variant="destructive" className="absolute top-2 right-2">SALE</Badge>
            <Button size="icon" variant="ghost" className="absolute top-2 left-2 rounded-full bg-white/90 opacity-0 group-hover:opacity-100 transition-opacity">
              <Heart className="w-4 h-4 text-gray-700" />
            </Button>
          </div>
          <CardContent className="p-4">
            <h4 className="font-semibold mb-1">Premium Headphones</h4>
            <p className="text-sm text-muted-foreground mb-3">Wireless noise-cancelling</p>
            <div className="flex items-center justify-between">
              <div className="flex items-baseline gap-2">
                <span className="text-lg font-bold">$199</span>
                <span className="text-sm text-muted-foreground line-through">$299</span>
              </div>
              <div className="flex items-center gap-0.5 text-yellow-500">
                <Star className="w-4 h-4 fill-current" />
                <span className="text-sm font-medium text-foreground">4.8</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="overflow-hidden">
          <div className="h-48 bg-gradient-to-br from-blue-500 to-cyan-500"></div>
          <CardContent className="p-4">
            <h4 className="font-semibold mb-1">Smart Watch Pro</h4>
            <p className="text-sm text-muted-foreground mb-3">Fitness & health tracker</p>
            <div className="flex items-center justify-between mb-3">
              <span className="text-lg font-bold">$399</span>
              <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">In Stock</Badge>
            </div>
            <Button className="w-full bg-gradient-to-r from-purple-600 to-pink-600">Add to Cart</Button>
          </CardContent>
        </Card>

        <Card className="overflow-hidden">
          <div className="h-48 bg-gradient-to-br from-green-500 to-emerald-500"></div>
          <CardContent className="p-4">
            <h4 className="font-semibold mb-1">Mechanical Keyboard</h4>
            <p className="text-sm text-muted-foreground mb-3">RGB backlit, Cherry MX switches</p>
            <div className="flex items-center justify-between mb-3">
              <span className="text-lg font-bold">$149</span>
              <div className="flex gap-1">
                <Button size="icon" variant="ghost" className="h-8 w-8"><Heart className="w-4 h-4" /></Button>
                <Button size="icon" variant="ghost" className="h-8 w-8"><Share className="w-4 h-4" /></Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function ProfileCardsShowcase() {
  return (
    <div>
      <h3 className="text-xl font-semibold mb-4 text-foreground">Profile Cards</h3>
      <p className="text-sm mb-6 text-muted-foreground">User profile and contact cards</p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <div className="h-24 bg-gradient-to-r from-purple-600 to-pink-600 rounded-t-lg"></div>
          <CardContent className="pb-6">
            <div className="-mt-12 mb-4">
              <Avatar className="w-24 h-24 border-4 border-background">
                <AvatarFallback className="bg-gradient-to-br from-blue-500 to-cyan-500"><User className="w-8 h-8 text-white" /></AvatarFallback>
              </Avatar>
            </div>
            <h4 className="font-semibold mb-1">John Doe</h4>
            <p className="text-sm text-muted-foreground mb-4">Senior Product Designer</p>
            <Button className="w-full bg-gradient-to-r from-purple-600 to-pink-600">View Profile</Button>
          </CardContent>
        </Card>

        <Card className="p-6">
          <div className="flex items-start gap-4 mb-4">
            <Avatar className="w-16 h-16">
              <AvatarFallback className="bg-gradient-to-br from-green-500 to-emerald-500"><User className="w-8 h-8 text-white" /></AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h4 className="font-semibold mb-1">Jane Smith</h4>
              <p className="text-sm text-muted-foreground">Marketing Director</p>
            </div>
          </div>
          <div className="space-y-2 mb-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Mail className="w-4 h-4" />jane@example.com
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Phone className="w-4 h-4" />+1 (555) 123-4567
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin className="w-4 h-4" />New York, USA
            </div>
          </div>
          <Button variant="outline" className="w-full">Contact</Button>
        </Card>

        <Card className="p-6 text-center">
          <Avatar className="w-20 h-20 mx-auto mb-4">
            <AvatarFallback className="bg-gradient-to-br from-purple-500 to-pink-500"><User className="w-10 h-10 text-white" /></AvatarFallback>
          </Avatar>
          <h4 className="font-semibold mb-1">Alex Johnson</h4>
          <p className="text-sm text-muted-foreground mb-4">Full Stack Developer</p>
          <div className="flex items-center justify-center gap-6 mb-4">
            <div>
              <div className="text-xl font-bold">234</div>
              <div className="text-xs text-muted-foreground">Posts</div>
            </div>
            <div>
              <div className="text-xl font-bold">1.2k</div>
              <div className="text-xs text-muted-foreground">Followers</div>
            </div>
            <div>
              <div className="text-xl font-bold">456</div>
              <div className="text-xs text-muted-foreground">Following</div>
            </div>
          </div>
          <Button className="w-full bg-gradient-to-r from-purple-600 to-pink-600">Follow</Button>
        </Card>
      </div>
    </div>
  )
}

function StatsCardsShowcase() {
  return (
    <div>
      <h3 className="text-xl font-semibold mb-4 text-foreground">Stats Cards</h3>
      <p className="text-sm mb-6 text-muted-foreground">Metric and statistics display cards</p>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-6">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-medium text-muted-foreground">Total Revenue</p>
            <DollarSign className="w-5 h-5 text-muted-foreground" />
          </div>
          <div className="text-2xl font-bold mb-1">$45,231</div>
          <div className="flex items-center gap-1 text-sm text-green-500">
            <TrendingUp className="w-4 h-4" />
            <span>+20.1%</span>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-medium text-muted-foreground">Total Users</p>
            <Users className="w-5 h-5 text-muted-foreground" />
          </div>
          <div className="text-2xl font-bold mb-1">2,350</div>
          <div className="flex items-center gap-1 text-sm text-green-500">
            <TrendingUp className="w-4 h-4" />
            <span>+12.5%</span>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-medium text-muted-foreground">Sales</p>
            <ShoppingCart className="w-5 h-5 text-muted-foreground" />
          </div>
          <div className="text-2xl font-bold mb-1">+573</div>
          <div className="flex items-center gap-1 text-sm text-green-500">
            <TrendingUp className="w-4 h-4" />
            <span>+9.3%</span>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-medium text-muted-foreground">Active Now</p>
            <Activity className="w-5 h-5 text-muted-foreground" />
          </div>
          <div className="text-2xl font-bold mb-1">+201</div>
          <div className="flex items-center gap-1 text-sm text-red-500">
            <TrendingDown className="w-4 h-4" />
            <span>-4.5%</span>
          </div>
        </Card>
      </div>
    </div>
  )
}
