import { Entity, PrimaryGeneratedColumn, ManyToOne, Unique } from 'typeorm';
import { User } from '../../auth/entities/user.entity';
import { Problem } from '../../roadmap/entities/problem.entity';

@Entity()
@Unique(['user', 'problem']) 
export class UserCompletedProblem {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => User, user => user.completedProblems, { onDelete: 'CASCADE' })
  user: User;

  @ManyToOne(() => Problem, { onDelete: 'CASCADE' })
  problem: Problem;

}
