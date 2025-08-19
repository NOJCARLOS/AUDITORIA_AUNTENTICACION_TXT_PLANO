import React, { useState } from "react";
import { loginPlain, registerPlain } from "./authPlain";

type Props = {
  /** Se llama después de un login/registro exitoso para cargar sesión y datos iniciales. */
  onAuth: () => Promise<void>;
};

export default function LoginRegister({ onAuth }: Props) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setLoading(true);
    try {
      if (mode === "login") {
        await loginPlain(email, password);
      } else {
        await registerPlain(name, email, password);
      }
      // Espera la carga de sesión/datos en el contenedor (App)
      await onAuth();
    } catch (e: any) {
      setErr(e?.message || "Error al autenticarse");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen grid place-items-center bg-slate-50 p-4">
      <form
        onSubmit={submit}
        className="w-full max-w-sm rounded-2xl border bg-white p-6 shadow-sm space-y-3"
      >
        <h1 className="text-xl font-semibold">
          {mode === "login" ? "Iniciar sesión" : "Crear cuenta"}
        </h1>

        {mode === "register" && (
          <div>
            <label htmlFor="name" className="block text-sm mb-1">
              Nombre
            </label>
            <input
              id="name"
              className="w-full rounded border px-3 py-2"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Tu nombre"
              autoComplete="name"
            />
          </div>
        )}

        <div>
          <label htmlFor="email" className="block text-sm mb-1">
            Email
          </label>
          <input
            id="email"
            type="email"
            className="w-full rounded border px-3 py-2"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="correo@ejemplo.com"
            autoComplete="email"
            required
          />
        </div>

        <div>
          <label htmlFor="password" className="block text-sm mb-1">
            Contraseña
          </label>
          <input
            id="password"
            type="password"
            className="w-full rounded border px-3 py-2"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            required
          />
        </div>

        {err && <p className="text-sm text-rose-600">{err}</p>}

        <button
          disabled={loading}
          className="w-full rounded bg-slate-900 px-4 py-2 text-white hover:bg-slate-800 disabled:opacity-50"
        >
          {loading ? "Enviando…" : mode === "login" ? "Entrar" : "Registrarme"}
        </button>

        <p className="text-sm text-slate-600 pt-2">
          {mode === "login" ? (
            <>
              ¿No tienes cuenta?{" "}
              <button
                type="button"
                onClick={() => setMode("register")}
                className="text-sky-600 underline"
              >
                Regístrate
              </button>
            </>
          ) : (
            <>
              ¿Ya tienes cuenta?{" "}
              <button
                type="button"
                onClick={() => setMode("login")}
                className="text-sky-600 underline"
              >
                Inicia sesión
              </button>
            </>
          )}
        </p>
      </form>
    </div>
  );
}
