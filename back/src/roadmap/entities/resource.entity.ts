// roadmap/entities/resource.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { Topic } from './topic.entity';

@Entity()
export class Resource {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

  @Column()
  link: string;

  @ManyToOne(() => Topic, topic => topic.resources, { onDelete: 'CASCADE' })
  topic: Topic;
}
