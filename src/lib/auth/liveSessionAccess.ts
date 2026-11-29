import { z } from "zod";

export const LIVE_SESSION_PRESENTER_PERSONA_CODE = "live_session_presenter";

const authorizationSchema = z.object({
  userId: z.string().min(1),
  personas: z.array(z.object({ code: z.string() }).passthrough()),
});

// Match the stable persona code, never its display name or a browser-stored flag.
export function hasLiveSessionPresenterPersona(payload: unknown): boolean {
  const result = authorizationSchema.safeParse(payload);
  return (
    result.success &&
    result.data.personas.some(
      (persona) => persona.code === LIVE_SESSION_PRESENTER_PERSONA_CODE
    )
  );
}
