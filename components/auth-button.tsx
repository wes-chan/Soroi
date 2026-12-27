"use client"

import { authClient } from "@/lib/auth/client";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button"

export function AuthButton({signedIn} : {signedIn: boolean}){
    const router = useRouter();

    async function signIn(){
        await authClient.signIn.social({provider: "google", callbackURL: "/"})
    }

    async function signOut(){
        await authClient.signOut();
        router.refresh();
    }


    return signedIn ? (
        <Button size="sm" variant="ghost" onClick={signOut}>Sign Out</Button>
    ) : (
        <Button size="sm" variant="ghost" onClick={signIn}>Sign In</Button>
    )
}