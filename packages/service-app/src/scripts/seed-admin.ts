import bcrypt from 'bcryptjs'
import dataSource from '../data-source'
import { User } from '../users/entities/user.entity'

async function main() {
  await dataSource.initialize()
  const repo = dataSource.getRepository(User)
  const email = process.env.ADMIN_EMAIL ?? 'admin@fsai.dev'
  const exists = await repo.findOneBy({ email })
  if (exists) {
    console.log(`admin 已存在: ${email}，跳过`)
    return
  }
  await repo.insert({
    email,
    name: 'Admin',
    passwordHash: bcrypt.hashSync(process.env.ADMIN_PASSWORD ?? 'admin123456', 10),
    role: 'admin',
  })
  console.log(`admin 已创建: ${email}`)
}

main()
  .catch((err) => {
    console.error(err)
    process.exitCode = 1
  })
  .finally(() => {
    dataSource.destroy()
  })
