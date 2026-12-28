// src/problems/entities/problem.entity.ts
import { Entity, Column, Index, PrimaryGeneratedColumn, Unique } from 'typeorm';

@Entity()
@Unique(['contestId', 'index'])
export class CodeforcesProblem {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  contestId: number;

  @Column()
  index: string;

  @Column()
  name: string;

  @Index()
  @Column({ type: 'int', nullable: true })
  rating: number | null;

  @Column("text", { array: true })
  tags: string[];
}
