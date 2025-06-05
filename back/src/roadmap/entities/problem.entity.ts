// roadmap/entities/problem.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { Topic } from './topic.entity';

@Entity()
export class Problem {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

  @Column()
  link: string;

  @ManyToOne(() => Topic, topic => topic.problems, { onDelete: 'CASCADE' })
  topic: Topic;

  @Column()
  contestId: number;

  @Column()
  index: string;

  @Column()
  xp :number;
}
