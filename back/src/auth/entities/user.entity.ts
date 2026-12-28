/* eslint-disable prettier/prettier */
import { Exclude } from 'class-transformer';
import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { UserCompletedProblem } from '../../progress/entities/user-completed-problem.entity';
import { UserCompletedTopic } from '../../progress/entities/user-completed-topic.entity';


@Entity('AuthUser')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  username: string;

  @Column({ unique: true })
  email: string;

  @Column()
  @Exclude()
  password: string;

  @Column()
  @Exclude()
  salt?: string;

  @Column()
  codeforcesHandle: string;

  @Column()
  xp : number;

  @Column()
  level: number; 


  @Column()
  rating: number; 

  // Newest Codeforces submission already imported; the next sync starts here
  @Column({ type: 'int', nullable: true })
  lastSubmissionId: number | null;

  @OneToMany(() => UserCompletedProblem, ucp => ucp.user)
  completedProblems: UserCompletedProblem[];

  @OneToMany(() => UserCompletedTopic, uct => uct.user)
  completedTopics: UserCompletedTopic[];

  
}
