import Link from 'next/link';
import { MarketingNav } from '../components/marketing-nav';
import { TrendeoLogo } from '../components/brand-logo';
import styles from './page.module.css';

export default function HomePage() {
  return (
    <div className={styles.home}>
      <MarketingNav />
      <div className="page-shell" style={{ padding: '44px 0 64px', display: 'grid', gap: 28 }}>
        <section className={styles.hero}>
          <div className={styles.heroBrand}>
            <TrendeoLogo />
          </div>
          <div className={styles.kicker}>Scalable trend intelligence SaaS</div>
          <h1 className={styles.title}>
            Find credible market shifts and turn them into paid products faster.
          </h1>
          <p className={styles.subtitle}>
            claire combines guided questionnaires, source scraping, relevance scoring, protected workspaces, and OpenAI-backed reporting in one professional product.
          </p>
          <div className={styles.actions}>
            <Link className={styles.primary} href="/signup">
              Create account
            </Link>
            <Link className={styles.secondary} href="/login">
              Log in
            </Link>
          </div>
        </section>

        <section className={styles.cards}>
          {[
            'Protected workspaces with organizations and roles',
            'DB-backed scans, saved trends, reports, alerts, and pipeline items',
            'Professional multi-source scraping with explicit assumptions in every result',
          ].map((item) => (
            <div key={item} className={styles.card}>
              <div className={styles.cardLabel}>Included</div>
              <h3>{item}</h3>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
