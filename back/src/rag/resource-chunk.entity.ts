import {
  Column,
  Entity,
  Index,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Resource } from '../roadmap/entities/resource.entity';

/** A passage of a roadmap resource with its embedding. */
@Entity()
export class ResourceChunk {
  @PrimaryGeneratedColumn()
  id: number;

  @Index()
  @Column()
  resourceId: number;

  @ManyToOne(() => Resource, { onDelete: 'CASCADE' })
  resource: Resource;

  @Column()
  position: number;

  @Column('text')
  text: string;

  // A plain array, so the pgvector extension is not required. Search is exact.
  @Column('float4', { array: true })
  embedding: number[];
}
