import { auth } from "@/lib/auth/server"

export async function isOwner(){

    const ownerId = process.env.OWNER_ID
    if (!ownerId) return false;

    const { data: session } = await auth.getSession();
    return session?.user?.id === ownerId
}

export async function requiresOwner(){
    if (!(await isOwner())){
        throw new Error("Not authorised")
    }
}