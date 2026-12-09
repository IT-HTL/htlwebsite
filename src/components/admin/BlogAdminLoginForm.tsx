"use client";

import { useActionState, useEffect } from "react";

import {
  blogAdminBtnPrimaryClass,
  blogAdminInputClass,
} from "@/components/admin/blog-admin-styles";
import { loginBlogAdmin } from "@/lib/blog-admin-actions";

type Props = {
  onSuccess: () => void | Promise<void>;
};

export function BlogAdminLoginForm({ onSuccess }: Props) {
  const [state, action, pending] = useActionState(loginBlogAdmin, null);

  useEffect(() => {
    if (state?.ok) {
      void onSuccess();
    }
  }, [state, onSuccess]);

  return (
    <form action={action} className="mx-auto w-full max-w-sm space-y-4">
      <label className="block text-sm text-steel">
        Clave de acceso
        <input
          type="password"
          name="password"
          required
          autoComplete="current-password"
          className={blogAdminInputClass}
          placeholder="Te la proporciona el equipo HTL"
        />
      </label>
      {state?.error ? (
        <p className="text-sm text-ember">{state.error}</p>
      ) : null}
      <button
        type="submit"
        disabled={pending || state?.ok}
        className={blogAdminBtnPrimaryClass}
      >
        {pending || state?.ok ? "Validando…" : "Entrar"}
      </button>
    </form>
  );
}
