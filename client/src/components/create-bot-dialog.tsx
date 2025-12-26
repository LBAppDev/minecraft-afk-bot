import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus } from "lucide-react";
import { useCreateBot } from "@/hooks/use-bots";
import { api } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";
import type { CreateBotRequest } from "@shared/schema";

// Form validation schema logic is handled by Zod on the backend, 
// but we can reuse the type for the form
type FormData = CreateBotRequest;

export function CreateBotDialog() {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const createBot = useCreateBot();
  
  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(api.bots.create.input),
    defaultValues: {
      port: 25565,
      version: "1.20.1",
      host: "localhost",
      username: "AFK_Bot"
    }
  });

  const onSubmit = (data: FormData) => {
    createBot.mutate(data, {
      onSuccess: () => {
        toast({ title: "Bot Created", description: "Ready to launch!" });
        setOpen(false);
        reset();
      },
      onError: (err) => {
        toast({ 
          variant: "destructive", 
          title: "Error", 
          description: err.message 
        });
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button className="
          flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm
          bg-primary text-primary-foreground 
          shadow-lg shadow-primary/20 hover:shadow-primary/40
          hover:bg-primary/90 hover:-translate-y-0.5
          transition-all duration-200
        ">
          <Plus className="w-5 h-5" />
          Add New Bot
        </button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md bg-card border-border">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">Create Bot Config</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="host">Server Host / IP</Label>
            <Input 
              id="host" 
              {...register("host")} 
              className="bg-background border-input focus:ring-primary/50"
              placeholder="play.example.com" 
            />
            {errors.host && <p className="text-destructive text-xs">{errors.host.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="port">Port</Label>
              <Input 
                id="port" 
                type="number"
                {...register("port", { valueAsNumber: true })} 
                className="bg-background border-input focus:ring-primary/50"
              />
              {errors.port && <p className="text-destructive text-xs">{errors.port.message}</p>}
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="version">Version</Label>
              <Input 
                id="version" 
                {...register("version")} 
                className="bg-background border-input focus:ring-primary/50"
                placeholder="1.20.1" 
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="username">Bot Username</Label>
            <Input 
              id="username" 
              {...register("username")} 
              className="bg-background border-input focus:ring-primary/50"
              placeholder="AFK_Bot_01" 
            />
            {errors.username && <p className="text-destructive text-xs">{errors.username.message}</p>}
          </div>

          <div className="pt-4 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createBot.isPending}
              className="px-6 py-2 rounded-lg bg-primary text-primary-foreground font-medium text-sm hover:bg-primary/90 disabled:opacity-50 transition-all"
            >
              {createBot.isPending ? "Creating..." : "Create Bot"}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
