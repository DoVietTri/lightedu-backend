import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('guardians')
export class Guardian {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'full_name', length: 100 })
  fullName: string;

  @Column({ length: 15, unique: true })
  phone: string;
}
