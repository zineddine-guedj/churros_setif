"use client";

import { useState } from "react";
import { brand } from "@/brand/brand.config";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useRouter } from "@/i18n/navigation";
import { checkLogin, demoLogin } from "@/lib/admin";
import { setSignedIn } from "./session";

export function LoginForm() {
  const router = useRouter();
  const [user, setUser] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);
  return (
    <main className="grid min-h-dvh place-items-center bg-brand p-4">
      <Card className="w-full max-w-sm p-6">
        <h1 className="text-xl">{brand.name}</h1>
        <p className="mt-2 text-sm">Espace de gestion</p>
        <form
          className="mt-6 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!checkLogin(user.trim(), password)) return setError(true);
            setSignedIn(true);
            router.replace("/admin");
          }}
        >
          <Input
            label="Identifiant"
            autoComplete="username"
            value={user}
            onChange={(e) => setUser(e.target.value)}
          />
          <Input
            label="Mot de passe"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {error && (
            <p role="alert" className="text-sm text-error">
              Identifiant ou mot de passe incorrect.
            </p>
          )}
          <Button type="submit" className="w-full">
            Se connecter
          </Button>
        </form>
        <p className="mt-6 rounded-md border-2 border-dashed border-border p-3 text-sm">
          Démo. Identifiant : <strong>{demoLogin.user}</strong>, mot de passe :{" "}
          <strong>{demoLogin.password}</strong>. Cette connexion ne protège rien.
        </p>
      </Card>
    </main>
  );
}
