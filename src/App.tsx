import { useEffect, useState } from "react";
import LoginRegister from "./LoginRegister";
import { mePlain, clearCreds } from "./authPlain";
import VehiclesApp from "./VehiclesApp";

export default function App() {
  const [user, setUser] = useState<any | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const u = await mePlain();
        setUser(u);
      } catch {
        setUser(null);
      } finally {
        setChecking(false);
      }
    })();
  }, []);

  if (checking) {
    return <div className="min-h-screen grid place-items-center">Cargando…</div>;
  }

  if (!user) {
    return (
      <LoginRegister
        onAuth={async () => {
          try {
            const u = await mePlain();
            if (!u) throw new Error("No se pudo obtener la sesión");
            setUser(u);
          } catch (e) {
            clearCreds();
            throw e; // LoginRegister mostrará el error
          }
        }}
      />
    );
  }

  return (
    <VehiclesApp
      user={user}
      onLogout={() => {
        clearCreds();
        setUser(null);
      }}
    />
  );
}
