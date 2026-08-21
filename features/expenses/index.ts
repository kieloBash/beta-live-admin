// features/expenses/index.ts

// Schemas
export { createExpenseSchema, updateExpenseSchema } from "./schemas/expenses.schema"
export type { CreateExpenseInput, UpdateExpenseInput } from "./schemas/expenses.schema"

// Types
export type { ExpenseRow } from "./types/expenses.types"
export { EXPENSE_TYPE_LABELS } from "./types/expenses.types"

// Client services
export { getExpenses, createExpense, updateExpense, deleteExpense } from "./services/expenses.service"

// Hooks
export { useExpenses, useCreateExpense, useUpdateExpense, useDeleteExpense } from "./hooks/use-expenses"

// Note: expense.service.ts (Prisma/server-side) is NOT exported here.
// import { ... } from "@/features/expenses/services/expense.service"