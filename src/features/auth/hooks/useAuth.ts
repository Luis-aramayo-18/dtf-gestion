import { useState } from "react";
import { supabase } from "../../../lib/supabase/supabaseClient";

export function useAuth() {
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  const signIn = async (
    email: string,
    pass: string,
    onSuccess?: () => void,
  ) => {
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password: pass,
      });
      if (error) throw error;
      setToast({ message: "¡Bienvenido de nuevo!", type: "success" });
      onSuccess?.();
    } catch (err: any) {
      setToast({
        message: err.message || "Credenciales inválidas.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const signUp = async (
    email: string,
    pass: string,
    onSuccess?: () => void,
  ) => {
    setLoading(true);
    try {
      const { error } = await supabase.auth.signUp({ email, password: pass });
      if (error) throw error;
      setToast({
        message: "¡Cuenta creada con éxito! Ya puedes iniciar sesión.",
        type: "success",
      });
      onSuccess?.();
    } catch (err: any) {
      setToast({
        message: err.message || "Error al registrarse.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const signInWithGoogle = async () => {
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: window.location.origin },
      });
      if (error) throw error;
    } catch (err: any) {
      setToast({
        message: err.message || "Error con Google OAuth.",
        type: "error",
      });
    }
  };

  return {
    loading,
    toast,
    setToast,
    signIn,
    signUp,
    signInWithGoogle,
  };
}
