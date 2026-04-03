import { Button } from "@/components/ui/button";
import { Building2, Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export default function LoginPage() {
  const { login, isLoggingIn } = useInternetIdentity();

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="bg-card border border-border rounded-lg shadow-card p-10 flex flex-col items-center gap-6 w-full max-w-sm"
      >
        <div className="flex items-center justify-center w-14 h-14 rounded-xl bg-primary/10">
          <Building2 className="w-7 h-7 text-primary" />
        </div>
        <div className="text-center">
          <h1 className="text-2xl font-bold text-foreground">
            My Organisation
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Member Payment Tracker
          </p>
        </div>
        <p className="text-sm text-muted-foreground text-center">
          Sign in to manage member payments and view monthly summaries.
        </p>
        <Button
          data-ocid="login.primary_button"
          onClick={login}
          disabled={isLoggingIn}
          className="w-full"
          size="lg"
        >
          {isLoggingIn ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Signing in...
            </>
          ) : (
            "Sign In"
          )}
        </Button>
      </motion.div>
    </div>
  );
}
