import type { IRoleRepo, RoleEntity } from '../repositories/interfaces.js';

export class RoleService {
  constructor(private repo: IRoleRepo) {}

  async list(): Promise<RoleEntity[]> {
    return this.repo.findAll();
  }
}
