import { Module } from '@nestjs/common';
import { GuardiansService } from './guardian.service.js';
import { GuardiansController } from './guardian.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Guardian } from './entities/guardian.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([Guardian])],
  controllers: [GuardiansController],
  providers: [GuardiansService],
  exports: [GuardiansService],
})
export class GuardiansModule {}
