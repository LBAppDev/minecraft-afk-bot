import { Play, Square, Trash2, Terminal, Server, Link as LinkIcon } from "lucide-react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import type { BotResponse } from "@shared/routes";
import { useStartBot, useStopBot, useDeleteBot } from "@/hooks/use-bots";
import { useToast } from "@/hooks/use-toast";

interface BotCardProps {
  bot: BotResponse;
}

export function BotCard({ bot }: BotCardProps) {
  const { toast } = useToast();
  const startMutation = useStartBot();
  const stopMutation = useStopBot();
  const deleteMutation = useDeleteBot();

  const handleStart = () => {
    startMutation.mutate(bot.id, {
      onSuccess: () => {
        toast({ title: "Bot Starting", description: `${bot.username} is connecting to ${bot.host}...` });
      },
      onError: (error) => {
        toast({ variant: "destructive", title: "Failed to start", description: error.message });
      }
    });
  };

  const handleStop = () => {
    stopMutation.mutate(bot.id, {
      onSuccess: () => {
        toast({ title: "Bot Stopping", description: `${bot.username} is disconnecting...` });
      },
      onError: (error) => {
        toast({ variant: "destructive", title: "Failed to stop", description: error.message });
      }
    });
  };

  const handleDelete = () => {
    if (confirm("Are you sure you want to delete this bot config?")) {
      deleteMutation.mutate(bot.id, {
        onSuccess: () => {
          toast({ title: "Bot Deleted", description: "Configuration removed successfully." });
        }
      });
    }
  };

  const isPending = startMutation.isPending || stopMutation.isPending || deleteMutation.isPending;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`
        relative overflow-hidden rounded-2xl bg-card border border-border p-5
        hover:border-primary/50 transition-all duration-300 group
        ${bot.isOnline ? 'shadow-lg shadow-primary/5' : ''}
      `}
    >
      {/* Status Indicator Line */}
      <div className={`absolute top-0 left-0 w-full h-1 ${bot.isOnline ? 'bg-primary' : 'bg-muted'}`} />

      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-xl font-bold font-display text-white group-hover:text-primary transition-colors">
            {bot.username}
          </h3>
          <p className="text-xs text-muted-foreground font-mono mt-1">v{bot.version}</p>
        </div>
        <div className={`
          px-3 py-1 rounded-full text-xs font-semibold border flex items-center gap-1.5
          ${bot.isOnline 
            ? 'bg-primary/10 text-primary border-primary/20' 
            : 'bg-muted text-muted-foreground border-border'}
        `}>
          <span className={`w-1.5 h-1.5 rounded-full ${bot.isOnline ? 'bg-primary animate-pulse' : 'bg-muted-foreground'}`} />
          {bot.isOnline ? 'ONLINE' : 'OFFLINE'}
        </div>
      </div>

      <div className="space-y-2 mb-6">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Server className="w-4 h-4" />
          <span className="font-mono text-foreground/80">{bot.host}</span>
          <span className="text-xs text-muted-foreground/50">:{bot.port}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <LinkIcon className="w-4 h-4" />
          <span className="truncate max-w-[200px]">{bot.isOnline ? 'Connected' : 'Disconnected'}</span>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-2">
        <button
          onClick={handleStart}
          disabled={bot.isOnline || isPending}
          className="col-span-1 flex justify-center items-center py-2.5 rounded-lg bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground disabled:opacity-50 disabled:hover:bg-primary/10 disabled:hover:text-primary transition-all duration-200"
          title="Start Bot"
        >
          <Play className="w-5 h-5 fill-current" />
        </button>

        <button
          onClick={handleStop}
          disabled={!bot.isOnline || isPending}
          className="col-span-1 flex justify-center items-center py-2.5 rounded-lg bg-destructive/10 text-destructive hover:bg-destructive hover:text-destructive-foreground disabled:opacity-50 disabled:hover:bg-destructive/10 disabled:hover:text-destructive transition-all duration-200"
          title="Stop Bot"
        >
          <Square className="w-5 h-5 fill-current" />
        </button>

        <Link href={`/bot/${bot.id}`}>
          <div className="col-span-1 flex justify-center items-center py-2.5 rounded-lg bg-secondary text-secondary-foreground hover:bg-accent hover:text-accent-foreground cursor-pointer transition-all duration-200" title="View Logs">
            <Terminal className="w-5 h-5" />
          </div>
        </Link>

        <button
          onClick={handleDelete}
          disabled={isPending}
          className="col-span-1 flex justify-center items-center py-2.5 rounded-lg bg-secondary text-muted-foreground hover:bg-destructive hover:text-destructive-foreground transition-all duration-200"
          title="Delete Config"
        >
          <Trash2 className="w-5 h-5" />
        </button>
      </div>
    </motion.div>
  );
}
