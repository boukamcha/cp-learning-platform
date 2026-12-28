import {
  Column,
  Entity,
  Index,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { User } from '../../auth/entities/user.entity';

/** A judged Codeforces submission. */
@Entity()
@Unique(['userId', 'codeforcesId'])
@Index(['userId', 'contestId', 'index'])
export class UserSubmission {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  userId: number;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  user: User;

  // Not unique alone: a team submission belongs to every team member
  @Column()
  codeforcesId: number;

  @Column()
  contestId: number;

  @Column()
  index: string;

  @Column()
  verdict: string;

  @Column({ type: 'int', nullable: true })
  rating: number | null;

  @Column('text', { array: true })
  tags: string[];

  @Column({ type: 'timestamptz' })
  submittedAt: Date;
}
