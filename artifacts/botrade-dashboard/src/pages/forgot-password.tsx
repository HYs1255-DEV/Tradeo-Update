import { useState } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, Button, Input, Label } from "@/components/ui/core";
import { CheckCircle2 } from "lucide-react";

const forgotSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
});

type ForgotForm = z.infer<typeof forgotSchema>;

export default function ForgotPassword() {
  const [isPending, setIsPending] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<ForgotForm>({
    resolver: zodResolver(forgotSchema),
  });

  const onSubmit = async (data: ForgotForm) => {
    setIsPending(true);
    try {
      await fetch("/api/auth/forgot-password", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: data.email }),
      });
      setIsSuccess(true);
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[100px] pointer-events-none" />
      
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="w-full max-w-[420px] relative z-10"
      >
        <div className="text-center mb-8">
          <img 
            src={`${import.meta.env.BASE_URL}images/tradeo-logo.png`} 
            alt="Tradeo" 
            className="w-12 h-12 mx-auto mb-6 drop-shadow-[0_0_15px_rgba(255,122,0,0.3)]" 
          />
          <h1 className="text-2xl font-display font-bold text-white mb-2">Reset password</h1>
          <p className="text-muted-foreground">Enter your email and we'll send you a reset link</p>
        </div>

        <Card className="p-8">
          {isSuccess ? (
            <div className="text-center py-4">
              <div className="w-12 h-12 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-6 h-6 text-success" />
              </div>
              <h3 className="text-lg font-medium text-white mb-2">Check your email</h3>
              <p className="text-sm text-muted-foreground mb-6">
                We've sent a password reset link to your email address.
              </p>
              <Link href="/login" className="text-primary hover:text-primary/80 font-medium text-sm transition-colors">
                Back to Sign in
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div>
                <Label htmlFor="email">Email</Label>
                <Input 
                  id="email" 
                  placeholder="alex@tradeo.io" 
                  {...register("email")}
                  className={errors.email ? "border-destructive focus-visible:ring-destructive" : ""}
                />
                {errors.email && <p className="text-destructive text-sm mt-1.5">{errors.email.message}</p>}
              </div>

              <Button type="submit" className="w-full mt-2" disabled={isPending}>
                {isPending ? "Sending..." : "Send Reset Link"}
              </Button>
            </form>
          )}
        </Card>

        {!isSuccess && (
          <p className="text-center mt-8 text-sm text-muted-foreground">
            <Link href="/login" className="text-primary hover:text-primary/80 font-medium transition-colors">
              Back to Sign in
            </Link>
          </p>
        )}
      </motion.div>
    </div>
  );
}
