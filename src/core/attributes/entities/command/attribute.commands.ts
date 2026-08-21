export interface CreateAttributeCommand {
  name: string
}

export interface UpdateAttributeCommand extends CreateAttributeCommand {
  id: number
}

export interface DeleteAttributeCommand {
  id: number
}
