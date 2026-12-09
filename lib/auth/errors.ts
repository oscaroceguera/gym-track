const MESSAGES: Record<string, string> = {
  invalid_credentials: "Email o contraseña incorrectos.",
  email_not_confirmed: "Confirma tu correo antes de iniciar sesión.",
  over_email_send_rate_limit:
    "Se enviaron demasiados correos. Intenta de nuevo en un rato.",
  over_request_rate_limit: "Demasiados intentos. Espera un momento.",
  weak_password: "La contraseña es muy débil. Usa una más larga.",
  email_address_invalid: "Ese email no es válido.",
};

export const GENERIC_AUTH_ERROR = "Algo salió mal. Intenta de nuevo.";

/** Spanish copy for a Supabase Auth error code. */
export function authErrorMessage(code: string | undefined) {
  return code && Object.hasOwn(MESSAGES, code)
    ? MESSAGES[code]
    : GENERIC_AUTH_ERROR;
}
