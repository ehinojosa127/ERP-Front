export interface CreateCategoryCommand {
  name: string
}

export interface UpdateCategoryCommand extends CreateCategoryCommand {
  id: number
}

export interface DeleteCategoryCommand {
  id: number
}
