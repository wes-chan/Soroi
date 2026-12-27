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
        <p>Signed in - {""}
        <Button size="sm" variant="link" onClick={signOut}  className="h-auto p-0 text-xs text-muted-foreground">Sign out</Button>
        </p>
    ) : (
        <Button size="sm" variant="link" onClick={signIn}  className="h-auto p-0 text-xs text-muted-foreground">Sign in to edit</Button>
    )
}