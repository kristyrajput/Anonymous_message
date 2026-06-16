// auth.config.ts
// can run in proxy 

import type { NextAuthConfig } from "next-auth"
import Credentials from "next-auth/providers/credentials"

export default {
  providers: [
    Credentials({
      async authorize(credentials:any):Promise<any> {
        // We will define the logic in the main auth.ts to keep this file light
        return null 
      },
    }),
  ],
} satisfies NextAuthConfig