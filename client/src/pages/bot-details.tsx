import { useRoute } from "wouter";
import { Layout } from "@/components/layout";
import { useBot, useStartBot, useStopBot } from "@/hooks/use-bots";
import { ArrowLeft, Play, Square, Terminal, Wifi, WifiOff, Clock } from "lucide-react";
import { Link } from "wouter";
import { useRef, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

export default function BotDetails() {
  const [, params] = useRoute("/bot/:id");
  const id = parseInt(params?.id || "0");
  const { data: bot, isLoading, isError } = useBot(id);
  const startMutation = useStartBot();
  const stopMutation = useStopBot();
  const { toast } = useToast();
  const logsEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll logs
  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [bot?.lastLog]); // Scroll when log updates

  const handleStart = () => {
    if (!bot) return;
    startMutation.mutate(bot.id, {
      onSuccess: () => toast({ title: "Command Sent", description: "Bot starting sequence initiated." }),
      onError: (e) => toast({ variant: "destructive", title: "Error", description: e.message })
    });
  };

  const handleStop = () => {
    if (!bot) return;
    stopMutation.mutate(bot.id, {
      onSuccess: () => toast({ title: "Command Sent", description: "Bot stopping sequence initiated." }),
      onError: (e) => toast({ variant: "destructive", title: "Error", description: e.message })
    });
  };

  if (isLoading) return <Layout><div className="flex items-center justify-center h-[50vh] text-muted-foreground">Initializing uplink...</div></Layout>;
  if (isError || !bot) return <Layout><div className="flex items-center justify-center h-[50vh] text-destructive">Signal lost. Bot not found.</div></Layout>;

  return (
    <Layout>
      <div className="flex flex-col h-[calc(100vh-100px)]">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <Link href="/">
              <div className="p-2 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground cursor-pointer transition-colors">
                <ArrowLeft className="w-6 h-6" />
              </div>
            </Link>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-3xl font-display font-bold">{bot.username}</h1>
                <div className={`
                  px-3 py-0.5 rounded-full text-xs font-bold border
                  ${bot.isOnline 
                    ? 'bg-primary/10 text-primary border-primary/20' 
                    : 'bg-destructive/10 text-destructive border-destructive/20'}
                `}>
                  {bot.isOnline ? 'ONLINE' : 'OFFLINE'}
                </div>
              </div>
              <p className="text-muted-foreground font-mono text-sm mt-1">
                {bot.host}:{bot.port} • v{bot.version}
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleStart}
              disabled={bot.isOnline || startMutation.isPending}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 disabled:opacity-50 transition-all shadow-lg shadow-primary/20"
            >
              <Play className="w-4 h-4 fill-current" />
              {startMutation.isPending ? "Starting..." : "Start Bot"}
            </button>
            <button
              onClick={handleStop}
              disabled={!bot.isOnline || stopMutation.isPending}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-secondary text-foreground font-medium hover:bg-destructive hover:text-destructive-foreground disabled:opacity-50 transition-all"
            >
              <Square className="w-4 h-4 fill-current" />
              {stopMutation.isPending ? "Stopping..." : "Stop Bot"}
            </button>
          </div>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-0">
          
          {/* Main Log Terminal */}
          <div className="lg:col-span-2 flex flex-col bg-black rounded-xl border border-border overflow-hidden shadow-2xl">
            <div className="px-4 py-2 bg-secondary/30 border-b border-border flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Terminal className="w-4 h-4" />
                <span className="font-mono">console_output.log</span>
              </div>
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-500/20" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/20" />
                <div className="w-3 h-3 rounded-full bg-green-500/20" />
              </div>
            </div>
            
            <div className="flex-1 p-4 font-mono text-sm overflow-y-auto terminal-scroll bg-[#0c0c0c] text-gray-300">
              {/* Simulated logs for now, in real app this would be a list of log entries */}
              <div className="space-y-1">
                <div className="text-muted-foreground opacity-50">
                  <span className="text-blue-500">[SYSTEM]</span> Initializing log stream...
                </div>
                {bot.lastLog ? (
                  <div className="animate-in fade-in slide-in-from-left-2 duration-300">
                     <span className="text-emerald-500">[{new Date().toLocaleTimeString()}]</span> {bot.lastLog}
                  </div>
                ) : (
                  <div className="text-muted-foreground italic opacity-30 mt-4 text-center">
                    No recent logs available. Start the bot to see activity.
                  </div>
                )}
                {/* Invisible element to scroll to */}
                <div ref={logsEndRef} />
              </div>
            </div>
          </div>

          {/* Side Status Panel */}
          <div className="space-y-6">
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-card rounded-xl border border-border p-5"
            >
              <h3 className="text-lg font-bold font-display mb-4 flex items-center gap-2">
                <Wifi className="w-5 h-5 text-accent" />
                Connection
              </h3>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center pb-3 border-b border-border/50">
                  <span className="text-muted-foreground text-sm">Status</span>
                  <span className={`font-mono text-sm ${bot.isOnline ? 'text-primary' : 'text-destructive'}`}>
                    {bot.isOnline ? 'CONNECTED' : 'DISCONNECTED'}
                  </span>
                </div>
                <div className="flex justify-between items-center pb-3 border-b border-border/50">
                  <span className="text-muted-foreground text-sm">Latency</span>
                  <span className="font-mono text-sm text-foreground">
                    {bot.isOnline ? '45ms' : '--'}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground text-sm">Uptime</span>
                  <span className="font-mono text-sm text-foreground">
                    {bot.isOnline ? '0h 42m 12s' : '--'}
                  </span>
                </div>
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-card rounded-xl border border-border p-5"
            >
              <h3 className="text-lg font-bold font-display mb-4 flex items-center gap-2">
                <Clock className="w-5 h-5 text-accent" />
                Recent Events
              </h3>
              <div className="text-sm text-muted-foreground space-y-3">
                <p>No major events recorded in the last hour.</p>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
