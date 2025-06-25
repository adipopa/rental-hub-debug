// Fișier: src/app/api/auth/[...nextauth]/route.ts

import { handlers } from "../../../lib/auth"; // CALE RELATIVĂ CORECTĂ

export const { GET, POST } = handlers;