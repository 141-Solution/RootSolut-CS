"use client";

import { useActionState, useState } from "react";
import { loginAction, type ActionState } from "@/app/admin/actions";
import { Field, FormMessage, SubmitButton, inputClass } from "./ui";

export default function LoginForm() {
  const [state, formAction] = useActionState<ActionState, FormData>(loginAction, {});
  const [username, setUsername] = useState("");

  return (
    <form action={formAction} className="space-y-4">
      <Field label="Benutzername" htmlFor="username">
        <input
          id="username"
          name="username"
          autoComplete="username"
          required
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className={inputClass}
        />
      </Field>
      <Field label="Passwort" htmlFor="password">
        <input id="password" name="password" type="password" autoComplete="current-password" required className={inputClass} />
      </Field>
      <FormMessage state={state} />
      <SubmitButton pendingText="Anmelden …">Anmelden</SubmitButton>
    </form>
  );
}
