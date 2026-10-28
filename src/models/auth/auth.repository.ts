import { prisma } from "../../config/prisma.js";
import { RegisterSchemaInput } from "../../validator/auth.validator.js"

class AuthRepository {
    registerUser = async(userData: RegisterSchemaInput) => {
        await prisma.user.create({
            data: userData
        });
    }

    getUserByEmail = async(email: string) => {
        return await prisma.user.findUnique({
            where: {
                email
            }
        });
    }
}

export const authRepository = new AuthRepository();