import 'reflect-metadata'
import { Logger, ValidationPipe } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger'
import { AppModule } from './app.module'

async function bootstrap() {
  const app = await NestFactory.create(AppModule)
  app.setGlobalPrefix('api')
  app.enableCors({ origin: ['http://localhost:10001', 'http://localhost:3000'] })
  app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }))

  const swagger = new DocumentBuilder()
    .setTitle('full-stack-ai API')
    .setDescription('全栈模板后端接口')
    .setVersion('1.0')
    .addBearerAuth()
    .build()
  SwaggerModule.setup('api/docs', app, SwaggerModule.createDocument(app, swagger))

  const port = process.env.PORT ?? 8101
  await app.listen(port)
  new Logger('Bootstrap').log(`service-app 已启动: http://localhost:${port}/api`)
}
bootstrap().catch((error) => {
  new Logger('Bootstrap').error(error instanceof Error ? error.stack : String(error))
  process.exit(1)
})
