// Conexión a Supabase compartida por toda la app (PIN incluido).
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = "https://xirwddrlrmwlnrzcooik.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_BZDCjWw7lIQ-bJqUw7759Q_wUH7id3x";

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
