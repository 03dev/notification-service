import bcrypt from "bcrypt";

export const hashedFunction = async ( password: string) => {
    const saltRounds = 10;
    return await bcrypt.hash(password, saltRounds);
}

export const compareFunction = async ( password: string, hashedPassword: string ) => {
    return await bcrypt.compare(password, hashedPassword);
}