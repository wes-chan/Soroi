import { auth } from "@/lib/auth/server"

export async function isOwner(){
    const { data: session } = await auth.getSession();
    return session?.user?.id === process.env.OWNER_ID;
}

export async function requiresOwner(){
    if (!(await isOwner())){
        throw new Error("Not authorised")
    }
}