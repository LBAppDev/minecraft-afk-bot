import { Link, useLocation } from "wouter";
import { Gamepad2, LayoutDashboard, Terminal } from "lucide-react";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-card border-r border-border flex flex-col sticky top-0 md:h-screen z-10">
        <div className="p-6 border-b border-border flex items-center gap-3">
          <div className="p-2 bg-primary/20 rounded-lg">
            <Gamepad2 className="w-6 h-6 text-primary" />
          </div>
          <span className="font-display text-xl font-bold tracking-wide">AFK MASTER</span>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          <Link href="/">
            <div className={`
              flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer transition-all duration-200
              ${location === '/' 
                ? 'bg-primary/10 text-primary font-medium shadow-sm border border-primary/20' 
                : 'text-muted-foreground hover:bg-secondary hover:text-foreground'}
            `}>
              <LayoutDashboard className="w-5 h-5" />
              <span>Dashboard</span>
            </div>
          </Link>
          
          <div className="mt-8 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Active Sessions
          </div>
          {/* We could list active bots here in the future */}
        </nav>

        <div className="p-4 border-t border-border">
          <div className="bg-secondary/50 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <Terminal className="w-4 h-4 text-accent" />
              <span className="text-sm font-medium">System Status</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              Backend Connected
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <div className="max-w-7xl mx-auto p-4 md:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
