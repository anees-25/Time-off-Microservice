import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Entity('time_off_balances')
@Index(['employeeId', 'locationId'], { unique: true })
export class TimeOffBalance {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  employeeId: string;

  @Column()
  locationId: string;

  @Column('float')
  balance: number;

  @Column()
  lastSyncedAt: Date;
}
