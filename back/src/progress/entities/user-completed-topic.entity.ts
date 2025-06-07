import { Entity, PrimaryGeneratedColumn, ManyToOne, Unique } from 'typeorm';
import { User } from '../../auth/entities/user.entity'; 
import { Topic } from '../../roadmap/entities/topic.entity';

@Entity()
@Unique(['user', 'topic']) 
export class UserCompletedTopic {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => User, user => user.completedTopics, { onDelete: 'CASCADE' })
  user: User;

  @ManyToOne(() => Topic, { onDelete: 'CASCADE' })
  topic: Topic;

}
