import type { UserRole } from '@fsai/shared-types'
import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm'

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string

  @Column({ length: 100 })
  name: string

  @Column({ length: 200, unique: true })
  email: string

  /** bcrypt 哈希；select:false 防止默认查询泄漏 */
  @Column({ length: 100, name: 'password_hash', select: false })
  passwordHash: string

  @Column({ default: 'user', enum: ['user', 'admin'], type: 'enum' })
  role: UserRole

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date
}
