// src/problems/entities/problem.entity.ts
import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class CodeforcesProblem {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  contestId: number;

  @Column()
  index: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  rating: number;

  @Column("text", { array: true })
  tags: string[];
}
