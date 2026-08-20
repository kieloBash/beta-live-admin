// features/users/index.ts

// Schemas
export {
    createUserSchema,
    updateUserSchema,
    changePasswordSchema,
} from "./schemas/users.schema"
export type {
    CreateUserInput,
    UpdateUserInput,
    ChangePasswordInput,
} from "./schemas/users.schema"

// Types
export type { UserRow } from "./types/users.types"

// Client services
export {
    getUsers,
    getUser,
    createUser,
    updateUser,
    changePassword,
} from "./services/users.service"

// Hooks
export {
    useUsers,
    useUser,
    useCreateUser,
    useUpdateUser,
    useChangePassword,
} from "./hooks/use-users"