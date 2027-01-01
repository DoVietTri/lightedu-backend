export interface ListStudentsCommand {
  search?: string;
  branchId?: string;
  isActive?: 'true' | 'false';
  page: number;
  limit: number;
}
