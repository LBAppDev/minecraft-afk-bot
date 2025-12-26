import { Layout } from "@/components/layout";
import { BotCard } from "@/components/bot-card";
import { CreateBotDialog } from "@/components/create-bot-dialog";
import { useBots } from "@/hooks/use-bots";
import { motion } from "framer-motion";
import { Bot, RefreshCw } from "lucide-react";

export default function Dashboard() {
  const { data: bots, isLoading, isError, error } = useBots();

  if (isLoading) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
          <RefreshCw className="w-10 h-10 text-primary animate-spin" />
          <p className="text-muted-foreground font-mono">Loading bot configurations...</p>
        </div>
      </Layout>
    );
  }

  if (isError) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 text-center">
          <div className="p-4 rounded-full bg-destructive/10 text-destructive mb-2">
            <Bot className="w-12 h-12" />
          </div>
          <h2 className="text-2xl font-bold font-display">System Error</h2>
          <p className="text-muted-foreground max-w-md">{error.message}</p>
        </div>
      </Layout>
    );
  }

  const hasBots = bots && bots.length > 0;

  return (
    <Layout>
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div>
          <h1 className="text-4xl md:text-5xl font-display font-bold text-transparent bg-clip-text bg-gradient-to-r from-white to-white/60 mb-2">
            Command Center
          </h1>
          <p className="text-muted-foreground text-lg">
            Manage your AFK fleet from a single interface.
          </p>
        </div>
        <CreateBotDialog />
      </header>

      {!hasBots ? (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center justify-center py-20 border-2 border-dashed border-border rounded-3xl bg-card/30"
        >
          <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-6">
            <Bot className="w-10 h-10 text-primary" />
          </div>
          <h3 className="text-2xl font-bold font-display mb-2">No Bots Deployed</h3>
          <p className="text-muted-foreground max-w-sm text-center mb-8">
            Your fleet is empty. Create a new bot configuration to start AFKing on servers.
          </p>
          <CreateBotDialog />
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {bots.map((bot) => (
            <BotCard key={bot.id} bot={bot} />
          ))}
        </div>
      )}
    </Layout>
  );
}
