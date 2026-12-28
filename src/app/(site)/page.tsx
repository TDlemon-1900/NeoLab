import type { Metadata } from 'next'
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  ChevronDown,
  ClipboardCheck,
  ShieldCheck,
} from 'lucide-react'
import Artwork from '../landing/artwork'
import LandingLayout from '../landing/header'
import '../landing/landing.css'
import styles from '../landing/landing.module.css'

const heading = '管理团队的 Agent 与知识'
const description = '从选择可用版本，到复核运行结果，再把验证过的经验分享给团队。'
const title = 'NeoLab 企业版 · ' + heading

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    title,
    description,
    url: '/',
    images: [
      {
        url: '/landing/neolab.png',
        width: 1200,
        height: 630,
        alt: 'NeoLab 企业版与三个拥抱的品牌角色',
      },
    ],
  },
}

export default function Home() {
  return (
    <LandingLayout>
      <main className={styles.wrap} id="main" tabIndex={-1}>
        <section className={styles.cover} aria-labelledby="headline">
          <div>
            <div className={styles.edition}>
              <span aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              NeoLab 企业版
            </div>
            <h1 id="headline">{heading}</h1>
            <p>{description}</p>
            <div className={styles.actions}>
              <a className={styles.primary} href="#preview">
                查看工作台预览 <ArrowDown size={16} strokeWidth={1.75} aria-hidden="true" />
              </a>
              <a className={styles.link} href="#capabilities">
                了解产品能力 <ChevronDown size={16} strokeWidth={1.75} aria-hidden="true" />
              </a>
            </div>
          </div>
          <Artwork />
        </section>
        <section className={styles.preview} id="preview" aria-labelledby="workspace" tabIndex={-1}>
          <div className={styles.sectionHead}>
            <h2 id="workspace">工作台预览</h2>
            <span>界面示例</span>
          </div>
          <figure>
            <div className={styles.stage} aria-hidden="true">
              <div className={styles.frame}>
                <div className={styles.screen} />
              </div>
            </div>
            <figcaption className={styles.caption}>
              <strong>生成回归用例</strong>
              <span>运行已完成，结果待复核。测试负责人复核后，才能决定是否采纳。</span>
            </figcaption>
          </figure>
        </section>
        <section
          className={styles.capabilities}
          id="capabilities"
          aria-labelledby="features"
          tabIndex={-1}
        >
          <h2 id="features">产品能力</h2>
          <div className={styles.columns}>
            <article>
              <ShieldCheck size={24} strokeWidth={1.75} aria-hidden="true" />
              <h3>谁能使用哪个版本？</h3>
              <p>测试组获准使用「用例生成」v1.8.0。</p>
            </article>
            <article>
              <ClipboardCheck size={24} strokeWidth={1.75} aria-hidden="true" />
              <h3>结果由谁确认？</h3>
              <p>测试负责人核对覆盖范围，决定是否采纳。</p>
            </article>
            <article>
              <BookOpen size={24} strokeWidth={1.75} aria-hidden="true" />
              <h3>知识何时生效？</h3>
              <p>经验经验证并发布后，才对获授权团队生效。</p>
            </article>
          </div>
        </section>
        <div className={styles.closing}>
          <a className={styles.primary} href="#preview">
            查看工作台预览 <ArrowUp size={16} strokeWidth={1.75} aria-hidden="true" />
          </a>
        </div>
      </main>
      <footer className={styles.wrap}>
        <div className={styles.footer}>
          <span className={styles.word}>NeoLab</span>
          <a className={styles.link} href="#cover">
            返回顶部 <ArrowUp size={16} strokeWidth={1.75} aria-hidden="true" />
          </a>
        </div>
      </footer>
    </LandingLayout>
  )
}
