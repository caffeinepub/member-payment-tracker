import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, UserCircle } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useSaveUserProfile } from "../hooks/useQueries";

export default function ProfileSetup() {
  const [name, setName] = useState("");
  const { mutate, isPending } = useSaveUserProfile();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    mutate(
      { name: name.trim() },
      {
        onSuccess: () => toast.success("Profile saved!"),
        onError: () => toast.error("Failed to save profile"),
      },
    );
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-card border border-border rounded-lg shadow-card p-10 flex flex-col items-center gap-6 w-full max-w-sm"
      >
        <div className="flex items-center justify-center w-14 h-14 rounded-xl bg-primary/10">
          <UserCircle className="w-7 h-7 text-primary" />
        </div>
        <div className="text-center">
          <h2 className="text-xl font-bold">Set up your profile</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Enter your name to continue
          </p>
        </div>
        <form onSubmit={handleSubmit} className="w-full flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="profile-name">Your name</Label>
            <Input
              data-ocid="profile.input"
              id="profile-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. John Smith"
              required
            />
          </div>
          <Button
            data-ocid="profile.submit_button"
            type="submit"
            disabled={isPending || !name.trim()}
            className="w-full"
          >
            {isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving...
              </>
            ) : (
              "Continue"
            )}
          </Button>
        </form>
      </motion.div>
    </div>
  );
}
