import { prisma } from "../../config/prisma.js";

const selectUserFields = {
    id: true,
    email:true,
    username: true
}

class UserRepository {
    async getUserById(userId: string) {
        return await prisma.user.findUnique({
            where: { id: userId },
            select: selectUserFields
        });
    }
}

export const userRepository = new UserRepository();