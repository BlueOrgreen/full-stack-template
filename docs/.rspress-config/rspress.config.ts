import { defineConfig } from 'rspress/config'

export default defineConfig({
  description: '全栈模板 monorepo 文档站',
  lang: 'zh',
  outDir: 'doc-dist',
  root: '.',
  // 构建产物在站点根（'.'）内部，且路由扫描默认含 js/jsx/ts/tsx——
  // 必须显式排除，否则上次构建的 doc-dist/*.js 会被当成路由导致构建失败
  route: {
    exclude: ['doc-dist/**'],
  },
  themeConfig: {
    nav: [
      { link: '/architecture/nestjs-vs-express', text: '架构选型' },
      { link: '/implementation/', text: '实现记录' },
      { link: '/superpowers/specs/2026-08-16-monorepo-init-design', text: '设计文档' },
      { link: '/superpowers/plans/2026-08-16-monorepo-init', text: '实施计划' },
    ],
    sidebar: {
      '/architecture/': [
        {
          items: [
            { link: '/architecture/nestjs-vs-express', text: '技术选型：NestJS vs Express' },
            { link: '/architecture/ports', text: '端口与访问地址' },
          ],
          text: '架构与选型',
        },
      ],
      '/implementation/': [
        {
          items: [{ link: '/implementation/', text: '索引' }],
          text: '实现记录',
        },
      ],
      '/superpowers/': [
        {
          items: [
            {
              link: '/superpowers/specs/2026-08-16-monorepo-init-design',
              text: 'Monorepo 初始化设计',
            },
          ],
          text: '设计文档',
        },
        {
          items: [
            {
              link: '/superpowers/plans/2026-08-16-monorepo-init',
              text: 'Monorepo 初始化实施计划',
            },
          ],
          text: '实施计划',
        },
      ],
    },
  },
  title: 'full-stack-ai',
})
