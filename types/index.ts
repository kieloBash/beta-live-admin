// Re-export Prisma types so features never import from the generated path directly
export type { User } from "@/app/generated/prisma/client";
export { Role } from "@/app/generated/prisma/enums";

// Shared API response wrappers
export type ApiResponse<T> = { data: T; message?: string }
export type ApiError = { error: string }