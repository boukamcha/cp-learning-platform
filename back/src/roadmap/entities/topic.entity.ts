// roadmap/entities/topic.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany } from 'typeorm';
import { Level } from './level.entity';
import { Problem } from './problem.entity';
import { Resource } from './resource.entity';

@Entity()
export class Topic {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @ManyToOne(() => Level, level => level.topics, { onDelete: 'CASCADE' })
  level: Level;

  @Column('text')
  description: string;

  @OneToMany(() => Problem, problem => problem.topic)
  problems: Problem[];

  @OneToMany(() => Resource, resource => resource.topic)
  resources: Resource[];
}
