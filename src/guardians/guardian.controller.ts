import { Controller } from '@nestjs/common';
import { GuardiansService } from './guardian.service.js';

@Controller('guardians')
export class GuardiansController {
  constructor(private readonly guardiansService: GuardiansService) {}
}
